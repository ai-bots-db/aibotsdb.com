import type { Metadata } from 'next';
import Link from 'next/link';
import type { Purpose as PurposeType } from 'ai-bots-db';
import { GENERATORS } from 'ai-bots-db';
import { getData, stats, FEATURED } from '@/lib/data';
import { GITHUB } from '@/lib/purposes';
import { Purpose, PurposeMix } from '@/components/Purpose';
import { Code } from '@/components/Code';
import type { Lang } from '@/lib/highlight';

export const revalidate = 21600;

export const metadata: Metadata = {
  title: { absolute: 'AI Bots DB: Open Database of AI Crawlers & Bots' },
  description:
    'Free, open database of AI crawlers and bots like GPTBot, ClaudeBot and PerplexityBot. See who runs each one, how to block it, and catch fake bots.',
  alternates: { canonical: '/' },
};

type Install = { lang: string; hl: Lang; note: string; install: string; code: string; link: { label: string; href: string } };

const INSTALL: Install[] = [
  {
    lang: 'JavaScript / TypeScript',
    hl: 'js',
    note: 'Node.js, Deno, Bun, browsers, Next.js middleware, Cloudflare Workers. Zero dependencies.',
    install: 'npm install ai-bots-db',
    code: `import { check } from 'ai-bots-db';

const { bot, spoofed } = check({ userAgent, ip });
if (spoofed || bot?.purpose === 'training') {
  return new Response('Forbidden', { status: 403 });
}`,
    link: { label: 'npm', href: 'https://www.npmjs.com/package/ai-bots-db' },
  },
  {
    lang: 'Python',
    hl: 'py',
    note: 'Django, Flask, FastAPI or any script. Standard library only, Python 3.10+.',
    install: 'pip install ai-bots-db',
    code: `from ai_bots_db import check

r = check(user_agent=ua, ip=ip)
if r.spoofed or (r.bot and r.bot["purpose"] == "training"):
    abort(403)`,
    link: { label: 'PyPI', href: 'https://pypi.org/project/ai-bots-db/' },
  },
  {
    lang: 'Go',
    hl: 'go',
    note: 'net/http middleware, Gin, Echo. Data embedded, standard library only.',
    install: 'go get github.com/ai-bots-db/ai-bots-db/packages/go',
    code: `res := aibotsdb.Check(r.UserAgent(), ip)
training := res.Bot != nil &&
	res.Bot.Purpose == aibotsdb.PurposeTraining

if res.Spoofed || training {
	http.Error(w, "Forbidden", http.StatusForbidden)
	return
}`,
    link: { label: 'Go package', href: `${GITHUB}/tree/main/packages/go` },
  },
  {
    lang: 'PHP',
    hl: 'php',
    note: 'Laravel, Symfony, WordPress or plain PHP 8.1+. No dependencies.',
    install: 'composer require ai-bots-db/ai-bots-db',
    code: `use AIBotsDB\\AIBotsDB;

$r = AIBotsDB::check($userAgent, $ip);
$purpose = $r['bot']['purpose'] ?? null;

if ($r['spoofed'] || $purpose === 'training') {
    http_response_code(403);
    exit;
}`,
    link: { label: 'Packagist', href: 'https://packagist.org/packages/ai-bots-db/ai-bots-db' },
  },
  {
    lang: 'Any other language',
    hl: 'sh',
    note: 'Plain JSON and CSV files, or the free HTTP API. No package needed.',
    install: 'curl -s https://aibotsdb.com/bots.json',
    code: `# 1. Match each bot's userAgent.pattern
#    (case-insensitive, longest pattern first)
# 2. Check the IP against ip-ranges.json

# Or let the free API do both:
curl "https://aibotsdb.com/api/check?ua=GPTBot"`,
    link: { label: 'API docs', href: '/api' },
  },
];

export default async function Home() {
  const data = await getData();
  const s = stats(data);
  const counts: Partial<Record<PurposeType, number>> = {};
  for (const b of data.bots) counts[b.purpose] = (counts[b.purpose] ?? 0) + 1;
  const featured = FEATURED.map((id) => data.bots.find((b) => b.id === id)).filter((b) => b !== undefined);
  const agents = GENERATORS.robots(data.bots, ['training', 'data-provider'])
    .split('\n')
    .filter((l) => l.startsWith('User-agent:'));
  const robotsPreview = [...agents.slice(0, 9), `# …and ${agents.length - 9} more`, 'Disallow: /'].join('\n');

  return (
    <>
      <section className="hero-band">
        <div className="wrap hero">
          <div className="stack">
            <h1>Open Database of AI Crawlers &amp; Bots</h1>
            <p className="lead">
              GPTBot, ClaudeBot, PerplexityBot and {s.bots - 3} more. See who runs each one, block AI training, keep AI
              search, and catch fake bots.
            </p>
            <div className="actions">
              <Link className="btn primary" href="/generator">
                Block AI bots
              </Link>
              <Link className="btn" href="/bots">
                Browse {s.bots} bots
              </Link>
              <a className="btn" href={GITHUB}>
                ★ Star on GitHub
              </a>
            </div>
            <div className="stats">
              <div className="stat"><b>{s.bots}</b><span>AI bots</span></div>
              <div className="stat"><b>{s.companies}</b><span>companies</span></div>
              <div className="stat"><b>{s.withIPs}</b><span>official IP lists</span></div>
              <div className="stat"><b>daily</b><span>IP range sync</span></div>
            </div>
          </div>

          <div className="botlist" aria-label="Well-known AI bots">
            <div className="botlist-head">
              <span className="eyes" aria-hidden="true"><i /><i /></span>
              <span>Who is reading your site?</span>
              <span>{s.bots} bots</span>
            </div>
            {featured.map((b, i) => (
              <Link key={b.id} href={`/bots/${b.id}`} className={i >= 7 ? 'botrow extra' : 'botrow'}>
                <b>{b.name}</b>
                <small>{b.operator.name}</small>
                <Purpose value={b.purpose} />
              </Link>
            ))}
            <Link href="/bots" className="botrow" style={{ justifyContent: 'center', display: 'flex', fontWeight: 700 }}>
              See all {s.bots} bots →
            </Link>
          </div>
        </div>
      </section>

      <section className="band alt">
        <div className="wrap">
          <div className="section-head">
            <h2>Not all AI bots want the same thing</h2>
            <p className="lead">
              Some train models on your content. Others send visitors from AI search. Each bot has a purpose label, so you
              can block one kind and keep the other.
            </p>
          </div>
          <PurposeMix counts={counts} />
          <div className="grid-3" style={{ marginTop: 28 }}>
            <div className="card">
              <Purpose value="training" />
              <h3>Block training</h3>
              <p className="muted">GPTBot, ClaudeBot, Google-Extended, CCBot and more collect content to train AI models.</p>
            </div>
            <div className="card">
              <Purpose value="search" />
              <h3>Keep AI search</h3>
              <p className="muted">OAI-SearchBot, PerplexityBot and Claude-SearchBot can link back to you from AI answers.</p>
            </div>
            <div className="card">
              <Purpose value="user-fetch" />
              <h3>Decide on live fetches</h3>
              <p className="muted">ChatGPT-User and Perplexity-User fetch a page because a person asked for it.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap grid-2" style={{ alignItems: 'center', gap: 'clamp(24px,4vw,56px)' }}>
          <div className="stack">
            <h2>Block AI bots in 60 seconds</h2>
            <p className="lead">Pick what to block, pick your platform, copy the result. Updated every time a new bot is added.</p>
            <ol className="stack" style={{ paddingLeft: 20, gap: 8 }}>
              <li>Choose purposes: training, data providers, or every AI bot.</li>
              <li>Choose a format: robots.txt, nginx, Apache, Caddy, Cloudflare, HAProxy, lighttpd, IIS or Varnish.</li>
              <li>Copy it into your site. Done.</li>
            </ol>
            <div className="actions">
              <Link className="btn primary" href="/generator">Open the generator</Link>
              <a className="btn" href="/ai-robots.txt">robots.txt</a>
              <a className="btn" href="/download/robots.txt" download="robots.txt" title="Download robots.txt">⬇ Download</a>
            </div>
          </div>
          <Code title="robots.txt: block training and data providers" code={robotsPreview} />
        </div>
      </section>

      <section className="band alt">
        <div className="wrap grid-2" style={{ alignItems: 'center', gap: 'clamp(24px,4vw,56px)' }}>
          <div className="stack">
            <h2>Catch fake bots</h2>
            <p className="lead">
              Anyone can send a GPTBot user-agent. AI Bots DB checks the visitor&apos;s IP against the official ranges that
              OpenAI, Anthropic, Google, Perplexity, Apple and others publish, synced every day.
            </p>
            <div className="actions">
              <Link className="btn primary" href="/check">Try the bot checker</Link>
              <Link className="btn" href="/api">Use the free API</Link>
            </div>
          </div>
          <div className="stack">
            <div className="result bad">
              <span className="pill pill-bad">Spoofed</span>
              <b>Says GPTBot, but the IP is not OpenAI&apos;s</b>
              <span className="muted">198.51.100.7 is outside every range in openai.com/gptbot.json</span>
            </div>
            <div className="result ok">
              <span className="pill pill-ok">Verified</span>
              <b>Real ClaudeBot from Anthropic</b>
              <span className="muted">IP is inside claude.com/crawling/bots.json</span>
            </div>
          </div>
        </div>
      </section>

      <section className="band" id="languages">
        <div className="wrap">
          <div className="section-head">
            <h2>Use it in any language</h2>
            <p className="lead">
              Packages for JavaScript, Python, Go and PHP, or plain{' '}
              <a href={`${GITHUB}/blob/main/dist/bots.json`}>JSON</a> and <a href={`${GITHUB}/blob/main/dist/bots.csv`}>CSV</a>{' '}
              for everything else.
            </p>
          </div>
          <div className="lang-rows">
            {INSTALL.map((i) => (
              <div key={i.lang} className="lang-row">
                <div className="stack" style={{ gap: 10 }}>
                  <h3>{i.lang}</h3>
                  <p className="muted">{i.note}</p>
                  <Code code={i.install} lang="sh" inline />
                  <a href={i.link.href} style={{ fontWeight: 700 }}>{i.link.label} →</a>
                </div>
                <Code title="Example" code={i.code} lang={i.hl} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="band" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="cta">
            <div className="stack">
              <h2>Join the bot hunters</h2>
              <p className="lead">
                New AI bots appear every week. If you run a website, your server logs are the best source there is.
                Report a bot in a minute, or verify one of the {s.bots - s.verified} bots waiting for confirmation. No
                coding needed.
              </p>
            </div>
            <div className="actions">
              <a className="btn" href={`${GITHUB}/issues/new?template=new-bot.yml`}>Report a bot</a>
              <a className="btn ghost" href={`${GITHUB}/blob/main/docs/help-wanted.md`}>Help verify</a>
              <Link className="btn ghost" href="/sponsors">Sponsor</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
