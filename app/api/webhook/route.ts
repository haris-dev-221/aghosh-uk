import Stripe from 'stripe';
import { getPayload } from 'payload';
import config from '@payload-config';
import { createTestStripeClient, getStripeObjectID, parseDonationIDs } from '@/lib/stripe';
import { sendDonationEmails } from '@/lib/donationEmails';

export const runtime = 'nodejs';
export const maxDuration = 60;

type DonationSubscriptionStatus =
  | 'active'
  | 'canceled'
  | 'incomplete'
  | 'incomplete_expired'
  | 'past_due'
  | 'trialing'
  | 'unpaid'
  | 'paused';

function relationID(value: unknown): number | null {
  if (typeof value === 'number') return value;
  if (value && typeof value === 'object' && 'id' in value) {
    const id = value.id;
    if (typeof id === 'number') return id;
  }
  return null;
}

async function updateDonationIDs(
  payload: Awaited<ReturnType<typeof getPayload>>,
  donationIDs: number[],
  data: Record<string, unknown>,
) {
  for (const id of donationIDs) {
    await payload.update({
      collection: 'donations',
      id,
      data,
      depth: 0,
      overrideAccess: true,
    });
  }
}

async function updateSubscriptionDonations(
  payload: Awaited<ReturnType<typeof getPayload>>,
  subscriptionID: string,
  subscriptionStatus: DonationSubscriptionStatus,
) {
  const { docs } = await payload.find({
    collection: 'donations',
    where: { stripeSubscriptionId: { equals: subscriptionID } },
    depth: 0,
    limit: 10000,
    pagination: false,
    overrideAccess: true,
  });

  for (const donation of docs) {
    await payload.update({
      collection: 'donations',
      id: donation.id,
      data: { subscriptionStatus },
      depth: 0,
      overrideAccess: true,
    });
  }
}

async function processSubscriptionInvoice(
  stripe: Stripe,
  payload: Awaited<ReturnType<typeof getPayload>>,
  invoice: Stripe.Invoice,
  status: 'paid' | 'failed',
) {
  const expandedInvoice = await stripe.invoices.retrieve(invoice.id, {
    expand: ['lines.data.price.product'],
  });
  const subscriptionID = getStripeObjectID(expandedInvoice.subscription);
  if (!subscriptionID) {
    throw new Error(`Stripe invoice ${invoice.id} is missing its subscription ID.`);
  }
  const paymentID = getStripeObjectID(expandedInvoice.payment_intent);
  const processedDonationIDs: number[] = [];

  for (const line of expandedInvoice.lines.data) {
    if (line.type !== 'subscription' || line.proration || !line.price || line.amount <= 0) continue;

    const productValue = line.price.product;
    const product = typeof productValue === 'string'
      ? await stripe.products.retrieve(productValue)
      : productValue;
    if (!('metadata' in product)) {
      throw new Error(`Stripe product for invoice line ${line.id} was deleted.`);
    }
    const templateID = Number(product.metadata.donation_id);
    if (!Number.isSafeInteger(templateID) || templateID <= 0) {
      throw new Error(`Stripe invoice line ${line.id} has no valid donation reference.`);
    }

    const template = await payload.findByID({
      collection: 'donations',
      id: templateID,
      depth: 0,
      overrideAccess: true,
    });
    const donorID = relationID(template.donor);
    const appealID = relationID(template.appeal);
    if (donorID === null || appealID === null) {
      throw new Error(`Donation ${templateID} is missing its donor or appeal relationship.`);
    }

    const matchingLine = await payload.find({
      collection: 'donations',
      where: { stripeInvoiceLineId: { equals: line.id } },
      depth: 0,
      limit: 1,
      overrideAccess: true,
    });
    const donationSubscriptionStatus: DonationSubscriptionStatus = status === 'paid' ? 'active' : 'past_due';
    const paymentData = {
      donor: donorID,
      appeal: appealID,
      amount: Number((line.amount / 100).toFixed(2)),
      currency: 'GBP' as const,
      donationType: template.donationType,
      frequency: 'monthly' as const,
      status,
      giftAid: template.giftAid,
      ...(template.giftAidDeclaration ? { giftAidDeclaration: template.giftAidDeclaration } : {}),
      ...(paymentID ? { stripePaymentId: paymentID } : {}),
      stripeSubscriptionId: subscriptionID,
      stripeInvoiceId: invoice.id,
      stripeInvoiceLineId: line.id,
      subscriptionStatus: donationSubscriptionStatus,
    };

    if (matchingLine.docs[0]) {
      processedDonationIDs.push(matchingLine.docs[0].id);
      await payload.update({
        collection: 'donations',
        id: matchingLine.docs[0].id,
        data: paymentData,
        depth: 0,
        overrideAccess: true,
      });
    } else if (!template.stripeInvoiceLineId) {
      processedDonationIDs.push(template.id);
      await payload.update({
        collection: 'donations',
        id: template.id,
        data: paymentData,
        depth: 0,
        overrideAccess: true,
      });
    } else {
      const createdDonation = await payload.create({
        collection: 'donations',
        data: paymentData,
        depth: 0,
        overrideAccess: true,
      });
      processedDonationIDs.push(createdDonation.id);
    }
  }

  await updateSubscriptionDonations(payload, subscriptionID, status === 'paid' ? 'active' : 'past_due');
  return processedDonationIDs;
}

function subscriptionStatus(status: Stripe.Subscription.Status): DonationSubscriptionStatus {
  if (
    status === 'active'
    || status === 'canceled'
    || status === 'incomplete'
    || status === 'incomplete_expired'
    || status === 'past_due'
    || status === 'trialing'
    || status === 'unpaid'
    || status === 'paused'
  ) {
    return status;
  }
  throw new Error(`Unsupported Stripe subscription status: ${status}`);
}

export async function POST(request: Request) {
  const stripe = createTestStripeClient();
  const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!stripe || !secret) return new Response('Stripe test mode is not configured.', { status: 503 });

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      await request.text(),
      request.headers.get('stripe-signature') || '',
      secret,
    );
  } catch {
    return new Response('Invalid Stripe webhook signature.', { status: 400 });
  }

  if (event.livemode) return new Response('Live Stripe events are disabled.', { status: 400 });

  const payload = await getPayload({ config });

  try {
    switch (event.type) {
      case 'checkout.session.completed':
      case 'checkout.session.async_payment_succeeded': {
        const session = event.data.object as Stripe.Checkout.Session;
        const donationIDs = parseDonationIDs(session.metadata?.donation_ids);
        if (donationIDs.length === 0) {
          console.warn('Ignoring Checkout session without donation metadata.');
          break;
        }

        const subscriptionID = getStripeObjectID(session.subscription);
        const paymentID = getStripeObjectID(session.payment_intent);
        if (session.mode === 'subscription') {
          await updateDonationIDs(payload, donationIDs, {
            stripeCheckoutSessionId: session.id,
            ...(subscriptionID ? { stripeSubscriptionId: subscriptionID } : {}),
          });
        } else {
          await updateDonationIDs(payload, donationIDs, {
            stripeCheckoutSessionId: session.id,
            ...(paymentID ? { stripePaymentId: paymentID } : {}),
            ...(session.payment_status === 'paid' ? { status: 'paid' } : {}),
          });
          if (session.payment_status === 'paid') {
            await sendDonationEmails(payload, donationIDs);
          }
        }
        break;
      }

      case 'checkout.session.async_payment_failed': {
        const session = event.data.object as Stripe.Checkout.Session;
        await updateDonationIDs(payload, parseDonationIDs(session.metadata?.donation_ids), {
          status: 'failed',
          stripeCheckoutSessionId: session.id,
        });
        break;
      }

      case 'payment_intent.succeeded':
      case 'payment_intent.payment_failed': {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        await updateDonationIDs(
          payload,
          parseDonationIDs(paymentIntent.metadata.donation_ids),
          {
            stripePaymentId: paymentIntent.id,
            status: event.type === 'payment_intent.succeeded' ? 'paid' : 'failed',
          },
        );
        break;
      }

      case 'charge.refunded': {
        const charge = event.data.object as Stripe.Charge;
        const paymentID = getStripeObjectID(charge.payment_intent);
        if (paymentID) {
          const { docs } = await payload.find({
            collection: 'donations',
            where: { stripePaymentId: { equals: paymentID } },
            depth: 0,
            limit: 10000,
            pagination: false,
            overrideAccess: true,
          });
          await updateDonationIDs(payload, docs.map((donation) => donation.id), { status: 'refunded' });
        }
        break;
      }

      case 'invoice.paid':
      case 'invoice.payment_failed': {
        const donationIDs = await processSubscriptionInvoice(
          stripe,
          payload,
          event.data.object as Stripe.Invoice,
          event.type === 'invoice.paid' ? 'paid' : 'failed',
        );
        if (event.type === 'invoice.paid') {
          await sendDonationEmails(payload, donationIDs);
        }
        break;
      }

      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription;
        await updateSubscriptionDonations(
          payload,
          subscription.id,
          subscriptionStatus(subscription.status),
        );
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        await updateSubscriptionDonations(payload, subscription.id, 'canceled');
        break;
      }
    }
  } catch {
    console.error('Stripe webhook could not be processed.');
    return new Response('Stripe webhook processing failed.', { status: 500 });
  }

  return Response.json({ received: true });
}
