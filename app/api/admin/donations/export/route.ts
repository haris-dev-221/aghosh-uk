import { getPayload } from 'payload';
import config from '@payload-config';
import { csvCell } from '@/lib/stripe';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function relationLabel(value: unknown): string {
  if (!value || typeof value !== 'object') return '';
  const record = value as Record<string, unknown>;
  return typeof record.title === 'string'
    ? record.title
    : typeof record.name === 'string'
      ? record.name
      : '';
}

export async function GET(request: Request) {
  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: request.headers });
  if (
    !user
    || user.collection !== 'users'
    || (user.role !== 'admin' && user.role !== 'finance')
  ) {
    return Response.json({ error: 'You do not have permission to export donations.' }, { status: 403 });
  }

  const { docs } = await payload.find({
    collection: 'donations',
    depth: 1,
    limit: 10000,
    pagination: false,
    sort: '-createdAt',
    overrideAccess: true,
  });
  const columns = [
    'Created at',
    'Donor name',
    'Donor email',
    'Donor phone',
    'Appeal',
    'Amount (£)',
    'Currency',
    'Donation type',
    'Frequency',
    'Status',
    'Gift Aid',
    'Gift Aid house number/name',
    'Gift Aid postcode',
    'Stripe payment ID',
    'Stripe subscription ID',
  ];
  const rows = docs.map((donation) => {
    const donor = typeof donation.donor === 'object' ? donation.donor : null;
    const declaration = donation.giftAidDeclaration;
    return [
      donation.createdAt,
      donor?.name,
      donor?.email,
      donor?.phone,
      relationLabel(donation.appeal),
      donation.amount,
      donation.currency,
      donation.donationType,
      donation.frequency,
      donation.status,
      donation.giftAid ? 'Yes' : 'No',
      declaration?.houseNumberName,
      declaration?.postcode,
      donation.stripePaymentId,
      donation.stripeSubscriptionId,
    ].map(csvCell).join(',');
  });
  const csv = `\uFEFF${[columns.map(csvCell).join(','), ...rows].join('\r\n')}`;
  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="donations.csv"',
      'Cache-Control': 'no-store',
    },
  });
}
