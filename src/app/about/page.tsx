import type { Metadata } from 'next';
import Link from 'next/link';
import { getData, stats } from '@/lib/data';
import { GITHUB } from '@/lib/purposes';

export const revalidate = 21600;

export const metadata: Metadata = {
  title: 'About',
  description: 'AI Bots DB is a free, open, community-built list of every AI bot on the web: who runs it, what it wants, and how to verify it.',
  alternates: { canonical: '/about' },
};

export default async function AboutPage() {
  const data = await getData();
  const s = stats(data);
  return (
    <section className="band tight">
      <div className="wrap">
        <div className="page-head">
          <h1>About AI Bots DB</h1>
          <p className="lead">
            A free, open list of every AI bot on the web, so every website owner can decide who reads their content.
          </p>
        </div>

        <div className="stats" style={{ maxWidth: 760, margin: '0 auto 40px', textAlign: 'center' }}>
          <div className="stat"><b>{s.bots}</b><span>AI bots</span></div>
          <div className="stat"><b>{s.companies}</b><span>companies</span></div>
          <div className="stat"><b>{s.withIPs}</b><span>official IP lists</span></div>
          <div className="stat"><b>{s.verified}</b><span>confirmed by docs</span></div>
        </div>

        <div className="prose">
          <h2>What is AI Bots DB?</h2>
          <p>
            AI Bots DB is a free, open database of AI crawlers and bots, the automated visitors that AI companies send to
            websites. For every bot it records who runs it, what it does with your content, how to recognize it by its
            user-agent, which official IP addresses it uses, and how to block or allow it. The data is public domain,
            updated every day, and available as a website, downloadable files, a free API and packages for JavaScript,
            Python, Go and PHP.
          </p>
          <p>
            It is built for website owners, developers, hosting companies and researchers who want to understand and
            control how AI uses the web, without guessing and without paying for a closed list.
          </p>

          <h2>Why this exists</h2>
          <p>
            AI companies now run dozens of bots. Some collect content to train models, some power AI search and send
            visitors back, some fetch a page because a person asked for it, and some resell what they collect. Site owners
            need to tell them apart, and user-agents are easy to fake.
          </p>
          <p>
            The information existed, but it was scattered across company help pages, blog posts and personal lists.
            AI Bots DB puts it in one place, in a format that any website, server and programming language can use.
          </p>

          <h2>What makes it different</h2>
          <ul>
            <li><b>Purpose labels.</b> Block AI training and keep AI search, instead of all or nothing.</li>
            <li><b>Official IP ranges</b>, synced every day, so fake bots can be caught.</li>
            <li><b>Sources for every entry.</b> Official company documentation where it exists, clearly marked when it doesn&apos;t.</li>
            <li><b>Works everywhere:</b> JSON, CSV, robots.txt, nine server formats, packages for four languages and a free API.</li>
            <li><b>Free forever.</b> The data is public domain (CC0) and the code is MIT.</li>
          </ul>

          <h2>How the data stays accurate</h2>
          <ol>
            <li>Every bot lives in its own file in the <a href={GITHUB}>GitHub repository</a>.</li>
            <li>Every change is checked automatically: schema, duplicates, sources and formatting.</li>
            <li>Official IP lists are downloaded from each company every day.</li>
            <li>Bots that come from community sources are marked &ldquo;unconfirmed&rdquo; until someone finds the company&apos;s documentation.</li>
          </ol>

          <h2>Our principles</h2>
          <ul>
            <li><b>Neutral.</b> We describe what a bot does, not whether it is good or bad. Your site, your rules.</li>
            <li><b>Transparent.</b> Every fact links to where it came from.</li>
            <li><b>Independent.</b> AI Bots DB is a community project and is not affiliated with any company listed.</li>
          </ul>

          <h2>Built by the community</h2>
          <p>
            Anyone can help, and most contributions need no code: report a bot you saw in your logs, or find the official
            page for one of the bots still waiting for confirmation. Everyone who adds or verifies a bot is credited in the
            data and on the leaderboard.
          </p>
          <p>
            Thanks also to the people behind <a href="https://github.com/ai-robots-txt/ai.robots.txt">ai.robots.txt</a> and{' '}
            <a href="https://knownagents.com">Known Agents</a>, who documented many of these bots first.
          </p>
          <div className="actions" style={{ marginTop: 18, justifyContent: 'center' }}>
            <a className="btn primary" href={`${GITHUB}/blob/main/CONTRIBUTING.md`}>Start contributing</a>
            <Link className="btn sponsor" href="/sponsors">♥ Become a sponsor</Link>
            <Link className="btn" href="/contact">Contact</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
