'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Logo } from './Logo';
import { ThemeToggle } from './ThemeToggle';
import { GITHUB } from '@/lib/purposes';

const NAV = [
  { href: '/bots', label: 'All Bots' },
  { href: '/companies', label: 'Companies' },
  { href: '/generator', label: 'Generator' },
  { href: '/check', label: 'Checker' },
  { href: '/api', label: 'API' },
  { href: '/downloads', label: 'Downloads' },
  { href: '/about', label: 'About' },
];

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="site-header">
      <div className="wrap header-row">
        <Link href="/" className="brand" aria-label="AI Bots DB home">
          <Logo size={30} />
          <span>
            AI Bots <b>DB</b>
          </span>
        </Link>

        <nav className="nav-main" aria-label="Main">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} aria-current={isActive(n.href) ? 'page' : undefined}>
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="header-actions">
          <a href={GITHUB} className="btn small hide-mobile" aria-label="Star AI Bots DB on GitHub">
            ★ GitHub
          </a>
          <Link href="/sponsors" className="btn small sponsor hide-mobile">
            ♥ Sponsor
          </Link>
          <ThemeToggle />
          <button
            type="button"
            className="menu-button"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? '✕' : '☰'}
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-menu" className="mobile-menu" aria-label="Mobile">
          <div className="wrap">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} aria-current={isActive(n.href) ? 'page' : undefined}>
                {n.label}
              </Link>
            ))}
            <div className="mobile-menu-actions">
              <a href={GITHUB} className="btn">★ Star on GitHub</a>
              <Link href="/sponsors" className="btn primary">♥ Sponsor</Link>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
