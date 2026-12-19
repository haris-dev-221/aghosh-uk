import { getPayload } from 'payload';
import config from '@payload-config';
import { contactRequestSchema } from '@/lib/apiSchemas';
import { rateLimitResponse, readJsonBody } from '@/lib/requestSecurity';

export async function POST(request: Request) {
  const limited = rateLimitResponse(request, { key: 'contact', limit: 5, windowMs: 10 * 60 * 1000 });
  if (limited) return limited;

  const body = await readJsonBody(request, 8 * 1024);
  if (!body.ok) return body.response;
  const parsed = contactRequestSchema.safeParse(body.data);
  if (!parsed.success) {
    return Response.json({ error: 'Please fill in your name, a valid email and a message.' }, { status: 400 });
  }
  if (parsed.data.website) return Response.json({ ok: true });

  try {
    const payload = await getPayload({ config });
    await payload.create({
      collection: 'contact-messages',
      data: {
        name: parsed.data.name,
        email: parsed.data.email,
        message: parsed.data.message,
        status: 'new',
      },
      depth: 0,
      overrideAccess: true,
    });
    return Response.json({ ok: true });
  } catch {
    console.error('Unable to save contact message.');
    return Response.json({ error: 'Unable to send your message. Please try again later.' }, { status: 500 });
  }
}
