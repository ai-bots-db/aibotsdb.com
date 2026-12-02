import type { Metadata } from 'next';
import Link from 'next/link';
import { GITHUB, LEGAL_UPDATED } from '@/lib/purposes';

export const metadata: Metadata = {
  title: 'Terms of use',
  description: 'Terms for using the AI Bots DB website, data and free API.',
  alternates: { canonical: '/terms' },
};

export default function TermsPage() {
  return (
    <section className="band tight">
      <div className="wrap">
        <div className="page-head">
          <h1>Terms of use</h1>
          <p className="lead">Use it freely, use it fairly, and check what matters for your site.</p>
          <p className="updated">Last updated {LEGAL_UPDATED}</p>
        </div>
        <div className="prose">
          <h2>1. The data</h2>
          <p>
            The bot data is dedicated to the public domain under <a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0 1.0</a>.
            You may copy, change and use it for any purpose, including commercial use, without asking. Attribution is
            appreciated but not required.
          </p>

          <h2>2. The code</h2>
          <p>
            The packages and this website&apos;s source code are available under the <a href={`${GITHUB}/blob/main/LICENSE`}>MIT License</a>.
          </p>

          <h2>3. The free API</h2>
          <ul>
            <li>The API is free and needs no key. Please cache results and avoid unnecessary repeated requests.</li>
            <li>Don&apos;t use it in a way that harms the service or other users, such as excessive automated traffic.</li>
            <li>We may limit or block traffic that puts the service at risk, and we may change or retire endpoints, announcing changes on GitHub where possible.</li>
            <li>For high traffic, use the packages for JavaScript, Python, Go or PHP, which run inside your own application.</li>
          </ul>

          <h2>4. No warranty</h2>
          <p>
            The data and services are provided &ldquo;as is&rdquo;, without warranty of any kind. AI companies change their
            bots often; entries can be incomplete, out of date or wrong. Blocking or allowing a bot is your decision. Please
            test rules before using them in production, and don&apos;t rely on user-agents alone where security matters.
          </p>

          <h2>5. Limitation of liability</h2>
          <p>
            To the extent permitted by law, the AI Bots DB contributors are not liable for any damage or loss arising from
            the use of the website, the API, the data or the packages, including lost traffic or revenue.
          </p>

          <h2>6. Trademarks and affiliation</h2>
          <p>
            AI Bots DB is an independent community project. It is not affiliated with, endorsed by or sponsored by any of
            the companies listed. Company and product names are trademarks of their respective owners and are used only to
            identify their bots.
          </p>

          <h2>7. Corrections</h2>
          <p>
            If you run a bot listed here and something is wrong, please <Link href="/contact">contact us</Link> with your
            official documentation and we will update the entry.
          </p>

          <h2>8. Changes</h2>
          <p>We may update these terms. The date at the top shows the latest version. Continued use means you accept the updated terms.</p>
        </div>
      </div>
    </section>
  );
}
