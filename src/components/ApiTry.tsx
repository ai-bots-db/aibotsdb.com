'use client';

import { useEffect, useState } from 'react';
import { CopyButton } from './CopyButton';
import { highlight } from '@/lib/highlight';

const EXAMPLES = [
  { label: 'Fake GPTBot', ua: 'Mozilla/5.0 (compatible; GPTBot/1.4; +https://openai.com/gptbot)', ip: '198.51.100.7' },
  { label: 'Real GPTBot', ua: 'Mozilla/5.0 (compatible; GPTBot/1.4; +https://openai.com/gptbot)', ip: '20.171.207.1' },
  { label: 'ClaudeBot, no IP', ua: 'Mozilla/5.0 (compatible; ClaudeBot/1.0; +claudebot@anthropic.com)', ip: '' },
  { label: 'Normal browser', ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36', ip: '' },
];

export function ApiTry({ site }: { site: string }) {
  const [ua, setUa] = useState(EXAMPLES[0].ua);
  const [ip, setIp] = useState(EXAMPLES[0].ip);
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);

  // Show a real response right away instead of an empty box.
  useEffect(() => {
    send(EXAMPLES[0].ua, EXAMPLES[0].ip);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const params = new URLSearchParams({ ua });
  if (ip.trim()) params.set('ip', ip.trim());
  const path = `/api/check?${params}`;

  async function send(u = ua, i = ip) {
    const p = new URLSearchParams({ ua: u });
    if (i.trim()) p.set('ip', i.trim());
    setLoading(true);
    try {
      const res = await fetch(`/api/check?${p}`);
      const json = await res.json();
      if (json.bot) json.bot = { id: json.bot.id, name: json.bot.name, purpose: json.bot.purpose, operator: json.bot.operator, '…': 'full bot entry' };
      setResponse(JSON.stringify(json, null, 2));
    } catch {
      setResponse('Request failed. Please try again.');
    }
    setLoading(false);
  }

  return (
    <div className="try">
      <div className="stack" style={{ gap: 14 }}>
        <div className="chips">
          {EXAMPLES.map((e) => (
            <button
              key={e.label}
              type="button"
              className="chip"
              aria-pressed={ua === e.ua && ip === e.ip}
              onClick={() => {
                setUa(e.ua);
                setIp(e.ip);
                send(e.ua, e.ip);
              }}
            >
              {e.label}
            </button>
          ))}
        </div>
        <div className="field">
          <label htmlFor="try-ua">ua (user-agent)</label>
          <input id="try-ua" className="input" value={ua} onChange={(e) => setUa(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="try-ip">ip (optional)</label>
          <input id="try-ip" className="input" value={ip} onChange={(e) => setIp(e.target.value)} placeholder="e.g. 20.171.207.1" />
        </div>
        <div className="actions">
          <button type="button" className="btn primary" onClick={() => send()} disabled={loading}>
            {loading ? 'Sending…' : 'Send request'}
          </button>
        </div>
      </div>
      <div className="stack" style={{ gap: 10 }}>
        <div className="code">
          <div className="code-title">
            <span>GET request</span>
            <CopyButton text={`${site}${path}`} label="Copy URL" />
          </div>
          <pre className="wrap-url"><code>{`${site}${path}`}</code></pre>
        </div>
        <div className="code">
          <div className="code-title"><span>Response</span></div>
          <pre style={{ minHeight: 220 }}>
            <code>{response.startsWith('{') ? highlight(response, 'json') : response || 'Loading…'}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
