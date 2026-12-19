import { draftMode } from 'next/headers';
import { NextResponse } from 'next/server';
import { getPayload } from 'payload';
import config from '@payload-config';
import { pagePreviewSchema } from '@/lib/apiSchemas';
import { rateLimitResponse, readJsonBody } from '@/lib/requestSecurity';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const limited = rateLimitResponse(request, { key: 'page-preview', limit: 20, windowMs: 60 * 1000 });
  if (limited) return limited;

  const body = await readJsonBody(request, 8 * 1024);
  if (!body.ok) return body.response;
  const parsed = pagePreviewSchema.safeParse(body.data);
  if (!parsed.success) {
    return Response.json({ error: 'Preview authorization failed.' }, { status: 400 });
  }

  const payload = await getPayload({ config });
  const { user } = await payload.auth({
    headers: new Headers({ Authorization: `JWT ${parsed.data.token}` }),
  });

  if (!user || user.collection !== 'users' || (user.role !== 'admin' && user.role !== 'editor')) {
    return Response.json({ error: 'Preview authorization failed.' }, { status: 403 });
  }

  const { docs } = await payload.find({
    collection: 'pages',
    where: { slug: { equals: parsed.data.slug } },
    limit: 1,
    overrideAccess: true,
    user,
  });
  if (!docs[0]) return Response.json({ error: 'Preview authorization failed.' }, { status: 404 });

  const draft = await draftMode();
  draft.enable();
  return NextResponse.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } });
}
