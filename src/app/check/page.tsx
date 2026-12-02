import type { Metadata } from 'next';
import { getData } from '@/lib/data';
import { Checker } from '@/components/Checker';

export const revalidate = 21600;

export const metadata: Metadata = {
  title: 'AI bot checker: is this GPTBot real?',
  description:
    'Paste a user-agent and IP address to see which AI bot it is, who runs it, and whether it is real or a fake using the official IP ranges.',
  alternates: { canonical: '/check' },
};

export default async function CheckPage() {
  const data = await getData();
  const examples: { label: string; ua: string; ip: string }[] = [];
  const add = (label: string, id: string, real: boolean) => {
    const bot = data.bots.find((b) => b.id === id);
    const ua = bot?.userAgent?.examples[0];
    const ipv4 = data.ipRanges[id]?.prefixes.find((p) => !p.includes(':'))?.split('/')[0];
    if (bot && ua) examples.push({ label, ua, ip: real ? ipv4 ?? '' : '198.51.100.7' });
  };
  add('Real GPTBot', 'gptbot', true);
  add('Fake GPTBot', 'gptbot', false);
  add('ClaudeBot', 'claudebot', true);
  add('PerplexityBot', 'perplexitybot', true);
  examples.push({ label: 'Regular browser', ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36', ip: '' });

  return (
    <section className="band tight">
      <div className="wrap">
        <div className="page-head">
          <h1>Is this AI bot real?</h1>
          <p className="lead">
            Anyone can send a GPTBot or ClaudeBot user-agent. Paste a request from your logs to see which bot it claims to
            be, and whether its IP matches the official ranges.
          </p>
        </div>
        <Checker examples={examples} />
      </div>
    </section>
  );
}
