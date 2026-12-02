import { GENERATORS, type Bot } from 'ai-bots-db';
import type { Data } from './data';
import { buildLlmsFull } from './llms';

/** Every file offered on /downloads, served at /download/<name>. */
export type DownloadFile = {
  name: string;
  title: string;
  description: string;
  group: 'robots' | 'data' | 'config';
  type: string;
  build: (data: Data) => string;
};

const csvCell = (v: unknown) => {
  const s = v === null || v === undefined ? '' : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const csv = (rows: unknown[][]) => rows.map((r) => r.map(csvCell).join(',')).join('\n') + '\n';

function botsCsv(bots: Bot[]) {
  return csv([
    ['id', 'name', 'operator', 'purpose', 'user_agent_pattern', 'robots_txt_token', 'respects_robots_txt', 'ip_ranges_url', 'docs_url', 'status'],
    ...bots.map((b) => [
      b.id, b.name, b.operator.name, b.purpose, b.userAgent?.pattern, b.robotsTxt?.token,
      b.robotsTxt?.respects, b.verification.ipRangesUrl, b.docsUrl, b.status,
    ]),
  ]);
}

function ipCsv(data: Data) {
  const rows: unknown[][] = [['cidr', 'bot_id', 'operator']];
  for (const [id, set] of Object.entries(data.ipRanges)) {
    const op = data.bots.find((b) => b.id === id)?.operator.name ?? '';
    for (const p of set.prefixes) rows.push([p, id, op]);
  }
  return csv(rows);
}

/** Display name, file extension and short note for each server format. */
export const CONFIG_FORMATS: { id: keyof typeof GENERATORS; label: string; ext: string; note: string }[] = [
  { id: 'nginx', label: 'nginx', ext: 'conf', note: 'map block for the http section' },
  { id: 'apache', label: 'Apache / LiteSpeed', ext: 'htaccess', note: '.htaccess or vhost rules' },
  { id: 'caddy', label: 'Caddy', ext: 'caddy', note: 'Caddyfile matcher' },
  { id: 'cloudflare', label: 'Cloudflare WAF', ext: 'txt', note: 'custom rule expression' },
  { id: 'haproxy', label: 'HAProxy', ext: 'cfg', note: 'frontend ACL' },
  { id: 'lighttpd', label: 'lighttpd', ext: 'conf', note: 'mod_access rule' },
  { id: 'iis', label: 'IIS', ext: 'web.config', note: 'URL Rewrite rule' },
  { id: 'varnish', label: 'Varnish / Fastly', ext: 'vcl', note: 'vcl_recv block' },
];

const TRAINING: ['training', 'data-provider'] = ['training', 'data-provider'];

export const FILES: DownloadFile[] = [
  {
    name: 'robots.txt', title: 'robots.txt: block every AI bot', group: 'robots', type: 'text/plain',
    description: 'Ready to use. Blocks every AI bot that reads robots.txt.',
    build: (d) => GENERATORS.robots(d.bots, ['all']),
  },
  {
    name: 'robots-block-training.txt', title: 'robots.txt: block training only', group: 'robots', type: 'text/plain',
    description: 'Blocks training and data-provider bots, keeps AI search and live fetches.',
    build: (d) => GENERATORS.robots(d.bots, TRAINING),
  },
  {
    name: 'bots.json', title: 'bots.json', group: 'data', type: 'application/json',
    description: 'Every bot with full details: company, purpose, user-agent, robots.txt, IP list and sources.',
    build: (d) => JSON.stringify({ version: d.version, updatedAt: d.updatedAt, count: d.bots.length, bots: d.bots }, null, 2) + '\n',
  },
  {
    name: 'bots.csv', title: 'bots.csv', group: 'data', type: 'text/csv',
    description: 'The same list as a spreadsheet. Opens in Excel, Google Sheets and Numbers.',
    build: (d) => botsCsv(d.bots),
  },
  {
    name: 'ip-ranges.json', title: 'ip-ranges.json', group: 'data', type: 'application/json',
    description: 'Official IP ranges keyed by bot id, synced daily from each company.',
    build: (d) => JSON.stringify(d.ipRanges, null, 2) + '\n',
  },
  {
    name: 'ip-ranges.csv', title: 'ip-ranges.csv', group: 'data', type: 'text/csv',
    description: 'One row per IP range (cidr, bot, company). Import into firewalls.',
    build: ipCsv,
  },
  {
    name: 'user-agents.txt', title: 'user-agents.txt', group: 'data', type: 'text/plain',
    description: 'One user-agent pattern per line, for log filters and scripts.',
    build: (d) => [...new Set(d.bots.filter((b) => b.userAgent).map((b) => b.userAgent!.pattern))].join('\n') + '\n',
  },
  {
    name: 'llms-full.txt', title: 'llms-full.txt', group: 'data', type: 'text/markdown',
    description: 'Every bot as Markdown, ready to paste into an AI assistant.',
    build: buildLlmsFull,
  },
  ...CONFIG_FORMATS.flatMap((f): DownloadFile[] => [
    {
      name: `${f.id}-block-training.${f.ext}`, title: `${f.label}: block training`, group: 'config', type: 'text/plain',
      description: `${f.note}, training and data-provider bots`,
      build: (d) => GENERATORS[f.id](d.bots, TRAINING),
    },
    {
      name: `${f.id}-block-all.${f.ext}`, title: `${f.label}: block all`, group: 'config', type: 'text/plain',
      description: `${f.note}, every AI bot`,
      build: (d) => GENERATORS[f.id](d.bots, ['all']),
    },
  ]),
];

export const fileByName = (name: string) => FILES.find((f) => f.name === name);

/** Saves the file (Content-Disposition: attachment). */
export const downloadUrl = (f: DownloadFile) => `/download/${f.name}`;
/** Shows the file in the browser. */
export const viewUrl = (f: DownloadFile) => `/files/${f.name}`;

export function formatBytes(n: number) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(n < 10240 ? 1 : 0)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}
