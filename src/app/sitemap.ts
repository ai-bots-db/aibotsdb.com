import type { MetadataRoute } from 'next';
import { getData, companiesOf } from '@/lib/data';
import { SITE } from '@/lib/purposes';

export const revalidate = 21600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const data = await getData();
  const updated = new Date(data.updatedAt || Date.now());
  const pages = ['', '/bots', '/companies', '/generator', '/check', '/api', '/downloads', '/about', '/sponsors', '/contact', '/privacy', '/terms'].map((p) => ({
    url: `${SITE}${p}`,
    lastModified: updated,
    changeFrequency: 'daily' as const,
    priority: p === '' ? 1 : 0.8,
  }));
  const bots = data.bots.map((b) => ({
    url: `${SITE}/bots/${b.id}`,
    lastModified: new Date(b.lastVerifiedAt),
    changeFrequency: 'weekly' as const,
    priority: b.docsUrl ? 0.7 : 0.5,
  }));
  const companies = companiesOf(data.bots).map((c) => ({
    url: `${SITE}/companies/${c.slug}`,
    lastModified: updated,
    changeFrequency: 'weekly' as const,
    priority: 0.6,
  }));
  return [...pages, ...bots, ...companies];
}
