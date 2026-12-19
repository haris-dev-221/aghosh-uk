import { getCustomerDonor } from '@/lib/customerSession';

export const runtime = 'nodejs';

const privateNoStore = { headers: { 'Cache-Control': 'private, no-store' } };

export async function GET(request: Request) {
  const account = await getCustomerDonor(request);
  if (!account) {
    return Response.json({ error: 'Please sign in to view your account.' }, { status: 401, ...privateNoStore });
  }

  const { docs } = await account.payload.find({
    collection: 'donations',
    where: { donor: { equals: account.donor.id } },
    depth: 1,
    sort: '-createdAt',
    limit: 100,
    overrideAccess: true,
  });

  const donations = docs.map((donation) => {
    const appeal = typeof donation.appeal === 'object' ? donation.appeal : null;
    return {
      id: String(donation.id),
      date: donation.createdAt,
      appeal: appeal?.title || 'Aghosh UK appeal',
      amount: donation.amount,
      currency: donation.currency,
      donationType: donation.donationType,
      frequency: donation.frequency,
      status: donation.status,
    };
  });

  const subscriptions = new Map<string, {
    donationId: string;
    appeal: string;
    amount: number;
    currency: string;
    status: string;
    date: string;
  }>();
  for (const donation of docs) {
    if (donation.frequency !== 'monthly' || !donation.stripeSubscriptionId) continue;
    const appeal = typeof donation.appeal === 'object' ? donation.appeal : null;
    if (!subscriptions.has(donation.stripeSubscriptionId)) {
      subscriptions.set(donation.stripeSubscriptionId, {
        donationId: String(donation.id),
        appeal: appeal?.title || 'Aghosh UK appeal',
        amount: donation.amount,
        currency: donation.currency,
        status: donation.subscriptionStatus || 'incomplete',
        date: donation.createdAt,
      });
    }
  }

  return Response.json({
    donations,
    subscriptions: [...subscriptions.values()],
  }, privateNoStore);
}
