import { getPayload } from 'payload';
import config from '@payload-config';
import { createTestStripeClient, getStripeObjectID, parseDonationIDs } from '@/lib/stripe';
import { rateLimitResponse } from '@/lib/requestSecurity';

export const runtime = 'nodejs';

export async function GET(request: Request) {
  const limited = rateLimitResponse(request, { key: 'donation-confirmation', limit: 20, windowMs: 10 * 60 * 1000 });
  if (limited) return limited;

  const stripe = createTestStripeClient();
  if (!stripe) return Response.json({ error: 'Stripe test mode is not configured.' }, { status: 503 });

  const sessionID = new URL(request.url).searchParams.get('session_id')?.trim() || '';
  if (!/^cs_test_[A-Za-z0-9]+$/.test(sessionID)) {
    return Response.json({ error: 'A valid Stripe Checkout session ID is required.' }, { status: 400 });
  }

  let session;
  try {
    session = await stripe.checkout.sessions.retrieve(sessionID);
  } catch {
    console.error('Unable to verify Stripe Checkout session.');
    return Response.json({ error: 'Could not verify this payment. Please contact support.' }, { status: 502 });
  }

  const donationIDs = parseDonationIDs(session.metadata?.donation_ids);
  if (session.livemode || donationIDs.length === 0) {
    return Response.json({ error: 'This is not a valid Aghosh UK test donation.' }, { status: 400 });
  }

  const payload = await getPayload({ config });
  const { docs } = await payload.find({
    collection: 'donations',
    where: {
      and: [
        { id: { in: donationIDs } },
        { stripeCheckoutSessionId: { equals: sessionID } },
      ],
    },
    depth: 0,
    limit: 10,
    overrideAccess: true,
  });
  if (docs.length !== donationIDs.length) {
    return Response.json({ error: 'The donation record could not be matched to this payment.' }, { status: 404 });
  }

  if (session.mode === 'payment' && session.payment_status === 'paid') {
    const paymentID = getStripeObjectID(session.payment_intent);
    for (const donation of docs) {
      if (donation.status !== 'paid' || (paymentID && donation.stripePaymentId !== paymentID)) {
        await payload.update({
          collection: 'donations',
          id: donation.id,
          data: {
            status: 'paid',
            ...(paymentID ? { stripePaymentId: paymentID } : {}),
          },
          depth: 0,
          overrideAccess: true,
        });
      }
    }
  }

  const status = session.mode === 'subscription'
    ? 'pending'
    : session.payment_status === 'paid'
      ? 'paid'
      : session.status === 'expired'
        ? 'failed'
        : 'pending';

  return Response.json({ status });
}
