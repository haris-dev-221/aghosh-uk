import { z } from 'zod';

const emailSchema = z.string().trim().toLowerCase().max(254).email();
const honeypotSchema = z.string().max(200).optional().default('');

export const contactRequestSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: emailSchema,
  message: z.string().trim().min(1).max(4000),
  website: honeypotSchema,
}).strict();

export const accountRegistrationSchema = z.object({
  email: emailSchema,
  website: honeypotSchema,
}).strict();

export const registrationVerificationSchema = z.object({
  token: z.string().min(1).max(2048),
}).strict();

export const pagePreviewSchema = z.object({
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  token: z.string().min(1).max(4096),
}).strict();

export const completeRegistrationSchema = z.object({
  password: z.string().min(14).max(256),
  website: honeypotSchema,
}).strict();

export const setupAdminSchema = z.object({
  email: emailSchema,
  password: z.string()
    .min(14)
    .max(256)
    .regex(/[a-z]/, 'Password must include a lowercase letter.')
    .regex(/[A-Z]/, 'Password must include an uppercase letter.')
    .regex(/\d/, 'Password must include a number.')
    .regex(/[^A-Za-z0-9]/, 'Password must include a symbol.'),
  setupToken: z.string().min(32).max(512),
}).strict();

export const checkoutRequestSchema = z.object({
  basketId: z.string().uuid(),
  website: honeypotSchema,
}).strict();

export const subscriptionPortalSchema = z.object({
  donationId: z.string().min(1).max(64),
}).strict();

export const donationBasketSchema = z.object({
  donor: z.object({
    name: z.string().trim().min(1).max(120),
    email: emailSchema,
    phone: z.string().trim().max(40).optional().default(''),
  }).strict(),
  frequency: z.enum(['monthly', 'Monthly', 'one-off', 'One-off']),
  items: z.array(z.object({
    appeal: z.string().trim().min(1).max(160),
    amount: z.coerce.number().finite().min(1).max(10000),
    type: z.enum(['zakat', 'sadaqah', 'general', 'general charity']),
  }).strict()).min(1).max(10),
  giftAid: z.boolean().optional().default(false),
  giftAidConsent: z.boolean().optional().default(false),
  houseNumberName: z.string().trim().max(120).optional().default(''),
  postcode: z.string().trim().max(16).optional().default(''),
  website: honeypotSchema,
}).strict();
