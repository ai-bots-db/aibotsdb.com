import type { Metadata } from 'next';
import Link from 'next/link';
import { GITHUB, LEGAL_UPDATED } from '@/lib/purposes';

export const metadata: Metadata = {
  title: 'Privacy policy',
  description: 'AI Bots DB collects as little as possible: no accounts, no tracking cookies, no ads.',
  alternates: { canonical: '/privacy' },
};

export default function PrivacyPage() {
  return (
    <section className="band tight">
      <div className="wrap">
        <div className="page-head">
          <h1>Privacy policy</h1>
          <p className="lead">Short version: no accounts, no tracking cookies, no ads, and we don&apos;t sell anything.</p>
          <p className="updated">Last updated {LEGAL_UPDATED}</p>
        </div>
        <div className="prose">
          <h2>What we collect</h2>
          <ul>
            <li><b>No accounts.</b> You can use the website and the API without signing up.</li>
            <li><b>No tracking cookies and no advertising.</b> We don&apos;t use cookies to track you across sites.</li>
            <li>
              <b>Server logs.</b> Like any website, our hosting provider automatically records basic request information
              (such as IP address, user-agent, page and time) to run the service, keep it secure and prevent abuse. These
              logs are kept only as long as needed for those purposes.
            </li>
          </ul>

          <h2>Download counts</h2>
          <p>
            When you download a file from the <Link href="/downloads">downloads page</Link>, we add one to that file&apos;s
            counter (a total and a per-day number). Nothing else is stored with it: no IP address, user-agent or anything that
            identifies you. The totals are public.
          </p>

          <h2>The bot checker and API</h2>
          <p>
            When you use the <Link href="/check">bot checker</Link> or <Link href="/api">API</Link>, the user-agent and IP
            address you submit are used only to produce the answer. We don&apos;t store them in a database or use them for
            anything else, apart from the routine server logs described above.
          </p>

          <h2>Stored in your browser</h2>
          <p>
            If you switch between the dark and light theme, your choice is saved in your browser&apos;s local storage. It
            never leaves your device. You can clear it at any time in your browser settings.
          </p>

          <h2>Fonts and third parties</h2>
          <p>
            Fonts are served from our own domain, so loading a page does not contact Google or other font services. Links
            to GitHub, npm, PyPI, Packagist and company websites take you to those sites, which have their own privacy
            policies.
          </p>

          <h2>The bot data</h2>
          <p>
            The database describes automated bots run by companies. It does not contain personal data about visitors or
            website owners. Contributors who choose to be credited are listed by their public GitHub username.
          </p>

          <h2>Changes and questions</h2>
          <p>
            If this policy changes, we will update this page and its date. Questions? See the <Link href="/contact">contact page</Link>{' '}
            or the project on <a href={GITHUB}>GitHub</a>.
          </p>
        </div>
      </div>
    </section>
  );
}
