import { getPayload } from 'payload';
import config from '@payload-config';
import { rateLimitResponse } from '@/lib/requestSecurity';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const limited = rateLimitResponse(request, { key: 'appeals', limit: 60, windowMs: 60 * 1000 });
  if (limited) return limited;

  try {
    const payload = await getPayload({ config });
    const { docs } = await payload.find({
      collection: 'appeals',
      depth: 0,
      limit: 100,
      sort: 'displayOrder',
      overrideAccess: false,
    });

    return Response.json(docs.map((appeal) => ({
      slug: appeal.slug,
      title: appeal.title,
      donationOptions: appeal.donationOptions || [],
      allowCustomAmount: appeal.allowCustomAmount ?? true,
      allowMonthly: appeal.allowMonthly ?? false,
      donationTypes: appeal.donationTypes || [],
    })));
  } catch {
    console.error('[api/appeals] Failed to load appeals.');
    return Response.json({ error: 'Unable to load appeals.' }, { status: 500 });
  }
}
