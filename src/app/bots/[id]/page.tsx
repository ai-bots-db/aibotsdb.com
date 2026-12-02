import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { GENERATORS } from 'ai-bots-db';
import { getData, slugify } from '@/lib/data';
import { PURPOSE_INFO, RESPECTS_LABEL, GITHUB } from '@/lib/purposes';
import { Purpose } from '@/components/Purpose';
import { Code } from '@/components/Code';

export const revalidate = 21600;
export const dynamicParams = false;

type Props = { params: Promise<{ id: string }> };

export async function generateStaticParams() {
  const data = await getData();
  return data.bots.map((b) => ({ id: b.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const bot = (await getData()).bots.find((b) => b.id === id);
  if (!bot) return {};
  const by = bot.operator.name === 'Unknown' ? '' : ` by ${bot.operator.name}`;
  return {
    title: `${bot.name}${by}: what it is and how to block it`,
    description: `${bot.description} User-agent, robots.txt token, official IP ranges and ready-to-copy rules to block or allow ${bot.name}.`,
    alternates: { canonical: `/bots/${bot.id}` },
  };
}

/** Strip the generated header so a single bot's snippet is short. */
const body = (text: string) => text.split('\n').filter((l) => !l.startsWith('# ')).join('\n').trim() + '\n';

export default async function BotPage({ params }: Props) {
  const { id } = await params;
  const data = await getData();
  const bot = data.bots.find((b) => b.id === id);
  if (!bot) notFound();

  const ranges = data.ipRanges[bot.id];
  const siblings = data.bots.filter((b) => b.operator.name === bot.operator.name && b.id !== bot.id && bot.operator.name !== 'Unknown');
  const only = [bot];
  const snippets = [
    bot.robotsTxt && { title: 'robots.txt', code: body(GENERATORS.robots(only, ['all'])) },
    bot.userAgent && { title: 'nginx (in the http block, then: if ($ai_bot) { return 403; })', code: body(GENERATORS.nginx(only, ['all'])) },
    bot.userAgent && { title: 'Apache / .htaccess', code: body(GENERATORS.apache(only, ['all'])) },
    bot.userAgent && { title: 'Cloudflare WAF expression', code: body(GENERATORS.cloudflare(only, ['all'])) },
  ].filter((s): s is { title: string; code: string } => Boolean(s));
  const info = PURPOSE_INFO[bot.purpose];

  return (
    <article className="band tight">
      <div className="wrap stack" style={{ gap: 28 }}>
        <nav className="muted breadcrumb-center" style={{ fontSize: 14 }} aria-label="Breadcrumb">
          <Link href="/bots">Bots</Link> / <Link href={`/companies/${slugify(bot.operator.name)}`}>{bot.operator.name}</Link> / {bot.name}
        </nav>

        <header className="stack detail-head" style={{ gap: 14 }}>
          <div className="actions" style={{ alignItems: 'center', justifyContent: 'center' }}>
            <Purpose value={bot.purpose} />
            {bot.status === 'deprecated' && <span className="pill">Deprecated</span>}
            {!bot.docsUrl && <span className="pill">Unconfirmed</span>}
          </div>
          <h1>{bot.name}</h1>
          <p className="lead">{bot.description}</p>
          <p>
            <b>{info.label}:</b> {info.meaning} <span className="muted">{info.advice}</span>
          </p>
        </header>

        {bot.notes && <p className="notice">{bot.notes}</p>}

        <div className="grid-2" style={{ alignItems: 'start' }}>
          <dl className="facts">
            <dt>Company</dt>
            <dd>
              <Link href={`/companies/${slugify(bot.operator.name)}`}>{bot.operator.name}</Link>
              {bot.operator.url && (
                <>
                  {' · '}
                  <a href={bot.operator.url} rel="nofollow noopener">website</a>
                </>
              )}
            </dd>
            <dt>User-agent contains</dt>
            <dd>{bot.userAgent ? <code>{bot.userAgent.pattern}</code> : <span className="muted">No distinct user-agent</span>}</dd>
            <dt>robots.txt token</dt>
            <dd>
              {bot.robotsTxt ? (
                <>
                  <code>{bot.robotsTxt.token}</code> · {RESPECTS_LABEL[bot.robotsTxt.respects]}
                </>
              ) : (
                <span className="muted">None</span>
              )}
            </dd>
            <dt>Official IP ranges</dt>
            <dd>
              {ranges && bot.verification.ipRangesUrl ? (
                <>
                  {ranges.prefixes.length} ranges · <a href={bot.verification.ipRangesUrl} rel="nofollow noopener">source</a>
                  <span className="muted"> · updated <span style={{ whiteSpace: 'nowrap' }}>{ranges.updatedAt}</span></span>
                </>
              ) : (
                <span className="muted">Not published</span>
              )}
            </dd>
            {bot.verification.reverseDns.length > 0 && (
              <>
                <dt>Reverse DNS</dt>
                <dd>{bot.verification.reverseDns.map((d) => <code key={d}>{d} </code>)}</dd>
              </>
            )}
            {bot.verification.webBotAuth && (
              <>
                <dt>Signed requests</dt>
                <dd>Yes (Web Bot Auth / HTTP Message Signatures)</dd>
              </>
            )}
            <dt>Documentation</dt>
            <dd>{bot.docsUrl ? <a href={bot.docsUrl} rel="nofollow noopener">Official docs</a> : <span className="muted">No official page yet</span>}</dd>
            <dt>Sources</dt>
            <dd>
              {bot.sources.map((s, i) => (
                <span key={s}>
                  {i > 0 && ' · '}
                  <a href={s} rel="nofollow noopener">{new URL(s).hostname.replace(/^www\./, '')}</a>
                </span>
              ))}
            </dd>
            <dt>Added · verified</dt>
            <dd style={{ whiteSpace: 'nowrap' }}>{bot.addedAt} · {bot.lastVerifiedAt}</dd>
            {bot.contributors.length > 0 && (
              <>
                <dt>Bot hunters</dt>
                <dd>{bot.contributors.map((u) => <a key={u} href={`https://github.com/${u}`}>@{u} </a>)}</dd>
              </>
            )}
          </dl>

          <div className="stack">
            <h2 style={{ fontSize: 24 }}>Block {bot.name}</h2>
            {snippets.length ? (
              snippets.map((s) => <Code key={s.title} title={s.title} code={s.code} />)
            ) : (
              <p className="muted">
                This bot has no distinct user-agent or robots.txt token, so it can&apos;t be blocked by name.
                {bot.verification.webBotAuth && ' Identify it by its signed requests instead.'}
              </p>
            )}
            <p className="muted" style={{ fontSize: 14 }}>
              Want to block more bots at once? Use the <Link href="/generator">generator</Link>.
            </p>
          </div>
        </div>

        {bot.userAgent && bot.userAgent.examples.length > 0 && (
          <section className="stack">
            <h2 style={{ fontSize: 24 }}>Example user-agent</h2>
            {bot.userAgent.examples.map((ex) => <Code key={ex} code={ex} lang="text" />)}
          </section>
        )}

        {siblings.length > 0 && (
          <section className="stack">
            <h2 style={{ fontSize: 24 }}>Other {bot.operator.name} bots</h2>
            <div className="chips">
              {siblings.map((b) => (
                <Link key={b.id} className="chip" href={`/bots/${b.id}`}>
                  {b.name} <Purpose value={b.purpose} />
                </Link>
              ))}
            </div>
          </section>
        )}

        <p className="muted" style={{ fontSize: 14 }}>
          Something wrong or out of date?{' '}
          <a href={`${GITHUB}/blob/main/bots/${bot.id}.json`}>Edit this bot on GitHub</a> or{' '}
          <a href={`${GITHUB}/issues/new?template=update-bot.yml&title=${encodeURIComponent(`Update bot: ${bot.id}`)}`}>report a change</a>.
        </p>
      </div>
    </article>
  );
}
