import Link from 'next/link';
import { Logo } from './Logo';
import { GITHUB } from '@/lib/purposes';

export function Footer({ updatedAt }: { updatedAt: string }) {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="about stack" style={{ gap: 12 }}>
          <Link href="/" className="brand">
            <Logo size={28} />
            <span>
              AI Bots <b>DB</b>
            </span>
          </Link>
          <p className="muted">Every AI bot on the web, in one open list. Free and community-built.</p>
          <p className="muted" style={{ fontSize: 14 }}>Data updated {updatedAt}</p>
        </div>
        <div>
          <h4>Use it</h4>
          <ul>
            <li><Link href="/bots">All bots</Link></li>
            <li><Link href="/companies">Companies</Link></li>
            <li><Link href="/generator">robots.txt generator</Link></li>
            <li><Link href="/check">Bot checker</Link></li>
            <li><Link href="/api">Free API</Link></li>
          </ul>
        </div>
        <div>
          <h4>Developers</h4>
          <ul>
            <li><a href="https://www.npmjs.com/package/ai-bots-db">npm</a></li>
            <li><a href="https://pypi.org/project/ai-bots-db/">PyPI</a></li>
            <li><a href={`${GITHUB}/tree/main/packages/go`}>Go</a></li>
            <li><a href="https://packagist.org/packages/ai-bots-db/ai-bots-db">PHP</a></li>
            <li><Link href="/downloads">Downloads</Link></li>
            <li><a href="/llms.txt">llms.txt</a></li>
          </ul>
        </div>
        <div>
          <h4>Community</h4>
          <ul>
            <li><a href={GITHUB}>GitHub</a></li>
            <li><a href={`${GITHUB}/issues/new?template=new-bot.yml`}>Report a bot</a></li>
            <li><a href={`${GITHUB}/blob/main/docs/help-wanted.md`}>Help wanted</a></li>
          </ul>
        </div>
        <div>
          <h4>Project</h4>
          <ul>
            <li><Link href="/about">About</Link></li>
            <li><Link href="/sponsors">Sponsors</Link></li>
            <li><Link href="/contact">Contact</Link></li>
            <li><Link href="/privacy">Privacy</Link></li>
            <li><Link href="/terms">Terms</Link></li>
          </ul>
        </div>
        <p className="fineprint">
          Data: CC0 · Code: MIT · AI Bots DB is a community project and is not affiliated with any of the companies listed.
          Trademarks belong to their owners.
        </p>
      </div>
    </footer>
  );
}
