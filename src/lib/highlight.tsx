import type { ReactNode } from 'react';

/** Languages the highlighter understands. */
export type Lang =
  | 'js' | 'ts' | 'py' | 'go' | 'php' | 'sh' | 'json'
  | 'robots' | 'nginx' | 'apache' | 'caddy' | 'cloudflare' | 'haproxy' | 'lighttpd' | 'xml' | 'vcl'
  | 'text';

const KEYWORDS: Partial<Record<Lang, string[]>> = {
  js: ['import', 'from', 'export', 'const', 'let', 'var', 'function', 'return', 'if', 'else', 'await', 'async', 'new', 'true', 'false', 'null', 'undefined', 'typeof'],
  ts: ['import', 'from', 'export', 'const', 'let', 'function', 'return', 'if', 'else', 'await', 'async', 'new', 'true', 'false', 'null', 'type', 'interface'],
  py: ['from', 'import', 'def', 'return', 'if', 'elif', 'else', 'and', 'or', 'not', 'in', 'is', 'None', 'True', 'False', 'class', 'with', 'as', 'print'],
  go: ['package', 'import', 'func', 'return', 'if', 'else', 'var', 'const', 'type', 'struct', 'nil', 'true', 'false', 'range', 'for'],
  php: ['use', 'namespace', 'function', 'return', 'if', 'else', 'exit', 'null', 'true', 'false', 'new', 'class', 'public', 'static'],
  sh: ['curl', 'jq', 'npm', 'npx', 'pip', 'go', 'composer', 'install', 'get', 'require'],
  json: ['true', 'false', 'null'],
  nginx: ['map', 'default', 'if', 'return', 'server', 'http', 'location'],
  apache: ['RewriteEngine', 'RewriteCond', 'RewriteRule', 'IfModule', 'On'],
  caddy: ['header_regexp', 'respond'],
  cloudflare: ['or', 'and', 'contains', 'lower', 'matches'],
  haproxy: ['acl', 'hdr_sub', 'http-request', 'deny', 'deny_status', 'if'],
  lighttpd: ['url.access-deny'],
  vcl: ['sub', 'if', 'return', 'synth', 'req.http'],
};

const COMMENTS: Partial<Record<Lang, string>> = {
  js: String.raw`\/\/[^\n]*|\/\*[\s\S]*?\*\/`,
  ts: String.raw`\/\/[^\n]*|\/\*[\s\S]*?\*\/`,
  go: String.raw`\/\/[^\n]*|\/\*[\s\S]*?\*\/`,
  php: String.raw`\/\/[^\n]*|#[^\n]*|\/\*[\s\S]*?\*\/`,
  vcl: String.raw`#[^\n]*|\/\/[^\n]*`,
  xml: String.raw`<!--[\s\S]*?-->`,
  json: String.raw`(?!)`,
  text: String.raw`(?!)`,
};

const STRING = String.raw`"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\x60(?:\\.|[^\x60\\])*\x60`;

function patternFor(lang: Lang): RegExp {
  const comment = COMMENTS[lang] ?? String.raw`#[^\n]*`;
  const words = KEYWORDS[lang] ?? [];
  const keyword = words.length ? String.raw`(?<![\w$.-])(?:${words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?![\w-])` : String.raw`(?!)`;
  const parts = [
    `(?<comment>${comment})`,
    lang === 'robots' ? String.raw`(?<directive>^[A-Za-z-]+(?=:))` : '',
    lang === 'xml' ? String.raw`(?<tag><\/?[\w:.-]+|\/?>|<\?xml|\?>)` : '',
    lang === 'xml' ? String.raw`(?<attr>\b[\w:-]+(?==))` : '',
    lang === 'json' ? String.raw`(?<prop>"(?:\\.|[^"\\\n])*"(?=\s*:))` : '',
    lang === 'text' ? '' : `(?<string>${STRING})`,
    lang === 'php' || lang === 'nginx' ? String.raw`(?<variable>\$[A-Za-z_]\w*)` : '',
    lang === 'text' ? '' : `(?<keyword>${keyword})`,
    lang === 'text' ? '' : String.raw`(?<number>\b\d+(?:\.\d+)?\b)`,
    ['js', 'ts', 'py', 'go', 'php'].includes(lang) ? String.raw`(?<fn>\b[A-Za-z_]\w*(?=\())` : '',
  ].filter(Boolean);
  return new RegExp(parts.join('|'), 'gm');
}

const cache = new Map<Lang, RegExp>();

/** Turn code into highlighted React nodes. Unknown text stays plain. */
export function highlight(code: string, lang: Lang = 'text'): ReactNode[] {
  if (lang === 'text') return [code];
  let re = cache.get(lang);
  if (!re) {
    re = patternFor(lang);
    cache.set(lang, re);
  }
  const out: ReactNode[] = [];
  let last = 0;
  let key = 0;
  for (const m of code.matchAll(re)) {
    if (m[0] === '') continue;
    const kind = Object.entries(m.groups ?? {}).find(([, v]) => v !== undefined)?.[0];
    if (!kind) continue;
    if (m.index! > last) out.push(code.slice(last, m.index));
    out.push(<span key={key++} className={`tok-${kind}`}>{m[0]}</span>);
    last = m.index! + m[0].length;
  }
  if (last < code.length) out.push(code.slice(last));
  return out;
}

/** Best guess when a code box doesn't say which language it holds. */
export function guessLang(code: string, title = ''): Lang {
  const t = title.toLowerCase();
  if (t.includes('robots')) return 'robots';
  if (t.includes('nginx')) return 'nginx';
  if (t.includes('apache') || t.includes('htaccess')) return 'apache';
  if (t.includes('cloudflare')) return 'cloudflare';
  if (t.includes('caddy')) return 'caddy';
  if (t.includes('haproxy')) return 'haproxy';
  if (t.includes('lighttpd')) return 'lighttpd';
  if (t.includes('iis') || t.includes('web.config')) return 'xml';
  if (t.includes('varnish') || t.includes('vcl')) return 'vcl';
  if (t.includes('python')) return 'py';
  if (t.includes('javascript') || t.includes('typescript')) return 'js';
  if (t === 'go') return 'go';
  if (t === 'php') return 'php';
  if (t.includes('curl') || t.includes('shell')) return 'sh';
  const c = code.trimStart();
  if (/^User-agent:/im.test(c) && /Disallow|User-agent:/.test(c)) return 'robots';
  if (c.startsWith('{') || c.startsWith('[')) return 'json';
  if (c.startsWith('<?xml') || c.startsWith('<')) return 'xml';
  if (/^(curl|npm|npx|pip|go get|composer)\b/m.test(c)) return 'sh';
  if (/^map \$http_user_agent/m.test(c)) return 'nginx';
  if (/^(import|const|export) /m.test(c)) return 'js';
  if (/^from \w+ import/m.test(c)) return 'py';
  return 'text';
}
