'use client';

import { useEffect, useState } from 'react';
import { CopyButton } from './CopyButton';
import { highlight, type Lang as CodeLang } from '@/lib/highlight';

export type ApiParam = { name: string; required: boolean; text: string };
export type ApiEndpoint = {
  id: string;
  title: string;
  path: string;
  open: string;
  returns: string;
  params: ApiParam[];
  fields?: [string, string][];
  curl: string;
  js: string;
  py: string;
};

const LANGS = [
  { id: 'curl', label: 'curl', hl: 'sh' },
  { id: 'js', label: 'JavaScript', hl: 'js' },
  { id: 'py', label: 'Python', hl: 'py' },
] as const satisfies readonly { id: string; label: string; hl: CodeLang }[];
type Lang = (typeof LANGS)[number]['id'];

/** Endpoint list on the left, details of the selected endpoint on the right; code in language tabs. */
export function ApiExplorer({ endpoints }: { endpoints: ApiEndpoint[] }) {
  const [active, setActive] = useState(endpoints[0].id);
  const [lang, setLang] = useState<Lang>('curl');

  // Open the endpoint named in the URL hash (e.g. /api#generate), and keep the hash in sync.
  useEffect(() => {
    const fromHash = () => {
      const id = window.location.hash.slice(1);
      if (endpoints.some((e) => e.id === id)) setActive(id);
    };
    fromHash();
    window.addEventListener('hashchange', fromHash);
    return () => window.removeEventListener('hashchange', fromHash);
  }, [endpoints]);

  const e = endpoints.find((x) => x.id === active) ?? endpoints[0];
  const code = e[lang];

  return (
    <div className="explorer">
      <nav className="explorer-nav" aria-label="Endpoints">
        {endpoints.map((x) => (
          <button
            key={x.id}
            type="button"
            className="explorer-item"
            aria-current={x.id === e.id ? 'true' : undefined}
            onClick={() => {
              setActive(x.id);
              history.replaceState(null, '', `#${x.id}`);
            }}
          >
            <b>{x.title}</b>
            <code>{x.path}</code>
          </button>
        ))}
      </nav>

      <div className="explorer-body" id={e.id}>
        <div className="explorer-head">
          <div className="stack" style={{ gap: 6 }}>
            <h3 style={{ fontSize: 22 }}>{e.title}</h3>
            <code className="pill" style={{ fontSize: 14, justifySelf: 'start' }}>GET {e.path}</code>
          </div>
          <a className="btn small" href={e.open} target="_blank" rel="noopener">Open ↗</a>
        </div>
        <p className="muted">{e.returns}</p>

        {e.params.length > 0 && (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Parameter</th><th>Meaning</th></tr>
              </thead>
              <tbody>
                {e.params.map((p) => (
                  <tr key={p.name}>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <code>{p.name}</code>
                      {!p.required && <span className="muted" style={{ fontSize: 13 }}> optional</span>}
                    </td>
                    <td>{p.text}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {e.fields && (
          <details className="fields">
            <summary>Response fields</summary>
            <div className="table-wrap">
              <table>
                <tbody>
                  {e.fields.map(([k, v]) => (
                    <tr key={k}><td style={{ whiteSpace: 'nowrap' }}><code>{k}</code></td><td>{v}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        )}

        <div className="code">
          <div className="code-title tabs-title">
            <div className="tabs" role="tablist" aria-label="Language">
              {LANGS.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  role="tab"
                  aria-selected={lang === l.id}
                  className="tab"
                  onClick={() => setLang(l.id)}
                >
                  {l.label}
                </button>
              ))}
            </div>
            <CopyButton text={code} />
          </div>
          <pre>
            <code>{highlight(code, LANGS.find((l) => l.id === lang)!.hl)}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
