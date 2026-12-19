import { getPayload } from 'payload';
import config from '@payload-config';
import { createTestStripeClient, GIFT_AID_CONSENT_TEXT } from '@/lib/stripe';
import { donationBasketSchema } from '@/lib/apiSchemas';
import { rateLimitResponse, readJsonBody } from '@/lib/requestSecurity';

export const runtime = 'nodejs';

function normalizeDonationType(value: unknown): 'zakat' | 'sadaqah' | 'general' | null {
  if (typeof value !== 'string') return null;
  const normalized = value.trim().toLowerCase();
  if (normalized === 'zakat') return 'zakat';
  if (normalized === 'sadaqah') return 'sadaqah';
  if (normalized === 'general' || normalized === 'general charity') return 'general';
  return null;
}

export async function POST(request: Request) {
  const limited = rateLimitResponse(request, { key: 'donation-basket', limit: 10, windowMs: 10 * 60 * 1000 });
  if (limited) return limited;

  const body = await readJsonBody(request, 16 * 1024);
  if (!body.ok) return body.response;
  const parsed = donationBasketSchema.safeParse(body.data);
  if (!parsed.success) {
    return Response.json({ error: 'Provide valid donor details and donation items.' }, { status: 400 });
  }
  if (parsed.data.website) {
    return Response.json({ error: 'Could not create donation basket.' }, { status: 400 });
  }

  const stripe = createTestStripeClient();
  if (!stripe) {
    return Response.json({ error: 'Stripe test mode is not configured.' }, { status: 503 });
  }

  const { donor: donorInput, frequency: requestedFrequency } = parsed.data;
  const name = donorInput.name;
  const email = donorInput.email;
  const phone = donorInput.phone;
  const frequency = requestedFrequency.toLowerCase() === 'monthly' ? 'monthly' : 'one-off';
  const giftAid = parsed.data.giftAid;
  const houseNumberName = parsed.data.houseNumberName;
  const postcode = parsed.data.postcode.toUpperCase();
  if (giftAid && (!parsed.data.giftAidConsent || !houseNumberName || !postcode)) {
    return Response.json({ error: 'Gift Aid needs your consent, house number or name, and postcode.' }, { status: 400 });
  }

  const requestedItems = parsed.data.items.map((item) => {
    const appealSlug = item.appeal;
    const amount = item.amount;
    const donationType = normalizeDonationType(item.type);
    if (
      !appealSlug
      || !Number.isFinite(amount)
      || amount < 1
      || amount > 10000
      || !Number.isInteger(amount * 100)
      || !donationType
    ) {
      return null;
    }
    return { appealSlug, amount: Number(amount.toFixed(2)), donationType };
  });

  if (requestedItems.some((item) => item === null)) {
    return Response.json({ error: 'Each item needs a valid appeal, amount (£1–£10,000), and donation type.' }, { status: 400 });
  }

  const payload = await getPayload({ config });
  const resolvedItems = [];

  for (const item of requestedItems) {
    if (!item) continue;
    const appeals = await payload.find({
      collection: 'appeals',
      where: { slug: { equals: item.appealSlug } },
      depth: 0,
      limit: 1,
      overrideAccess: false,
    });
    const appeal = appeals.docs[0];
    if (!appeal) {
      return Response.json({ error: 'One or more selected appeals are not available.' }, { status: 400 });
    }
    if (frequency === 'monthly' && !appeal.allowMonthly) {
      return Response.json({ error: `${appeal.title} does not accept monthly donations.` }, { status: 400 });
    }
    if (
      appeal.donationTypes?.length
      && !appeal.donationTypes.includes(item.donationType)
    ) {
      return Response.json({ error: `The selected donation type is not available for ${appeal.title}.` }, { status: 400 });
    }
    const matchesPreset = appeal.donationOptions?.some(
      (option) => Math.round(option.amount * 100) === Math.round(item.amount * 100),
    ) ?? false;
    if (!appeal.allowCustomAmount && !matchesPreset) {
      return Response.json({ error: `Choose one of the listed donation amounts for ${appeal.title}.` }, { status: 400 });
    }
    resolvedItems.push({ ...item, appeal });
  }

  const existingDonors = await payload.find({
    collection: 'donors',
    where: { email: { equals: email } },
    depth: 0,
    limit: 1,
    overrideAccess: true,
  });

  const donorData = {
    name,
    email,
    ...(phone ? { phone } : {}),
    ...(giftAid ? { address: houseNumberName, postcode } : {}),
  };
  const donor = existingDonors.docs[0]
    ? await payload.update({
        collection: 'donors',
        id: existingDonors.docs[0].id,
        data: donorData,
        depth: 0,
        overrideAccess: true,
      })
    : await payload.create({
        collection: 'donors',
        data: { ...donorData, totalDonated: 0 },
        depth: 0,
        overrideAccess: true,
      });

  const basketId = crypto.randomUUID();
  const giftAidDeclaration = giftAid
    ? {
        fullName: name,
        houseNumberName,
        postcode,
        consentText: GIFT_AID_CONSENT_TEXT,
        declaredAt: new Date().toISOString(),
      }
    : undefined;

  const donations = [];
  for (const item of resolvedItems) {
    const donation = await payload.create({
      collection: 'donations',
      data: {
        donor: donor.id,
        appeal: item.appeal.id,
        amount: item.amount,
        currency: 'GBP',
        donationType: item.donationType,
        frequency,
        status: 'pending',
        giftAid,
        ...(giftAidDeclaration ? { giftAidDeclaration } : {}),
        basketId,
      },
      depth: 0,
      overrideAccess: true,
    });
    donations.push(donation);
  }

  return Response.json({
    basketId,
    itemCount: donations.length,
    total: Number(donations.reduce((total, donation) => total + donation.amount, 0).toFixed(2)),
  });
}
