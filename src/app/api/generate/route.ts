import { GENERATORS, PURPOSES } from 'ai-bots-db';
import { getData } from '@/lib/data';

export const dynamic = 'force-dynamic';

const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, OPTIONS' };
type Format = keyof typeof GENERATORS;

/**
 * GET /api/generate?format=robots&block=training,data-provider
 * format: robots | nginx | apache | caddy | cloudflare | haproxy | lighttpd | iis | varnish
 * block: comma-separated purposes, or "all"
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const format = (searchParams.get('format') ?? 'robots') as Format;
  const block = (searchParams.get('block') ?? 'training,data-provider').split(',').map((s) => s.trim()).filter(Boolean);

  if (!(format in GENERATORS)) {
    return new Response(`Unknown format. Use one of: ${Object.keys(GENERATORS).join(', ')}\n`, { status: 400, headers: CORS });
  }
  const allowed = new Set<string>([...PURPOSES, 'all']);
  const bad = block.filter((p) => !allowed.has(p));
  if (!block.length || bad.length) {
    return new Response(`Unknown purpose: ${bad.join(', ') || '(none)'}. Use: ${[...allowed].join(', ')}\n`, { status: 400, headers: CORS });
  }

  const text = GENERATORS[format]((await getData()).bots, block as Parameters<(typeof GENERATORS)[Format]>[1]);
  return new Response(text, {
    headers: { ...CORS, 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600, s-maxage=21600' },
  });
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}
