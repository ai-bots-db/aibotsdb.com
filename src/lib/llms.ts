import { stats, companiesOf, type Data } from './data';
import { PURPOSE_INFO, RESPECTS_LABEL, SITE } from './purposes';

/** Every bot with all its details, as Markdown for AI assistants (served at /llms-full.txt). */
export function buildLlmsFull(data: Data): string {
  const s = stats(data);
  const sections = companiesOf(data.bots).map((c) => {
    const bots = c.bots
      .map((b) => {
        const ranges = data.ipRanges[b.id];
        const lines = [
          `### ${b.name}`,
          '',
          b.description,
          '',
          `- Page: ${SITE}/bots/${b.id}`,
          `- Purpose: ${b.purpose} (${PURPOSE_INFO[b.purpose].meaning})`,
          `- User-agent contains: ${b.userAgent ? `\`${b.userAgent.pattern}\`` : 'no distinct user-agent'}`,
          `- robots.txt: ${b.robotsTxt ? `\`User-agent: ${b.robotsTxt.token}\` (${RESPECTS_LABEL[b.robotsTxt.respects].toLowerCase()})` : 'no token'}`,
          `- Official IP ranges: ${ranges && b.verification.ipRangesUrl ? `${ranges.prefixes.length} ranges from ${b.verification.ipRangesUrl}` : 'not published'}`,
          b.verification.reverseDns.length ? `- Reverse DNS: ${b.verification.reverseDns.join(', ')}` : null,
          b.verification.webBotAuth ? '- Signs requests with Web Bot Auth (HTTP Message Signatures)' : null,
          `- Documentation: ${b.docsUrl ?? 'none yet (unconfirmed, from community sources)'}`,
          b.status === 'deprecated' ? '- Status: deprecated' : null,
          b.notes ? `- Note: ${b.notes}` : null,
        ];
        return lines.filter((l): l is string => l !== null).join('\n');
      })
      .join('\n\n');
    return `## ${c.name === 'Unknown' ? 'Unknown operator' : c.name}\n\n${bots}`;
  });

  return `# AI Bots DB: full list

> Every AI bot on the web, in one open list. ${s.bots} bots from ${s.companies} companies. Data updated ${data.updatedAt}. CC0 (public domain). Source: ${SITE}

Purposes: ${Object.entries(PURPOSE_INFO).map(([k, v]) => `${k} = ${v.meaning}`).join(' ')}

${sections.join('\n\n')}
`;
}
