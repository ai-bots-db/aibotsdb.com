'use client';

import Link from 'next/link';
import { useState } from 'react';
import { PURPOSE_INFO } from '@/lib/purposes';
import type { CheckResult } from '@/lib/detect';

type Example = { label: string; ua: string; ip: string };

export function Checker({ examples }: { examples: Example[] }) {
  const [ua, setUa] = useState(examples[0]?.ua ?? '');
  const [ip, setIp] = useState(examples[0]?.ip ?? '');
  const [result, setResult] = useState<CheckResult | null>(null);
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle');

  async function run(userAgent = ua, address = ip) {
    setStatus('loading');
    try {
      const params = new URLSearchParams({ ua: userAgent });
      if (address.trim()) params.set('ip', address.trim());
      const res = await fetch(`/api/check?${params}`);
      if (!res.ok) throw new Error(String(res.status));
      setResult(await res.json());
      setStatus('idle');
    } catch {
      setStatus('error');
    }
  }

  const verdict = !result
    ? null
    : !result.isAIBot
      ? { tone: '', title: 'Not a known AI bot', text: 'This user-agent does not match any bot in the database.' }
      : result.spoofed
        ? { tone: 'bad', title: `Fake ${result.bot!.name}`, text: `The user-agent says ${result.bot!.name}, but the IP is not in ${result.bot!.operator.name}'s official ranges. Block it.` }
        : result.verified
          ? { tone: 'ok', title: `Real ${result.bot!.name}`, text: `The IP is inside ${result.bot!.operator.name}'s official ranges.` }
          : { tone: '', title: result.bot!.name, text: result.input.ip ? `${result.bot!.operator.name} publishes no IP ranges for this bot, so the IP can't be verified.` : 'Add an IP address to check if it is real.' };

  return (
    <div className="grid-2" style={{ alignItems: 'start' }}>
      <form
        className="stack"
        onSubmit={(e) => {
          e.preventDefault();
          run();
        }}
      >
        <div className="field">
          <label htmlFor="check-ua">User-agent</label>
          <textarea id="check-ua" rows={4} value={ua} onChange={(e) => setUa(e.target.value)} placeholder="Paste a User-Agent header" />
        </div>
        <div className="field">
          <label htmlFor="check-ip">IP address (optional)</label>
          <input id="check-ip" className="input" value={ip} onChange={(e) => setIp(e.target.value)} placeholder="e.g. 20.171.207.1 or 2600:1f28::1" />
        </div>
        <div className="actions">
          <button type="submit" className="btn primary" disabled={status === 'loading'}>
            {status === 'loading' ? 'Checking…' : 'Check'}
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setUa(navigator.userAgent);
              setIp('');
              run(navigator.userAgent, '');
            }}
          >
            Check my browser
          </button>
        </div>
        <div className="stack" style={{ gap: 8 }}>
          <span className="muted" style={{ fontSize: 14 }}>Try an example:</span>
          <div className="chips">
            {examples.map((ex) => (
              <button
                key={ex.label}
                type="button"
                className="chip"
                onClick={() => {
                  setUa(ex.ua);
                  setIp(ex.ip);
                  run(ex.ua, ex.ip);
                }}
              >
                {ex.label}
              </button>
            ))}
          </div>
        </div>
      </form>

      <div className="stack" aria-live="polite">
        {status === 'error' && <p className="result bad">Something went wrong. Please try again.</p>}
        {!verdict && status !== 'error' && (
          <div className="result">
            <b>Paste a user-agent and an IP from your logs</b>
            <span className="muted">We&apos;ll tell you which AI bot it is, who runs it, and whether it is real or faked.</span>
          </div>
        )}
        {verdict && (
          <div className={`result ${verdict.tone}`}>
            <span className="pill">{result!.spoofed ? 'Spoofed' : result!.verified ? 'Verified' : result!.isAIBot ? 'AI bot' : 'No match'}</span>
            <h2 style={{ fontSize: 26 }}>{verdict.title}</h2>
            <p>{verdict.text}</p>
            {result!.bot && (
              <>
                <p className="muted">
                  {result!.bot.operator.name} · {PURPOSE_INFO[result!.bot.purpose].label}: {PURPOSE_INFO[result!.bot.purpose].meaning}
                </p>
                <Link href={`/bots/${result!.bot.id}`}>All about {result!.bot.name} and how to block it →</Link>
              </>
            )}
          </div>
        )}
        <p className="muted" style={{ fontSize: 14 }}>
          Automate this with the free <Link href="/api">API</Link> or the packages for JavaScript, Python, Go and PHP.
        </p>
      </div>
    </div>
  );
}
