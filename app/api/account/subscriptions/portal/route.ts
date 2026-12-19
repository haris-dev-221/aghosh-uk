import { getCustomerDonor } from '@/lib/customerSession';
import { createTestStripeClient, getStripeObjectID } from '@/lib/stripe';
import { site } from '@/data/site';
import { subscriptionPortalSchema } from '@/lib/apiSchemas';
import { rateLimitResponse, readJsonBody } from '@/lib/requestSecurity';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  const limited = rateLimitResponse(request, { key: 'subscription-portal', limit: 10, windowMs: 15 * 60 * 1000 });
  if (limited) return limited;

  const account = await getCustomerDonor(request);
  if (!account) return Response.json({ error: 'Please sign in to manage subscriptions.' }, { status: 401 });

  const body = await readJsonBody(request, 4 * 1024);
  if (!body.ok) return body.response;
  const parsed = subscriptionPortalSchema.safeParse(body.data);
  const donationID = parsed.success ? Number(parsed.data.donationId) : NaN;
  if (!Number.isSafeInteger(donationID) || donationID <= 0) {
    return Response.json({ error: 'Choose a valid subscription.' }, { status: 400 });
  }

  const donation = await account.payload.find({
    collection: 'donations',
    where: {
      and: [
        { id: { equals: donationID } },
        { donor: { equals: account.donor.id } },
        { frequency: { equals: 'monthly' } },
      ],
    },
    depth: 0,
    limit: 1,
    overrideAccess: true,
  });
  const subscriptionID = donation.docs[0]?.stripeSubscriptionId;
  if (!subscriptionID) {
    return Response.json({ error: 'This recurring donation does not have a Stripe subscription yet.' }, { status: 404 });
  }

  const stripe = createTestStripeClient();
  if (!stripe) return Response.json({ error: 'Subscription management is not configured.' }, { status: 503 });

  try {
    const subscription = await stripe.subscriptions.retrieve(subscriptionID);
    const customerID = getStripeObjectID(subscription.customer);
    if (!customerID) return Response.json({ error: 'The Stripe customer could not be found.' }, { status: 404 });

    const customer = await stripe.customers.retrieve(customerID);
    if (
      'deleted' in customer
      || customer.email?.trim().toLowerCase() !== account.donor.email.trim().toLowerCase()
    ) {
      return Response.json({ error: 'The subscription could not be matched to this account.' }, { status: 404 });
    }

    const session = await stripe.billingPortal.sessions.create({
      customer: customerID,
      return_url: `${site.url}/account?tab=subscriptions`,
    });
    return Response.json({ url: session.url });
  } catch {
    console.error('Unable to create Stripe customer portal session.');
    return Response.json({ error: 'Could not open subscription management. Please try again later.' }, { status: 502 });
  }
}
