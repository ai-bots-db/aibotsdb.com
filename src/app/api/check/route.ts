import { getData } from '@/lib/data';
import { check } from '@/lib/detect';

export const dynamic = 'force-dynamic';

const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, OPTIONS' };

/**
 * GET /api/check?ua=<user-agent>&ip=<address>
 * Without `ua`, the caller's own User-Agent header is checked.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const ua = searchParams.get('ua') ?? request.headers.get('user-agent');
  const ip = searchParams.get('ip')?.trim() || null;
  if (ua && ua.length > 2000) {
    return Response.json({ error: 'ua is too long' }, { status: 400, headers: CORS });
  }
  const result = check(await getData(), ua, ip);
  return Response.json(result, { headers: { ...CORS, 'Cache-Control': 'no-store' } });
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}
