import type { Metadata } from 'next';
import Link from 'next/link';
import { getData, stats } from '@/lib/data';
import { GITHUB, SPONSORS_URL } from '@/lib/purposes';

export const revalidate = 21600;

export const metadata: Metadata = {
  title: 'Sponsors',
  description: 'Sponsor AI Bots DB, the free open list of every AI bot on the web, and keep the data accurate for everyone.',
  alternates: { canonical: '/sponsors' },
};

/** Kinds of sponsors. Amounts and exact tiers live on GitHub Sponsors, so they are managed in one place. */
const TIERS = [
  {
    icon: '☕',
    name: 'Individuals',
    tagline: 'Any amount, monthly or one-time',
    perks: ['Our thanks', 'Sponsor badge on your GitHub profile', 'Your name on this page and in the README'],
    cta: 'Sponsor on GitHub',
  },
  {
    icon: '🚀',
    name: 'Companies',
    tagline: 'For teams whose products rely on AI bot data',
    perks: ['Your logo on this page, the home page and the README', 'A link to your website', "Sponsor from your company's GitHub organization"],
    cta: 'Sponsor as a company',
    featured: true,
  },
  {
    icon: '🏛️',
    name: 'Founding sponsors',
    tagline: 'For the first companies to back the project',
    perks: ['Large logo at the top of the site and README', 'A say in the roadmap', 'Permanent founding sponsor credit'],
    cta: 'Become a founding sponsor',
  },
];

const FUNDS = [
  ['Daily verification', 'Checking new bots, company documentation and IP lists every day.'],
  ['Free public API', 'Hosting the API and website so anyone can use them without a key.'],
  ['More languages', 'Packages and integrations for Ruby, Rust, .NET, Java, WordPress and more.'],
  ['Research', 'Finding undocumented bots and confirming who runs them.'],
];

export default async function SponsorsPage() {
  const s = stats(await getData());
  return (
    <>
      <section className="band tight">
        <div className="wrap">
          <div className="page-head">
            <h1>Sponsor AI Bots DB</h1>
            <p className="lead">
              AI Bots DB is free for everyone and always will be. Sponsors keep {s.bots} bots, {s.withIPs} official IP lists
              and the free API accurate and up to date.
            </p>
            <div className="actions">
              <a className="btn primary" href={SPONSORS_URL}>♥ Sponsor on GitHub</a>
              <Link className="btn" href="/contact">Company sponsorship</Link>
            </div>
          </div>

          <div className="tiers tiers-3">
            {TIERS.map((t) => (
              <div key={t.name} className={`tier${t.featured ? ' featured' : ''}`}>
                <span className="tier-icon" aria-hidden="true">{t.icon}</span>
                <h2 style={{ fontSize: 22 }}>{t.name}</h2>
                <p className="muted" style={{ fontWeight: 600 }}>{t.tagline}</p>
                <ul>{t.perks.map((p) => <li key={p}>{p}</li>)}</ul>
                <a className={`btn${t.featured ? ' primary' : ''}`} href={SPONSORS_URL}>♥ {t.cta}</a>
              </div>
            ))}
          </div>
          <p className="muted" style={{ textAlign: 'center', marginTop: 18 }}>
            Sponsorships are handled by <a href={SPONSORS_URL}>GitHub Sponsors</a>: choose any amount, monthly or one-time,
            and pay with a card or your GitHub account. Questions about company sponsorship? <Link href="/contact">Contact us</Link>.
          </p>
        </div>
      </section>

      <section className="band tight alt">
        <div className="wrap grid-2" style={{ alignItems: 'start' }}>
          <div className="stack">
            <h2>Where the money goes</h2>
            <div className="stack" style={{ gap: 12 }}>
              {FUNDS.map(([title, text]) => (
                <div key={title} className="card">
                  <h3>{title}</h3>
                  <p className="muted">{text}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="stack">
            <h2>Who benefits most</h2>
            <p className="muted">
              If your product or your customers depend on knowing which AI bots are real, sponsoring keeps that data
              reliable for you and for everyone else.
            </p>
            <ul className="stack" style={{ paddingLeft: 20, gap: 8 }}>
              <li>Hosting and CDN providers</li>
              <li>Bot protection and security companies</li>
              <li>SEO and analytics tools</li>
              <li>Publishers and media companies</li>
              <li>Agencies that manage many websites</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="band tight">
        <div className="wrap stack" style={{ gap: 18 }}>
          <h2>Our sponsors</h2>
          <div className="card" style={{ textAlign: 'center', padding: 40, justifyItems: 'center' }}>
            <p className="lead" style={{ margin: '0 auto' }}>Be the first sponsor, and your logo goes right here.</p>
            <a className="btn primary" href={SPONSORS_URL}>♥ Become the first sponsor</a>
          </div>
          <p className="muted">
            Can&apos;t sponsor? You can still help: <a href={GITHUB}>star the repository</a>, share the site, or{' '}
            <a href={`${GITHUB}/blob/main/docs/help-wanted.md`}>verify a bot</a>.
          </p>
        </div>
      </section>
    </>
  );
}
