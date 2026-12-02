import type { Metadata } from 'next';
import { CONTACT_EMAIL, GITHUB, SPONSORS_URL } from '@/lib/purposes';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Report a bot, fix an entry, ask a question, report a security issue, or talk to us about sponsorship.',
  alternates: { canonical: '/contact' },
};

const CHANNELS = [
  { title: 'Report a missing bot', text: 'Seen an AI bot in your logs that is not listed? A log line is enough.', href: `${GITHUB}/issues/new?template=new-bot.yml`, cta: 'Report a bot' },
  { title: 'Fix or update a bot', text: 'A user-agent changed, a company published docs, or something is wrong.', href: `${GITHUB}/issues/new?template=update-bot.yml`, cta: 'Suggest a change' },
  { title: 'Questions and ideas', text: 'Ask how to use the data, share an integration, or suggest a feature.', href: `${GITHUB}/discussions`, cta: 'Open Discussions' },
  { title: 'Security issue', text: 'Found a way to bypass detection or a problem in a package? Please report it privately.', href: `${GITHUB}/security/advisories/new`, cta: 'Report privately' },
  { title: 'Company listed here?', text: 'Run one of these bots? Send us your official documentation or IP list and we will update the entry.', href: `${GITHUB}/issues/new?template=update-bot.yml`, cta: 'Update your bot' },
  { title: 'Sponsorship', text: 'Support the project or ask about company sponsorship and logo placement.', href: SPONSORS_URL, cta: 'Sponsor' },
];

export default function ContactPage() {
  return (
    <section className="band tight">
      <div className="wrap">
        <div className="page-head">
          <h1>Contact</h1>
          <p className="lead">
            AI Bots DB is run in the open on GitHub, so most questions get the fastest answer there. Pick what fits best.
          </p>
          {CONTACT_EMAIL && (
            <p>
              Email: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
            </p>
          )}
        </div>
        <div className="contact-grid">
          {CHANNELS.map((c) => (
            <div key={c.title} className="card">
              <h2 style={{ fontSize: 20 }}>{c.title}</h2>
              <p className="muted">{c.text}</p>
              <a className="btn small" href={c.href} style={{ justifySelf: 'start', marginTop: 4 }}>{c.cta} →</a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
