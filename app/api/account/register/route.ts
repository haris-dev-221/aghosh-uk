import { getPayload } from 'payload';
import config from '@payload-config';
import { after } from 'next/server';
import { createAccountToken } from '@/lib/accountTokens';
import { site } from '@/data/site';
import { accountRegistrationSchema } from '@/lib/apiSchemas';
import { rateLimitResponse, readJsonBody } from '@/lib/requestSecurity';

export const runtime = 'nodejs';

const genericResponse = {
  message: 'If this email is linked to an Aghosh UK donation, we will send an account setup link.',
};

export async function POST(request: Request) {
  const limited = rateLimitResponse(request, { key: 'account-registration', limit: 5, windowMs: 15 * 60 * 1000 });
  if (limited) return limited;

  const body = await readJsonBody(request, 4 * 1024);
  if (!body.ok) return body.response;
  const parsed = accountRegistrationSchema.safeParse(body.data);
  if (!parsed.success) {
    return Response.json({ error: 'Enter a valid email address.' }, { status: 400 });
  }
  if (parsed.data.website) return Response.json(genericResponse);
  const email = parsed.data.email;

  const payload = await getPayload({ config });
  const [donors, customers] = await Promise.all([
    payload.find({
      collection: 'donors',
      where: { email: { equals: email } },
      depth: 0,
      limit: 1,
      overrideAccess: true,
    }),
    payload.find({
      collection: 'customers',
      where: { email: { equals: email } },
      depth: 0,
      limit: 1,
      overrideAccess: true,
    }),
  ]);
  if (!donors.docs[0] || customers.docs[0]) return Response.json(genericResponse);

  const token = createAccountToken(email, 'verify-registration', 15 * 60 * 1000);
  const verifyURL = `${site.url}/account#setupToken=${encodeURIComponent(token)}`;
  after(async () => {
    try {
      await payload.sendEmail({
        to: email,
        subject: 'Set up your Aghosh UK account',
        text: `Verify your email and set up your Aghosh UK account within 15 minutes: ${verifyURL}`,
        html: `<p>Verify your email to set up your Aghosh UK account.</p><p><a href="${verifyURL}">Verify email and continue</a></p><p>This link expires in 15 minutes. If you did not request this, you can ignore this email.</p>`,
      });
    } catch {
      console.error('Unable to send customer account verification email.');
    }
  });

  return Response.json(genericResponse);
}
