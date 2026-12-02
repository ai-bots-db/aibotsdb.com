import type { Metadata } from 'next';
import { getData, stats } from '@/lib/data';
import { toRows } from '@/lib/rows';
import { BotTable } from '@/components/BotTable';
import { GITHUB } from '@/lib/purposes';

export const revalidate = 21600;

export const metadata: Metadata = {
  title: 'All AI bots and crawlers',
  description:
    'Searchable list of every known AI crawler, fetcher and agent: GPTBot, ClaudeBot, PerplexityBot, Google-Extended and more, with purpose, robots.txt support and official IP ranges.',
  alternates: { canonical: '/bots' },
};

export default async function BotsPage() {
  const data = await getData();
  const s = stats(data);
  return (
    <section className="band tight">
      <div className="wrap">
        <div className="page-head">
          <h1>All {s.bots} AI bots</h1>
          <p className="lead">
            Every AI crawler, fetcher and agent we know of, from {s.companies} companies. Click a bot for its user-agent,
            IP ranges and how to block it. Missing one?{' '}
            <a href={`${GITHUB}/issues/new?template=new-bot.yml`}>Report it</a>.
          </p>
        </div>
        <BotTable rows={toRows(data.bots, data)} />
        <p className="muted" style={{ marginTop: 14, fontSize: 14 }}>
          robots.txt: ✅ respects it · ❌ ignores it · ❔ unknown · – no token. &ldquo;Unconfirmed&rdquo; bots come from
          community sources and still need their operator&apos;s documentation.
        </p>
      </div>
    </section>
  );
}
