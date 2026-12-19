import { timingSafeEqual } from 'node:crypto';
import config from '@payload-config';
import { getPayload } from 'payload';
import { setupAdminSchema } from '@/lib/apiSchemas';
import { rateLimitResponse, readJsonBody } from '@/lib/requestSecurity';

export const runtime = 'nodejs';

function matchesSetupToken(token: string, expected: string): boolean {
  const tokenBuffer = Buffer.from(token);
  const expectedBuffer = Buffer.from(expected);
  return tokenBuffer.length === expectedBuffer.length
    && timingSafeEqual(tokenBuffer, expectedBuffer);
}

export async function POST(request: Request) {
  const limited = rateLimitResponse(request, {
    key: 'initial-admin-setup',
    limit: 3,
    windowMs: 15 * 60 * 1000,
  });
  if (limited) return limited;

  const body = await readJsonBody(request, 8 * 1024);
  if (!body.ok) return body.response;

  const parsed = setupAdminSchema.safeParse(body.data);
  if (!parsed.success) {
    return Response.json({ error: 'Provide a valid email, strong password, and setup token.' }, { status: 400 });
  }

  const expectedToken = process.env.SETUP_TOKEN?.trim();
  if (!expectedToken || expectedToken.length < 32 || !matchesSetupToken(parsed.data.setupToken, expectedToken)) {
    return Response.json({ error: 'Invalid setup token.' }, { status: 401 });
  }

  try {
    const payload = await getPayload({ config });
    const lockClient = await payload.db.pool.connect();
    try {
      await lockClient.query('BEGIN');
      await lockClient.query('SELECT pg_advisory_xact_lock($1, $2)', [20261219, 1]);

      const users = await payload.find({
        collection: 'users',
        depth: 0,
        limit: 1,
        overrideAccess: true,
      });

      if (users.docs.length > 0) {
        await lockClient.query('ROLLBACK');
        return Response.json({ error: 'Initial administrator setup is already complete.' }, { status: 409 });
      }

      await payload.create({
        collection: 'users',
        data: {
          email: parsed.data.email,
          password: parsed.data.password,
          role: 'admin',
        },
        context: { bootstrapAdmin: true },
        depth: 0,
        overrideAccess: true,
      });
      await lockClient.query('COMMIT');
      return Response.json({ ok: true });
    } catch (error) {
      await lockClient.query('ROLLBACK');
      throw error;
    } finally {
      lockClient.release();
    }
  } catch {
    console.error('Initial administrator setup failed.');
    return Response.json({ error: 'Unable to create the initial administrator.' }, { status: 500 });
  }
}
