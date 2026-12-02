import Link from 'next/link';
import { Logo } from '@/components/Logo';

export default function NotFound() {
  return (
    <section className="band">
      <div className="wrap stack" style={{ justifyItems: 'center', textAlign: 'center', gap: 18 }}>
        <Logo size={64} />
        <h1>This page crawled away</h1>
        <p className="lead">We couldn&apos;t find that page. Maybe the bot you are looking for is in the full list.</p>
        <div className="actions" style={{ justifyContent: 'center' }}>
          <Link className="btn primary" href="/bots">Browse all bots</Link>
          <Link className="btn" href="/">Home</Link>
        </div>
      </div>
    </section>
  );
}
