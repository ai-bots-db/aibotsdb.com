import type { Metadata } from 'next';
import Link from 'next/link';
import { getData, companiesOf } from '@/lib/data';
import { Purpose } from '@/components/Purpose';

export const revalidate = 21600;

export const metadata: Metadata = {
  title: 'Companies running AI bots',
  description: 'Every company that runs AI crawlers, fetchers or agents: OpenAI, Anthropic, Google, Meta, Perplexity, Apple, ByteDance and more.',
  alternates: { canonical: '/companies' },
};

export default async function CompaniesPage() {
  const data = await getData();
  const companies = companiesOf(data.bots);
  return (
    <section className="band tight">
      <div className="wrap">
        <div className="page-head">
          <h1>{companies.length} companies running AI bots</h1>
          <p className="lead">Who sends AI bots to your website, and how many each company runs.</p>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Company</th>
                <th>Bots</th>
                <th className="hide-sm">Purposes</th>
              </tr>
            </thead>
            <tbody>
              {companies.map((c) => (
                <tr key={c.slug}>
                  <td className="name"><Link href={`/companies/${c.slug}`}>{c.name}</Link></td>
                  <td>{c.bots.length}</td>
                  <td className="hide-sm">
                    <span className="chips" style={{ gap: '4px 14px' }}>
                      {[...new Set(c.bots.map((b) => b.purpose))].map((p) => <Purpose key={p} value={p} />)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
