import type { Bot } from 'ai-bots-db';
import type { BotRow } from '@/components/BotTable';
import { slugify, type Data } from './data';

/** The small slice of each bot the client-side table needs. */
export function toRows(bots: Bot[], data: Data): BotRow[] {
  return bots
    .map((b) => ({
      id: b.id,
      name: b.name,
      operator: b.operator.name,
      operatorSlug: slugify(b.operator.name),
      purpose: b.purpose,
      respects: b.robotsTxt?.respects ?? null,
      ips: (data.ipRanges[b.id]?.prefixes.length ?? 0) > 0,
      confirmed: b.docsUrl !== null,
      deprecated: b.status === 'deprecated',
    }))
    .sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }));
}
