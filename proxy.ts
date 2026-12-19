import { NextRequest, NextResponse } from 'next/server';
import { timingSafeEqual } from 'node:crypto';

function safeEqual(value: string, expected: string): boolean {
  const left = Buffer.from(value);
  const right = Buffer.from(expected);
  return left.length === right.length && timingSafeEqual(left, right);
}

export function proxy(req: NextRequest) {
  const email = process.env.ADMIN_EMAIL;
  const pw = process.env.ADMIN_PASSWORD;
  const h = req.headers.get('authorization') || '';
  const [scheme, encoded] = h.split(' ');
  const credentials = scheme?.toLowerCase() === 'basic' && encoded
    ? Buffer.from(encoded, 'base64').toString('utf8')
    : '';
  const separator = credentials.indexOf(':');
  const username = separator >= 0 ? credentials.slice(0, separator) : '';
  const password = separator >= 0 ? credentials.slice(separator + 1) : '';
  if (
    email
    && pw
    && safeEqual(username.toLowerCase(), email.toLowerCase())
    && safeEqual(password, pw)
  ) {
    return NextResponse.next();
  }
  return new NextResponse('Authentication required', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="Admin"' },
  });
}

export const config = { matcher: ['/api/admin/:path*'] };