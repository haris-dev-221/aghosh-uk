import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

type AccountTokenPurpose = 'verify-registration' | 'complete-registration';

type AccountTokenPayload = {
  email: string;
  expiresAt: number;
  nonce: string;
  purpose: AccountTokenPurpose;
};

function getSecret(): string {
  const secret = process.env.PAYLOAD_SECRET?.trim();
  if (!secret) throw new Error('PAYLOAD_SECRET is required for customer account tokens.');
  return secret;
}

export function createAccountToken(
  email: string,
  purpose: AccountTokenPurpose,
  lifetimeMs: number,
): string {
  const payload: AccountTokenPayload = {
    email,
    purpose,
    expiresAt: Date.now() + lifetimeMs,
    nonce: randomBytes(16).toString('hex'),
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = createHmac('sha256', getSecret()).update(encodedPayload).digest('base64url');
  return `${encodedPayload}.${signature}`;
}

export function verifyAccountToken(
  token: string,
  purpose: AccountTokenPurpose,
): AccountTokenPayload | null {
  const [encodedPayload, providedSignature, ...extra] = token.split('.');
  if (!encodedPayload || !providedSignature || extra.length > 0) return null;

  const expectedSignature = createHmac('sha256', getSecret()).update(encodedPayload).digest();
  let actualSignature: Buffer;
  try {
    actualSignature = Buffer.from(providedSignature, 'base64url');
  } catch {
    return null;
  }
  if (actualSignature.length !== expectedSignature.length || !timingSafeEqual(actualSignature, expectedSignature)) {
    return null;
  }

  try {
    const payload: unknown = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8'));
    if (
      !payload
      || typeof payload !== 'object'
      || !('email' in payload)
      || typeof payload.email !== 'string'
      || !('purpose' in payload)
      || !('expiresAt' in payload)
      || typeof payload.expiresAt !== 'number'
      || payload.expiresAt <= Date.now()
      || !('nonce' in payload)
      || typeof payload.nonce !== 'string'
    ) {
      return null;
    }
    if (
      (payload.purpose !== 'verify-registration' && payload.purpose !== 'complete-registration')
      || payload.purpose !== purpose
    ) return null;

    return {
      email: payload.email,
      expiresAt: payload.expiresAt,
      nonce: payload.nonce,
      purpose: payload.purpose,
    };
  } catch {
    return null;
  }
}
