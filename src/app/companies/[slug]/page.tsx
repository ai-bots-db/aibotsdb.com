import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { GENERATORS } from 'ai-bots-db';
import { getData, companiesOf } from '@/lib/data';
import { toRows } from '@/lib/rows';
import { BotTable } from '@/components/BotTable';
import { Code } from '@/components/Code';

export const revalidate = 21600;
export const dynamicParams = false;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return companiesOf((await getData()).bots).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const company = companiesOf((await getData()).bots).find((c) => c.slug === slug);
  if (!company) return {};
  const names = company.bots.slice(0, 4).map((b) => b.name).join(', ');
  return {
    title: company.name === 'Unknown' ? 'AI bots with an unknown operator' : `${company.name} AI bots and crawlers`,
    description: `All ${company.bots.length} AI bots run by ${company.name} (${names}), what each one does, and how to block them.`,
    alternates: { canonical: `/companies/${company.slug}` },
  };
}

export default async function CompanyPage({ params }: Props) {
  const { slug } = await params;
  const data = await getData();
  const company = companiesOf(data.bots).find((c) => c.slug === slug);
  if (!company) notFound();
  const robots = GENERATORS.robots(company.bots, ['all']).split('\n').filter((l) => !l.startsWith('# ')).join('\n').trim() + '\n';

  return (
    <section className="band tight">
      <div className="wrap stack" style={{ gap: 28 }}>
        <nav className="muted breadcrumb-center" style={{ fontSize: 14 }} aria-label="Breadcrumb">
          <Link href="/companies">Companies</Link> / {company.name}
        </nav>
        <div className="page-head" style={{ marginBottom: 0 }}>
          <h1>{company.name === 'Unknown' ? 'Bots with an unknown operator' : `${company.name} AI bots`}</h1>
          <p className="lead">
            {company.name === 'Unknown'
              ? 'Nobody has publicly documented who runs these bots yet. Know who does? Help us find out.'
              : `${company.name} runs ${company.bots.length} AI ${company.bots.length === 1 ? 'bot' : 'bots'}. Here is what each one does and how to block them.`}
            {company.url && (
              <>
                {' '}
                <a href={company.url} rel="nofollow noopener">{company.url.replace(/^https:\/\/(www\.)?/, '')}</a>
              </>
            )}
          </p>
        </div>
        <BotTable rows={toRows(company.bots, data)} showOperator={false} />
        {robots.includes('User-agent') && (
          <div className="stack">
            <h2 style={{ fontSize: 24 }}>Block every {company.name === 'Unknown' ? 'bot on this page' : `${company.name} bot`}</h2>
            <Code title="robots.txt" code={robots} />
          </div>
        )}
      </div>
    </section>
  );
}
