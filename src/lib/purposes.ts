import type { Purpose } from 'ai-bots-db';

export const PURPOSE_INFO: Record<Purpose, { label: string; meaning: string; advice: string }> = {
  training: {
    label: 'Training',
    meaning: 'Collects content to train AI models.',
    advice: "Block it if you don't want your content to become training data.",
  },
  'data-provider': {
    label: 'Data provider',
    meaning: 'Crawls and resells data, including for AI training.',
    advice: 'Usually blocked together with training bots.',
  },
  search: {
    label: 'AI search',
    meaning: 'Indexes content for AI search and answers, with links back.',
    advice: 'Allow it if you want traffic from AI search engines.',
  },
  'user-fetch': {
    label: 'User fetch',
    meaning: 'Fetches a page live because a person asked an AI assistant.',
    advice: 'Usually allowed: a real person asked for your page.',
  },
  agent: {
    label: 'Agent',
    meaning: 'Browses and takes actions on behalf of a user.',
    advice: 'Depends on your site: allow for shopping or booking, block for sensitive forms.',
  },
  unknown: {
    label: 'Unknown',
    meaning: 'The operator has not documented what it does.',
    advice: 'Your call. Many site owners block undocumented bots.',
  },
};

export const PURPOSE_ORDER: Purpose[] = ['training', 'data-provider', 'search', 'user-fetch', 'agent', 'unknown'];

export const RESPECTS_LABEL = { yes: 'Respects robots.txt', no: 'Ignores robots.txt', unknown: 'robots.txt unknown' } as const;

export const GITHUB = 'https://github.com/ai-bots-db/ai-bots-db';
export const SITE = 'https://aibotsdb.com';

/** Public contact email. Set it once the mailbox exists; pages hide it while it is null. */
export const CONTACT_EMAIL: string | null = null;
export const SPONSORS_URL = 'https://github.com/sponsors/ai-bots-db';
export const LEGAL_UPDATED = '2026-12-02';
