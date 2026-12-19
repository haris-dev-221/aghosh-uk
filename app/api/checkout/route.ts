import { getPayload } from 'payload';
import config from '@payload-config';
import { site } from '@/data/site';
import { createTestStripeClient } from '@/lib/stripe';
import { checkoutRequestSchema } from '@/lib/apiSchemas';
import { rateLimitResponse, readJsonBody } from '@/lib/requestSecurity';

export const runtime = 'nodejs';

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === 'object' && !Array.isArray(value));
}

function getRelationID(value: unknown): number | null {
  const rawID = typeof value === 'number'
    ? value
    : isRecord(value) && typeof value.id === 'number'
      ? value.id
      : null;
  return rawID !== null && Number.isSafeInteger(rawID) && rawID > 0 ? rawID : null;
}

export async function POST(request: Request) {
  const limited = rateLimitResponse(request, { key: 'checkout', limit: 10, windowMs: 10 * 60 * 1000 });
  if (limited) return limited;

  const body = await readJsonBody(request, 4 * 1024);
  if (!body.ok) return body.response;
  const parsed = checkoutRequestSchema.safeParse(body.data);
  if (!parsed.success) {
    return Response.json({ error: 'Create a valid donation basket before starting checkout.' }, { status: 400 });
  }
  if (parsed.data.website) return Response.json({ error: 'Could not start checkout.' }, { status: 400 });

  const stripe = createTestStripeClient();
  if (!stripe) {
    return Response.json({ error: 'Stripe test mode is not configured.' }, { status: 503 });
  }

  const basketId = parsed.data.basketId;

  const payload = await getPayload({ config });
  const result = await payload.find({
    collection: 'donations',
    where: { basketId: { equals: basketId } },
    depth: 1,
    limit: 10,
    overrideAccess: true,
  });
  const donations = result.docs;

  if (donations.length === 0 || donations.length > 10) {
    return Response.json({ error: 'This donation basket was not found or is no longer available.' }, { status: 404 });
  }
  if (donations.some((donation) => donation.status !== 'pending')) {
    return Response.json({ error: 'This donation basket has already been processed.' }, { status: 409 });
  }

  const donationIDs = donations.map((donation) => donation.id);
  const frequency = donations[0].frequency;
  const donorID = getRelationID(donations[0].donor);
  if (donorID === null || donations.some((donation) => (
    donation.frequency !== frequency || getRelationID(donation.donor) !== donorID
  ))) {
    return Response.json({ error: 'The donation basket contains inconsistent donor or frequency details.' }, { status: 409 });
  }

  const existingSessionIDs = [...new Set(
    donations.map((donation) => donation.stripeCheckoutSessionId).filter((id): id is string => Boolean(id)),
  )];
  if (existingSessionIDs.length > 1) {
    return Response.json({ error: 'This donation basket has conflicting checkout sessions. Please contact support.' }, { status: 409 });
  }
  if (existingSessionIDs[0]) {
    const existingSession = await stripe.checkout.sessions.retrieve(existingSessionIDs[0]);
    if (existingSession.status === 'open' && existingSession.url) {
      return Response.json({ url: existingSession.url });
    }
    if (existingSession.status === 'complete') {
      return Response.json({ error: 'This donation basket has already been submitted.' }, { status: 409 });
    }
  }

  const donor = typeof donations[0].donor === 'object'
    ? donations[0].donor
    : await payload.findByID({
        collection: 'donors',
        id: donorID,
        depth: 0,
        overrideAccess: true,
      });

  const lineItems: import('stripe').default.Checkout.SessionCreateParams.LineItem[] = donations.map((donation) => {
    const appeal = typeof donation.appeal === 'object' ? donation.appeal : null;
    if (!appeal) {
      throw new Error(`Donation ${donation.id} has no populated appeal.`);
    }
    return {
      quantity: 1,
      price_data: {
        currency: 'gbp',
        unit_amount: Math.round(donation.amount * 100),
        product_data: {
          name: `${appeal.title} (${donation.donationType})`,
          metadata: { donation_id: String(donation.id) },
        },
        ...(frequency === 'monthly' ? { recurring: { interval: 'month' as const } } : {}),
      },
    };
  });
  const metadata = {
    basket_id: basketId,
    donation_ids: JSON.stringify(donationIDs),
    donor_id: String(donor.id),
  };

  let session;
  try {
    session = await stripe.checkout.sessions.create({
      mode: frequency === 'monthly' ? 'subscription' : 'payment',
      line_items: lineItems,
      customer_email: donor.email,
      client_reference_id: basketId,
      metadata,
      payment_method_types: ['card'],
      success_url: `${site.url}/thank-you?session_id={CHECKOUT_SESSION_ID}&clear_basket=1`,
      cancel_url: `${site.url}/donation-cancelled`,
      ...(frequency === 'monthly'
        ? { subscription_data: { metadata } }
        : { payment_intent_data: { metadata } }),
    });
  } catch {
    console.error('Unable to create Stripe Checkout session.');
    return Response.json({ error: 'Could not start checkout. Please try again.' }, { status: 502 });
  }

  if (!session.url) {
    return Response.json({ error: 'Stripe did not return a checkout link. Please try again.' }, { status: 502 });
  }

  for (const donation of donations) {
    await payload.update({
      collection: 'donations',
      id: donation.id,
      data: { stripeCheckoutSessionId: session.id },
      depth: 0,
      overrideAccess: true,
    });
  }

  return Response.json({ url: session.url });
}
