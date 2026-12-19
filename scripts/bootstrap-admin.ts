import config from '@payload-config';
import { getPayload } from 'payload';

function isStrongPassword(password: string): boolean {
  return password.length >= 14
    && /[a-z]/.test(password)
    && /[A-Z]/.test(password)
    && /\d/.test(password)
    && /[^A-Za-z0-9]/.test(password);
}

const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD;

if (!email || !password || !isStrongPassword(password)) {
  throw new Error('Set ADMIN_EMAIL and a strong ADMIN_PASSWORD (14+ characters with upper/lowercase, a number, and a symbol).');
}

const payload = await getPayload({ config });

try {
  const existingUsers = await payload.find({
    collection: 'users',
    depth: 0,
    limit: 1,
    overrideAccess: true,
  });

  if (existingUsers.docs.length > 0) {
    throw new Error('A user already exists. Bootstrap is restricted to an empty users collection.');
  }

  await payload.create({
    collection: 'users',
    data: { email, password, role: 'admin' },
    context: { bootstrapAdmin: true },
    depth: 0,
    overrideAccess: true,
  });

  console.log('Initial administrator created.');
} finally {
  await payload.db.pool.end();
}
