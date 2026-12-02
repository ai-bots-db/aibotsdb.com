import type { Metadata, Viewport } from 'next';
import { Figtree, JetBrains_Mono } from 'next/font/google';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { THEME_SCRIPT } from '@/lib/theme';
import { getData } from '@/lib/data';
import { SITE } from '@/lib/purposes';
import './globals.css';

const figtree = Figtree({ subsets: ['latin'], weight: ['400', '600', '700', '800'], display: 'swap' });
const mono = JetBrains_Mono({ subsets: ['latin'], weight: ['400'], display: 'swap', variable: '--font-mono' });

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: {
    default: 'AI Bots DB: Open Database of AI Crawlers & Bots',
    template: '%s · AI Bots DB',
  },
  description:
    'Free, open database of AI crawlers and bots like GPTBot, ClaudeBot and PerplexityBot. See who runs each one, how to block it, and catch fake bots.',
  applicationName: 'AI Bots DB',
  openGraph: { type: 'website', siteName: 'AI Bots DB', url: SITE },
  twitter: { card: 'summary_large_image' },
  alternates: { canonical: '/' },
};

export const viewport: Viewport = {
  themeColor: '#111017',
  colorScheme: 'dark light',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const data = await getData();
  return (
    <html lang="en" className={mono.variable} data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className={figtree.className}>
        <Header />
        <main>{children}</main>
        <Footer updatedAt={data.updatedAt} />
      </body>
    </html>
  );
}
