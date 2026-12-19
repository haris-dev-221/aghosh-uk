import { getPayload } from 'payload';
import config from '@payload-config';
import { NextResponse } from 'next/server';
import { createAccountToken, verifyAccountToken } from '@/lib/accountTokens';
import { registrationVerificationSchema } from '@/lib/apiSchemas';
import { rateLimitResponse, readJsonBody } from '@/lib/requestSecurity';

export const runtime = 'nodejs';

async function findEligibleRegistration(email: string) {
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
  return donors.docs[0] && !customers.docs[0] ? payload : null;
}

function setSetupCookie(response: NextResponse, email: string): NextResponse {
  response.cookies.set(
    'account_setup',
    createAccountToken(email, 'complete-registration', 15 * 60 * 1000),
    {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 15 * 60,
    },
  );
  return response;
}

export async function POST(request: Request) {
  const limited = rateLimitResponse(request, { key: 'account-verify', limit: 10, windowMs: 15 * 60 * 1000 });
  if (limited) return limited;

  const body = await readJsonBody(request, 4 * 1024);
  if (!body.ok) return body.response;
  const parsed = registrationVerificationSchema.safeParse(body.data);
  const registration = parsed.success
    ? verifyAccountToken(parsed.data.token, 'verify-registration')
    : null;
  if (!registration || !(await findEligibleRegistration(registration.email))) {
    return Response.json(
      { error: 'This setup link is invalid or expired. Request a new one.' },
      { status: 401, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  const response = NextResponse.json(
    { ok: true },
    { headers: { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' } },
  );
  return setSetupCookie(response, registration.email);
}
