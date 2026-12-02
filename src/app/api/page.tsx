import type { Metadata } from 'next';
import Link from 'next/link';
import { ApiTry } from '@/components/ApiTry';
import { ApiExplorer, type ApiEndpoint } from '@/components/ApiExplorer';
import { GITHUB, SITE } from '@/lib/purposes';

export const metadata: Metadata = {
  title: 'Free API for AI bot detection',
  description:
    'Free JSON API, no key needed: check if a request comes from a real AI bot, generate robots.txt and server rules, and download the full AI bot database.',
  alternates: { canonical: '/api' },
};

const FIELDS: [string, string][] = [
  ['isAIBot', 'true if the user-agent matches a known AI bot.'],
  ['verified', 'true: the IP is in the bot’s official ranges. false: it is not. null: the operator publishes no IP list, or no IP was given.'],
  ['spoofed', 'true when the user-agent claims a bot but the IP is outside its official ranges. Safe to block.'],
  ['bot', 'The full bot entry (name, company, purpose, robots.txt token, sources…), or null.'],
  ['input', 'The user-agent and IP that were checked.'],
];

const ENDPOINTS: ApiEndpoint[] = [
  {
    id: 'check',
    title: 'Check a visitor',
    path: '/api/check',
    open: '/api/check?ua=GPTBot/1.4&ip=198.51.100.7',
    returns: 'JSON: which AI bot it is, and whether it is real or fake.',
    fields: FIELDS,
    params: [
      { name: 'ua', required: false, text: 'The User-Agent to check. If you leave it out, your own request’s User-Agent is used.' },
      { name: 'ip', required: false, text: 'The visitor’s IP address (IPv4 or IPv6). Needed to tell real bots from fakes.' },
    ],
    curl: `curl "${SITE}/api/check?ua=GPTBot/1.4&ip=198.51.100.7"`,
    js: `const res = await fetch(\`${SITE}/api/check?ua=\${encodeURIComponent(ua)}&ip=\${ip}\`);
const { isAIBot, spoofed, bot } = await res.json();`,
    py: `import requests
r = requests.get("${SITE}/api/check", params={"ua": ua, "ip": ip}).json()
print(r["isAIBot"], r["spoofed"])`,
  },
  {
    id: 'generate',
    title: 'Get blocking rules',
    path: '/api/generate',
    open: '/api/generate?format=robots&block=training,data-provider',
    returns: 'Plain text, ready to paste into robots.txt or your server config.',
    params: [
      { name: 'format', required: false, text: 'robots (default), nginx, apache, caddy, cloudflare, haproxy, lighttpd, iis or varnish.' },
      { name: 'block', required: false, text: 'Comma-separated purposes: training, data-provider, search, user-fetch, agent, unknown, or all. Default: training,data-provider.' },
    ],
    curl: `curl "${SITE}/api/generate?format=nginx&block=training,data-provider" > ai-bots.conf`,
    js: `const rules = await fetch("${SITE}/api/generate?format=robots&block=all").then((r) => r.text());`,
    py: `import requests
rules = requests.get("${SITE}/api/generate", params={"format": "robots", "block": "all"}).text`,
  },
  {
    id: 'bots',
    title: 'Download every bot',
    path: '/bots.json',
    open: '/bots.json',
    returns: 'JSON: { version, updatedAt, count, bots: [ … ] } with full details for every bot.',
    params: [],
    curl: `curl -s ${SITE}/bots.json | jq -r '.bots[] | select(.purpose == "training") | .name'`,
    js: `const { bots } = await fetch("${SITE}/bots.json").then((r) => r.json());`,
    py: `import requests
bots = requests.get("${SITE}/bots.json").json()["bots"]`,
  },
  {
    id: 'ip-ranges',
    title: 'Download official IP ranges',
    path: '/ip-ranges.json',
    open: '/ip-ranges.json',
    returns: 'JSON: { botId: { source, updatedAt, prefixes: [ "1.2.3.0/24", … ] } }, synced daily.',
    params: [],
    curl: `curl -s ${SITE}/ip-ranges.json | jq -r '.gptbot.prefixes[]'`,
    js: `const ranges = await fetch("${SITE}/ip-ranges.json").then((r) => r.json());`,
    py: `import requests
ranges = requests.get("${SITE}/ip-ranges.json").json()`,
  },
  {
    id: 'robots',
    title: 'robots.txt that blocks every AI bot',
    path: '/ai-robots.txt',
    open: '/ai-robots.txt',
    returns: 'Plain text robots.txt rules for every AI bot. Use /download/robots.txt to save it as a file.',
    params: [],
    curl: `curl -s ${SITE}/ai-robots.txt >> robots.txt`,
    js: `const text = await fetch("${SITE}/ai-robots.txt").then((r) => r.text());`,
    py: `import requests
text = requests.get("${SITE}/ai-robots.txt").text`,
  },
];


export default function ApiPage() {
  return (
    <>
      <section className="band tight">
        <div className="wrap stack" style={{ gap: 24 }}>
          <div className="page-head" style={{ marginBottom: 0 }}>
            <h1>Free API</h1>
            <p className="lead">Check AI bots and get blocking rules with one HTTP request. Try it right here.</p>
          </div>
          <div className="facts-row" style={{ justifyContent: 'center' }}>
            <span>✅ No API key</span>
            <span>✅ No sign-up</span>
            <span>✅ CORS enabled</span>
            <span>✅ JSON or plain text</span>
            <span>✅ Data synced daily</span>
          </div>
          <ApiTry site={SITE} />
        </div>
      </section>

      <section className="band tight alt">
        <div className="wrap stack" style={{ gap: 20 }}>
          <div className="page-head" style={{ marginBottom: 0 }}>
            <h2>Endpoints</h2>
            <p className="lead">Pick an endpoint to see its parameters and examples in curl, JavaScript or Python.</p>
          </div>
          <ApiExplorer endpoints={ENDPOINTS} />
        </div>
      </section>

      <section className="band tight">
        <div className="wrap grid-2">
          <div className="card">
            <h3>Fair use</h3>
            <p className="muted">
              The API is free for everyone. Please cache results and don&apos;t call it on every page view of a busy site.
              Responses for the same input rarely change within a day.
            </p>
          </div>
          <div className="card">
            <h3>High traffic? Run it locally</h3>
            <p className="muted">
              The packages for <a href="https://www.npmjs.com/package/ai-bots-db">JavaScript</a>,{' '}
              <a href="https://pypi.org/project/ai-bots-db/">Python</a>, <a href={`${GITHUB}/tree/main/packages/go`}>Go</a> and{' '}
              <a href="https://packagist.org/packages/ai-bots-db/ai-bots-db">PHP</a> do the same checks inside your app,
              with no network calls. See also the <Link href="/check">bot checker</Link>.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
