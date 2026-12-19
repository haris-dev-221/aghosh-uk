type RateLimitOptions = {
  key: string;
  limit: number;
  windowMs: number;
};

type JsonBodyResult =
  | { ok: true; data: unknown }
  | { ok: false; response: Response };

const requestCounts = new Map<string, { count: number; resetAt: number }>();
let lastCleanup = 0;

export function rateLimitResponse(request: Request, options: RateLimitOptions): Response | null {
  const now = Date.now();
  const ip = request.headers.get('x-real-ip')
    || request.headers.get('cf-connecting-ip')
    || request.headers.get('x-forwarded-for')?.split(',').pop()?.trim()
    || 'unknown';
  const key = `${options.key}:${ip}`;
  let entry = requestCounts.get(key);

  if (!entry || entry.resetAt <= now) {
    entry = { count: 0, resetAt: now + options.windowMs };
    requestCounts.set(key, entry);
  }

  entry.count += 1;
  if (now - lastCleanup > options.windowMs) {
    for (const [storedKey, storedEntry] of requestCounts) {
      if (storedEntry.resetAt <= now) requestCounts.delete(storedKey);
    }
    lastCleanup = now;
  }

  while (requestCounts.size > 10_000) {
    const oldestKey = requestCounts.keys().next().value;
    if (!oldestKey) break;
    requestCounts.delete(oldestKey);
  }

  if (entry.count <= options.limit) return null;

  return Response.json(
    { error: 'Too many requests. Please try again later.' },
    {
      status: 429,
      headers: { 'Retry-After': String(Math.max(1, Math.ceil((entry.resetAt - now) / 1000))) },
    },
  );
}

export async function readJsonBody(request: Request, maxBytes: number): Promise<JsonBodyResult> {
  const contentType = request.headers.get('content-type')?.split(';', 1)[0].trim().toLowerCase();
  if (contentType !== 'application/json') {
    return { ok: false, response: Response.json({ error: 'A JSON request is required.' }, { status: 415 }) };
  }

  const contentLength = Number(request.headers.get('content-length'));
  if (Number.isFinite(contentLength) && contentLength > maxBytes) {
    return { ok: false, response: Response.json({ error: 'Request body is too large.' }, { status: 413 }) };
  }

  if (!request.body) {
    return { ok: false, response: Response.json({ error: 'A valid JSON body is required.' }, { status: 400 }) };
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      return { ok: false, response: Response.json({ error: 'Request body is too large.' }, { status: 413 }) };
    }
    chunks.push(value);
  }

  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }

  try {
    return { ok: true, data: JSON.parse(new TextDecoder().decode(bytes)) as unknown };
  } catch {
    return { ok: false, response: Response.json({ error: 'A valid JSON body is required.' }, { status: 400 }) };
  }
}
