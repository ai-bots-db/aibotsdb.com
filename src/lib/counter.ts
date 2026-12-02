/**
 * Download counters stored in Redis via the Upstash REST API (no driver needed).
 *
 * Configure with the env vars that Vercel's Upstash integration creates:
 *   KV_REST_API_URL and KV_REST_API_TOKEN (or UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN).
 * Without them, counting is skipped and counts read as empty, so local development just works.
 *
 * Keys:
 *   downloads              hash: file name -> total downloads
 *   downloads:YYYY-MM-DD   hash: file name -> downloads that day (kept 400 days)
 * Only counts are stored: no IP addresses, user-agents or other personal data.
 */

const URL_ = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;

export const countingEnabled = Boolean(URL_ && TOKEN);

const TOTAL_KEY = 'downloads';
const DAY_TTL_SECONDS = 400 * 24 * 60 * 60;

async function redis<T>(path: string, body: unknown, revalidate?: number): Promise<T | null> {
  if (!countingEnabled) return null;
  try {
    const res = await fetch(`${URL_}${path}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      ...(revalidate === undefined ? { cache: 'no-store' as const } : { next: { revalidate } }),
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null; // counting must never break a download or a page
  }
}

/** Requests from crawlers and link previews are not counted. */
export function isCountable(userAgent: string | null): boolean {
  return !/bot|crawl|spider|slurp|preview|facebookexternalhit|headless/i.test(userAgent ?? '');
}

/** Add one download for a file (total and today's count). */
export async function countDownload(file: string): Promise<void> {
  const day = `${TOTAL_KEY}:${new Date().toISOString().slice(0, 10)}`;
  await redis('/pipeline', [
    ['HINCRBY', TOTAL_KEY, file, 1],
    ['HINCRBY', day, file, 1],
    ['EXPIRE', day, DAY_TTL_SECONDS],
  ]);
}

/** Total downloads per file. Cached for `revalidate` seconds. */
export async function getDownloadCounts(revalidate = 300): Promise<Record<string, number>> {
  const data = await redis<{ result: string[] | null }>('/', ['HGETALL', TOTAL_KEY], revalidate);
  const flat = data?.result ?? [];
  const counts: Record<string, number> = {};
  for (let i = 0; i + 1 < flat.length; i += 2) counts[flat[i]] = Number(flat[i + 1]) || 0;
  return counts;
}
