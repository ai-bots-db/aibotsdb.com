import { cache } from 'react';
import { bots as packageBots, ipRanges as packageRanges, type Bot, type IPRangeSet } from 'ai-bots-db';

/** Latest data from the main repository; IP ranges there are synced daily. */
const RAW = 'https://raw.githubusercontent.com/ai-bots-db/ai-bots-db/main/dist';
/** How often (seconds) cached data is refreshed. */
export const REVALIDATE = 21600;

export type Data = {
  bots: Bot[];
  ipRanges: Record<string, IPRangeSet>;
  version: string;
  updatedAt: string;
  source: 'github' | 'package';
};

async function getJSON<T>(url: string): Promise<T> {
  const res = await fetch(url, { next: { revalidate: REVALIDATE } });
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return res.json() as Promise<T>;
}

function fromPackage(): Data {
  const bots = [...packageBots];
  return {
    bots,
    ipRanges: { ...packageRanges },
    version: 'package',
    updatedAt: bots.map((b) => b.lastVerifiedAt).sort().at(-1) ?? '',
    source: 'package',
  };
}

/** Load the database: GitHub first, the bundled npm package as a fallback. */
export const getData = cache(async (): Promise<Data> => {
  try {
    const [db, ipRanges] = await Promise.all([
      getJSON<{ version: string; updatedAt: string; bots: Bot[] }>(`${RAW}/bots.json`),
      getJSON<Record<string, IPRangeSet>>(`${RAW}/ip-ranges.json`),
    ]);
    if (!Array.isArray(db.bots) || db.bots.length < 10) throw new Error('unexpected data');
    return { bots: db.bots, ipRanges, version: db.version, updatedAt: db.updatedAt, source: 'github' };
  } catch {
    return fromPackage();
  }
});

export const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'unknown';

export type Company = { slug: string; name: string; url: string | null; bots: Bot[] };

export function companiesOf(bots: Bot[]): Company[] {
  const map = new Map<string, Company>();
  for (const b of bots) {
    const slug = slugify(b.operator.name);
    if (!map.has(slug)) map.set(slug, { slug, name: b.operator.name, url: b.operator.url, bots: [] });
    map.get(slug)!.bots.push(b);
  }
  return [...map.values()].sort(
    (a, b) => Number(a.name === 'Unknown') - Number(b.name === 'Unknown') || b.bots.length - a.bots.length || a.name.localeCompare(b.name),
  );
}

export function stats(data: Data) {
  const companies = new Set(data.bots.map((b) => b.operator.name)).size;
  const withIPs = data.bots.filter((b) => (data.ipRanges[b.id]?.prefixes.length ?? 0) > 0).length;
  const verified = data.bots.filter((b) => b.docsUrl).length;
  return { bots: data.bots.length, companies, withIPs, verified };
}

/** The bots most site owners ask about, shown first on the home page. */
export const FEATURED = [
  'gptbot', 'claudebot', 'google-extended', 'perplexitybot', 'meta-externalagent',
  'applebot-extended', 'ccbot', 'bytespider', 'oai-searchbot', 'amazonbot',
];
