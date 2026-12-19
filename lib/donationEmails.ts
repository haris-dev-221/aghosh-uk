import type { Payload } from 'payload';

function getRelation(
  value: object | string | number | null | undefined,
): { email?: unknown; name?: unknown; title?: unknown } | null {
  return value && typeof value === 'object'
    ? value as { email?: unknown; name?: unknown; title?: unknown }
    : null;
}

async function sendEmail(to: string, subject: string, text: string) {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.DONATION_FROM_EMAIL?.trim();
  if (!apiKey || !from) {
    console.warn('Donation email not sent because RESEND_API_KEY or DONATION_FROM_EMAIL is not configured.');
    return false;
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ from, to, subject, text }),
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Resend rejected a donation email (${response.status}): ${detail}`);
  }
  return true;
}

export async function sendDonationEmails(payload: Payload, donationIDs: number[]) {
  if (donationIDs.length === 0) return;

  const { docs } = await payload.find({
    collection: 'donations',
    where: { id: { in: donationIDs } },
    depth: 1,
    limit: 10,
    overrideAccess: true,
  });
  const paidDonations = docs.filter((donation) => donation.status === 'paid');
  if (paidDonations.length === 0) return;

  const firstDonation = paidDonations[0];
  const donor = getRelation(firstDonation.donor);
  const email = typeof donor?.email === 'string' ? donor.email : '';
  const name = typeof donor?.name === 'string' ? donor.name : 'Donor';
  const lines = paidDonations.map((donation) => {
    const appeal = getRelation(donation.appeal);
    const title = typeof appeal?.title === 'string' ? appeal.title : 'Aghosh UK appeal';
    return `£${Number(donation.amount).toFixed(2)} — ${title} (${donation.donationType})`;
  });
  const total = paidDonations.reduce((sum, donation) => sum + Number(donation.amount), 0);
  const giftAidText = paidDonations.some((donation) => donation.giftAid)
    ? 'Gift Aid declaration: ' + (firstDonation.giftAidDeclaration?.fullName || name)
    : 'No Gift Aid declaration was recorded for this payment.';
  const receiptText = [
    `Dear ${name},`,
    '',
    'Thank you for supporting Aghosh UK. Your donation payment has been received.',
    ...lines,
    `Total: £${total.toFixed(2)}`,
    giftAidText,
    '',
    'Aghosh UK — Alkhidmat Foundation (Registered charity no. 1178778)',
  ].join('\n');

  const pendingReceipt = paidDonations.filter((donation) => !donation.receiptEmailSentAt);
  if (pendingReceipt.length > 0) {
    if (!email) throw new Error(`Donor email is missing for donation ${firstDonation.id}.`);
    if (await sendEmail(email, 'Your Aghosh UK donation receipt', receiptText)) {
      const sentAt = new Date().toISOString();
      for (const donation of pendingReceipt) {
        await payload.update({
          collection: 'donations',
          id: donation.id,
          data: { receiptEmailSentAt: sentAt },
          depth: 0,
          overrideAccess: true,
        });
      }
    }
  }

  const staffEmail = process.env.DONATION_STAFF_EMAIL?.trim() || process.env.ADMIN_EMAIL?.trim();
  const pendingStaffNotification = paidDonations.filter((donation) => !donation.staffNotificationSentAt);
  if (pendingStaffNotification.length > 0 && staffEmail) {
    const staffText = [
      'A Stripe test-mode donation payment has been received.',
      `Donor: ${name} (${email || 'email not available'})`,
      ...lines,
      `Total: £${total.toFixed(2)}`,
      `Gift Aid: ${paidDonations.some((donation) => donation.giftAid) ? 'Yes' : 'No'}`,
      `Donation record IDs: ${paidDonations.map((donation) => donation.id).join(', ')}`,
    ].join('\n');
    if (await sendEmail(staffEmail, 'Aghosh UK: donation received', staffText)) {
      const sentAt = new Date().toISOString();
      for (const donation of pendingStaffNotification) {
        await payload.update({
          collection: 'donations',
          id: donation.id,
          data: { staffNotificationSentAt: sentAt },
          depth: 0,
          overrideAccess: true,
        });
      }
    }
  } else if (pendingStaffNotification.length > 0) {
    console.warn('Donation staff notification not sent because DONATION_STAFF_EMAIL and ADMIN_EMAIL are not configured.');
  }
}

