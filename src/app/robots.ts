import type { MetadataRoute } from 'next';
import { SITE } from '@/lib/purposes';

/** This site is meant to be found: search engines and AI search are welcome. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/api/check', '/api/generate'] }],
    sitemap: `${SITE}/sitemap.xml`,
    host: SITE,
  };
}
