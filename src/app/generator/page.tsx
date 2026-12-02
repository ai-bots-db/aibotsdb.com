import type { Metadata } from 'next';
import { GENERATORS, type Purpose } from 'ai-bots-db';
import { getData } from '@/lib/data';
import { Generator } from '@/components/Generator';

export const revalidate = 21600;

export const metadata: Metadata = {
  title: 'robots.txt generator for AI bots',
  description:
    'Generate robots.txt, nginx, Apache, Caddy, Cloudflare, HAProxy, lighttpd, IIS or Varnish rules that block AI training bots like GPTBot and ClaudeBot while keeping AI search.',
  alternates: { canonical: '/generator' },
};

export default async function GeneratorPage() {
  const data = await getData();
  const counts: Partial<Record<Purpose, number>> = {};
  for (const b of data.bots) counts[b.purpose] = (counts[b.purpose] ?? 0) + 1;
  return (
    <section className="band tight">
      <div className="wrap">
        <div className="page-head">
          <h1>Block AI bots</h1>
          <p className="lead">
            Choose what to block and where, then copy the result. Most sites block training and data providers but keep AI
            search, so they still get visitors from ChatGPT search, Perplexity and Claude.
          </p>
        </div>
        <Generator counts={counts} initial={GENERATORS.robots(data.bots, ['training', 'data-provider'])} />
        <p className="notice" style={{ marginTop: 28 }}>
          robots.txt is a request, not a lock: polite bots follow it, others don&apos;t. Server rules (nginx, Apache,
          Cloudflare…) actually refuse the request. Use both for the best protection.
        </p>
      </div>
    </section>
  );
}
