import { getCustomerDonor } from '@/lib/customerSession';

export const runtime = 'nodejs';

function escapeHTML(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const account = await getCustomerDonor(request);
  if (!account) return new Response('Please sign in to view this receipt.', { status: 401 });

  const { id } = await params;
  const donationID = Number(id);
  if (!Number.isSafeInteger(donationID) || donationID <= 0) {
    return new Response('Donation not found.', { status: 404 });
  }

  const result = await account.payload.find({
    collection: 'donations',
    where: {
      and: [
        { id: { equals: donationID } },
        { donor: { equals: account.donor.id } },
      ],
    },
    depth: 1,
    limit: 1,
    overrideAccess: true,
  });
  const donation = result.docs[0];
  if (!donation) return new Response('Donation not found.', { status: 404 });
  if (donation.status !== 'paid') return new Response('A receipt is available after payment is complete.', { status: 409 });

  const appeal = typeof donation.appeal === 'object' ? donation.appeal : null;
  const name = escapeHTML(account.donor.name);
  const appealTitle = escapeHTML(appeal?.title || 'Aghosh UK appeal');
  const donationType = escapeHTML(donation.donationType);
  const date = escapeHTML(new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(donation.createdAt)));
  const amount = new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: donation.currency || 'GBP',
  }).format(donation.amount);
  const giftAidText = donation.giftAid
    ? 'Gift Aid was declared for this donation.'
    : 'No Gift Aid declaration was recorded for this donation.';

  const html = `<!doctype html>
<html lang="en-GB">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Donation receipt | Aghosh UK</title>
  <meta name="robots" content="noindex,nofollow">
  <style>
    body{margin:0;padding:40px 18px;background:#f5f6f7;color:#242a33;font:15px/1.6 Arial,sans-serif}
    main{max-width:680px;margin:0 auto;padding:36px;border:1px solid #e2e5e8;border-radius:10px;background:#fff}
    h1{margin:0 0 8px;color:#073e80;font-size:28px}
    .muted{color:#59636f}
    dl{display:grid;grid-template-columns:1fr auto;gap:12px;margin:28px 0}
    dt,dd{margin:0;padding-bottom:10px;border-bottom:1px solid #e2e5e8}
    dd{text-align:right;font-weight:600}
    .amount{font-size:20px;color:#073e80}
    button{margin-top:20px;border:0;border-radius:6px;padding:11px 18px;background:#c5df2e;color:#162b3b;font-weight:700;cursor:pointer}
    @media print{body{padding:0;background:#fff}main{border:0;box-shadow:none}button{display:none}}
  </style>
</head>
<body>
  <main>
    <h1>Donation receipt</h1>
    <p class="muted">Aghosh UK — Alkhidmat Foundation · Charity number 1178778</p>
    <p>Thank you, ${name}, for supporting Aghosh UK.</p>
    <dl>
      <dt>Appeal</dt><dd>${appealTitle}</dd>
      <dt>Donation date</dt><dd>${date}</dd>
      <dt>Donation type</dt><dd>${donationType}</dd>
      <dt>Frequency</dt><dd>${donation.frequency === 'monthly' ? 'Monthly' : 'One-off'}</dd>
      <dt>Payment status</dt><dd>Paid</dd>
      <dt class="amount">Amount</dt><dd class="amount">${escapeHTML(amount)}</dd>
    </dl>
    <p class="muted">${giftAidText}</p>
    <button type="button" onclick="window.print()">Print / Save as PDF</button>
  </main>
</body>
</html>`;

  return new Response(html, {
    headers: {
      'Cache-Control': 'private, no-store',
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'",
      'Content-Type': 'text/html; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
