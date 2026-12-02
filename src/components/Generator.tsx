'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { Purpose as PurposeType } from 'ai-bots-db';
import { PURPOSE_INFO, PURPOSE_ORDER } from '@/lib/purposes';
import { CopyButton } from './CopyButton';
import { highlight, type Lang } from '@/lib/highlight';

const FORMAT_LANG: Record<string, Lang> = { robots: 'robots', nginx: 'nginx', apache: 'apache', caddy: 'caddy', cloudflare: 'cloudflare', haproxy: 'haproxy', lighttpd: 'lighttpd', iis: 'xml', varnish: 'vcl' };

export const FORMATS = [
  { id: 'robots', label: 'robots.txt', file: 'robots.txt', note: 'Polite bots read it. Paste into the robots.txt at your site root.' },
  { id: 'nginx', label: 'nginx', file: 'ai-bots.conf', note: 'Map block for the http {} section. Then add: if ($ai_bot) { return 403; }' },
  { id: 'apache', label: 'Apache / .htaccess', file: '.htaccess', note: 'Works on Apache and LiteSpeed (most shared hosting).' },
  { id: 'caddy', label: 'Caddy', file: 'Caddyfile', note: 'Paste inside your site block.' },
  { id: 'cloudflare', label: 'Cloudflare WAF', file: 'cloudflare-rule.txt', note: 'Security > WAF > Custom rules > Edit expression. Action: Block.' },
  { id: 'haproxy', label: 'HAProxy', file: 'haproxy.cfg', note: 'Paste inside your frontend section.' },
  { id: 'lighttpd', label: 'lighttpd', file: 'lighttpd.conf', note: 'Requires mod_access.' },
  { id: 'iis', label: 'IIS (web.config)', file: 'web.config', note: 'Requires the IIS URL Rewrite module.' },
  { id: 'varnish', label: 'Varnish / Fastly', file: 'ai-bots.vcl', note: 'Merge into your vcl_recv.' },
] as const;

type Props = { counts: Partial<Record<PurposeType, number>>; initial: string };

export function Generator({ counts, initial }: Props) {
  const [format, setFormat] = useState<(typeof FORMATS)[number]['id']>('robots');
  const [purposes, setPurposes] = useState<Set<PurposeType>>(new Set(['training', 'data-provider']));
  const [output, setOutput] = useState(initial);
  const [status, setStatus] = useState<'ready' | 'loading' | 'error'>('ready');
  const first = useRef(true);

  const block = useMemo(() => {
    const list = PURPOSE_ORDER.filter((p) => purposes.has(p));
    return list.length === PURPOSE_ORDER.filter((p) => counts[p]).length ? 'all' : list.join(',');
  }, [purposes, counts]);
  const blocked = PURPOSE_ORDER.reduce((n, p) => n + (purposes.has(p) ? counts[p] ?? 0 : 0), 0);
  const fmt = FORMATS.find((f) => f.id === format)!;

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (!block) {
      setOutput('# Choose at least one kind of bot to block.\n');
      return;
    }
    const ctrl = new AbortController();
    setStatus('loading');
    fetch(`/api/generate?format=${format}&block=${block}`, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))))
      .then((text) => {
        setOutput(text);
        setStatus('ready');
      })
      .catch((e) => {
        if (e.name !== 'AbortError') setStatus('error');
      });
    return () => ctrl.abort();
  }, [format, block]);

  const toggle = (p: PurposeType) =>
    setPurposes((prev) => {
      const next = new Set(prev);
      if (next.has(p)) next.delete(p);
      else next.add(p);
      return next;
    });

  const download = () => {
    const url = URL.createObjectURL(new Blob([output], { type: 'text/plain' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = fmt.file;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grid-2" style={{ alignItems: 'start', gridTemplateColumns: 'minmax(0, 0.8fr) minmax(0, 1.2fr)' }}>
      <div className="stack" style={{ gap: 24 }}>
        <div className="field">
          <label>1. What do you want to block?</label>
          <div className="stack" style={{ gap: 8 }}>
            {PURPOSE_ORDER.filter((p) => counts[p]).map((p) => (
              <button key={p} type="button" className="chip" aria-pressed={purposes.has(p)} onClick={() => toggle(p)} style={{ justifyContent: 'space-between', borderRadius: 12, padding: '10px 14px' }}>
                <span style={{ display: 'grid', textAlign: 'left', gap: 2 }}>
                  <span className={`purpose p-${p}`}>{PURPOSE_INFO[p].label}</span>
                  <span className="muted" style={{ fontWeight: 400, fontSize: 13 }}>{PURPOSE_INFO[p].meaning}</span>
                </span>
                <span className="muted">{counts[p]}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="field">
          <label htmlFor="gen-format">2. Where will you use it?</label>
          <select id="gen-format" value={format} onChange={(e) => setFormat(e.target.value as typeof format)}>
            {FORMATS.map((f) => (
              <option key={f.id} value={f.id}>{f.label}</option>
            ))}
          </select>
          <span className="muted" style={{ fontSize: 14 }}>{fmt.note}</span>
        </div>
      </div>

      <div className="stack">
        <div className="actions" style={{ alignItems: 'center', justifyContent: 'space-between' }}>
          <b>
            3. Copy it · blocks {blocked} {blocked === 1 ? 'bot' : 'bots'}
            {status === 'loading' && <span className="muted"> · updating…</span>}
            {status === 'error' && <span style={{ color: 'var(--bad)' }}> · could not update, try again</span>}
          </b>
          <span className="actions">
            <CopyButton text={output} />
            <button type="button" className="btn small" onClick={download}>Download {fmt.file}</button>
          </span>
        </div>
        <div className="code">
          <pre style={{ maxHeight: 560 }}>
            <code>{highlight(output, FORMAT_LANG[format])}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
