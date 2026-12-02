import { getData, stats, companiesOf } from '@/lib/data';
import { GITHUB, SITE } from '@/lib/purposes';

export const revalidate = 21600;

/** GET /llms.txt: a Markdown overview of the site for AI assistants (https://llmstxt.org). */
export async function GET() {
  const data = await getData();
  const s = stats(data);
  const top = companiesOf(data.bots).filter((c) => c.name !== 'Unknown').slice(0, 12);

  const text = `# AI Bots DB

> Every AI bot on the web, in one open list. A free, community-built database of ${s.bots} AI crawlers, fetchers and agents from ${s.companies} companies, with user-agents, robots.txt tokens, official IP ranges (${s.withIPs} lists, synced daily), purpose labels and sources.

Each bot has a purpose: training (collects content to train AI models), data-provider (crawls and resells data), search (indexes content for AI search with links back), user-fetch (fetches a page because a person asked), agent (browses and acts for a user) or unknown. Site owners use these labels to block AI training while keeping AI search. Verification against official IP ranges catches bots that fake their user-agent. Data is CC0 (public domain); code is MIT. Data last updated ${data.updatedAt}.

## Pages

- [All AI bots](${SITE}/bots): searchable list of every bot with purpose, robots.txt support and IP list availability
- [Companies](${SITE}/companies): every company that runs AI bots
- [robots.txt generator](${SITE}/generator): rules for robots.txt, nginx, Apache, Caddy, Cloudflare, HAProxy, lighttpd, IIS and Varnish
- [Downloads](${SITE}/downloads): robots.txt, JSON and CSV data, IP ranges and server configs as files
- [Bot checker](${SITE}/check): check whether a user-agent and IP address belong to a real AI bot
- [About](${SITE}/about): mission, principles and how the data is maintained

## API (free, no key, CORS enabled)

- [API documentation](${SITE}/api): all endpoints with examples
- [GET /api/check?ua=&ip=](${SITE}/api/check?ua=GPTBot/1.4&ip=198.51.100.7): JSON with the matched bot and whether the IP is verified or spoofed
- [GET /api/generate?format=&block=](${SITE}/api/generate?format=robots&block=training,data-provider): plain-text blocking rules
- [GET /bots.json](${SITE}/bots.json): the full database
- [GET /ip-ranges.json](${SITE}/ip-ranges.json): official IP ranges keyed by bot id
- [GET /ai-robots.txt](${SITE}/ai-robots.txt): robots.txt that blocks every AI bot

## Packages

- [npm: ai-bots-db](https://www.npmjs.com/package/ai-bots-db): JavaScript/TypeScript, \`check({ userAgent, ip })\`
- [PyPI: ai-bots-db](https://pypi.org/project/ai-bots-db/): Python, \`check(user_agent, ip)\`
- [Go module](${GITHUB}/tree/main/packages/go): \`aibotsdb.Check(ua, ip)\`
- [Packagist: ai-bots-db/ai-bots-db](https://packagist.org/packages/ai-bots-db/ai-bots-db): PHP, \`AIBotsDB::check($ua, $ip)\`

## Companies with the most AI bots

${top.map((c) => `- [${c.name}](${SITE}/companies/${c.slug}): ${c.bots.length} ${c.bots.length === 1 ? 'bot' : 'bots'} (${c.bots.map((b) => b.name).join(', ')})`).join('\n')}

## Optional

- [llms-full.txt](${SITE}/llms-full.txt): every bot with all its details in one Markdown file
- [Source code and data on GitHub](${GITHUB}): contribute bots, report changes
`;

  return new Response(text, { headers: { 'Content-Type': 'text/markdown; charset=utf-8', 'Access-Control-Allow-Origin': '*' } });
}
