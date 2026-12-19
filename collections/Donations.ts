import type { CollectionAfterChangeHook, CollectionConfig } from 'payload';
import { administratorOnly } from './access';
import { canManageFinance } from './financeAccess';

function relationID(value: unknown): number | string | null {
  if (typeof value === 'number' || typeof value === 'string') return value;
  if (value && typeof value === 'object' && 'id' in value) {
    const id = value.id;
    if (typeof id === 'number' || typeof id === 'string') return id;
  }
  return null;
}

const recalculateDonorTotals: CollectionAfterChangeHook = async ({ doc, previousDoc, req }) => {
  const donorIDs = new Set(
    [relationID(doc.donor), relationID(previousDoc?.donor)].filter(
      (id): id is number | string => id !== null,
    ),
  );

  for (const donorID of donorIDs) {
    const { docs } = await req.payload.find({
      collection: 'donations',
      where: {
        and: [
          { donor: { equals: donorID } },
          { status: { equals: 'paid' } },
        ],
      },
      depth: 0,
      limit: 10000,
      pagination: false,
      overrideAccess: true,
      req,
    });
    const totalDonated = Number(
      docs.reduce((total, donation) => total + (Number(donation.amount) || 0), 0).toFixed(2),
    );

    await req.payload.update({
      collection: 'donors',
      id: donorID,
      data: { totalDonated },
      depth: 0,
      overrideAccess: true,
      req,
    });
  }

  return doc;
};

export const Donations: CollectionConfig = {
  slug: 'donations',
  admin: {
    hidden: true,
    useAsTitle: 'stripePaymentId',
    defaultColumns: [
      'donor',
      'appeal',
      'amount',
      'donationType',
      'frequency',
      'status',
      'giftAid',
      'createdAt',
    ],
    listSearchableFields: ['donor.email', 'stripePaymentId'],
    group: 'Finance',
    components: {
      beforeList: ['@/components/admin/DonationsExportButton#DonationsExportButton'],
    },
  },
  access: {
    admin: canManageFinance,
    create: canManageFinance,
    read: canManageFinance,
    update: canManageFinance,
    delete: administratorOnly,
  },
  hooks: {
    afterChange: [recalculateDonorTotals],
  },
  fields: [
    { name: 'donor', type: 'relationship', relationTo: 'donors', required: true, index: true },
    { name: 'appeal', type: 'relationship', relationTo: 'appeals', required: true, index: true },
    { name: 'amount', type: 'number', label: 'Amount (£)', min: 1, required: true },
    {
      name: 'currency',
      type: 'select',
      label: 'Currency',
      options: [{ label: 'GBP (£)', value: 'GBP' }],
      defaultValue: 'GBP',
      required: true,
    },
    {
      name: 'donationType',
      type: 'select',
      label: 'Donation type',
      options: [
        { label: 'Zakat', value: 'zakat' },
        { label: 'Sadaqah', value: 'sadaqah' },
        { label: 'General', value: 'general' },
      ],
      required: true,
      index: true,
    },
    {
      name: 'frequency',
      type: 'select',
      label: 'Frequency',
      options: [
        { label: 'One-off', value: 'one-off' },
        { label: 'Monthly', value: 'monthly' },
      ],
      required: true,
      index: true,
    },
    {
      name: 'status',
      type: 'select',
      label: 'Status',
      options: [
        { label: 'Pending', value: 'pending' },
        { label: 'Paid', value: 'paid' },
        { label: 'Failed', value: 'failed' },
        { label: 'Refunded', value: 'refunded' },
      ],
      defaultValue: 'pending',
      required: true,
      index: true,
    },
    { name: 'giftAid', type: 'checkbox', label: 'Gift Aid', defaultValue: false, index: true },
    {
      name: 'giftAidDeclaration',
      type: 'group',
      label: 'Gift Aid declaration',
      admin: { condition: (_, siblingData) => siblingData?.giftAid === true },
      fields: [
        { name: 'fullName', type: 'text', label: 'Full name' },
        { name: 'houseNumberName', type: 'text', label: 'House number or name' },
        { name: 'postcode', type: 'text', label: 'Postcode' },
        { name: 'consentText', type: 'textarea', label: 'Declaration text' },
        { name: 'declaredAt', type: 'date', label: 'Declaration date' },
      ],
    },
    { name: 'stripePaymentId', type: 'text', label: 'Stripe payment ID', index: true },
    { name: 'stripeSubscriptionId', type: 'text', label: 'Stripe subscription ID', index: true },
    {
      name: 'subscriptionStatus',
      type: 'select',
      label: 'Subscription status',
      options: [
        { label: 'Active', value: 'active' },
        { label: 'Cancelled', value: 'canceled' },
        { label: 'Incomplete', value: 'incomplete' },
        { label: 'Expired incomplete', value: 'incomplete_expired' },
        { label: 'Past due', value: 'past_due' },
        { label: 'Trialing', value: 'trialing' },
        { label: 'Unpaid', value: 'unpaid' },
        { label: 'Paused', value: 'paused' },
      ],
    },
    { name: 'stripeCheckoutSessionId', type: 'text', label: 'Stripe Checkout session ID', index: true },
    { name: 'stripeInvoiceId', type: 'text', label: 'Stripe invoice ID', index: true },
    {
      name: 'stripeInvoiceLineId',
      type: 'text',
      label: 'Stripe invoice line ID',
      unique: true,
      admin: { hidden: true },
    },
    { name: 'receiptEmailSentAt', type: 'date', label: 'Receipt email sent at', admin: { hidden: true } },
    { name: 'staffNotificationSentAt', type: 'date', label: 'Staff notification sent at', admin: { hidden: true } },
    { name: 'basketId', type: 'text', label: 'Checkout basket ID', index: true, admin: { hidden: true } },
  ],
};
