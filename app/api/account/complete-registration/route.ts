import { getPayload } from 'payload';
import config from '@payload-config';
import { NextRequest, NextResponse } from 'next/server';
import { verifyAccountToken } from '@/lib/accountTokens';
import { completeRegistrationSchema } from '@/lib/apiSchemas';
import { rateLimitResponse, readJsonBody } from '@/lib/requestSecurity';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  const limited = rateLimitResponse(request, { key: 'account-completion', limit: 5, windowMs: 15 * 60 * 1000 });
  if (limited) return limited;

  const setupCookie = request.cookies.get('account_setup')?.value || '';
  const setup = verifyAccountToken(setupCookie, 'complete-registration');
  if (!setup) return Response.json({ error: 'Your verification session expired. Request a new link.' }, { status: 401 });

  const body = await readJsonBody(request, 4 * 1024);
  if (!body.ok) return body.response;
  const parsed = completeRegistrationSchema.safeParse(body.data);
  if (!parsed.success || parsed.data.website) {
    return Response.json({ error: 'Choose a valid password to finish account setup.' }, { status: 400 });
  }
  const password = parsed.data.password;
  if (
    password.length < 14
    || !/[a-z]/.test(password)
    || !/[A-Z]/.test(password)
    || !/\d/.test(password)
    || !/[^A-Za-z0-9]/.test(password)
  ) {
    return Response.json({
      error: 'Use at least 14 characters, including uppercase and lowercase letters, a number, and a symbol.',
    }, { status: 400 });
  }

  const payload = await getPayload({ config });
  const [donors, customers] = await Promise.all([
    payload.find({
      collection: 'donors',
      where: { email: { equals: setup.email } },
      depth: 0,
      limit: 1,
      overrideAccess: true,
    }),
    payload.find({
      collection: 'customers',
      where: { email: { equals: setup.email } },
      depth: 0,
      limit: 1,
      overrideAccess: true,
    }),
  ]);
  const donor = donors.docs[0];
  if (!donor || customers.docs[0]) {
    return Response.json({ error: 'This account could not be created. Please sign in or request a new setup link.' }, { status: 409 });
  }

  await payload.create({
    collection: 'customers',
    data: {
      email: setup.email,
      password,
      name: donor.name,
      donor: donor.id,
    },
    depth: 0,
    overrideAccess: true,
  });

  const response = NextResponse.json({ message: 'Your account is ready. Sign in with your email and password.' });
  response.cookies.delete('account_setup');
  return response;
}
