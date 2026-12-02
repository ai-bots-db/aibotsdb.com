import { createIPMatcher, type Bot } from 'ai-bots-db';
import type { Data } from './data';

type Detector = {
  match: (userAgent: string | null | undefined) => Bot | null;
  verify: (ip: string, bot: Bot) => boolean | null;
};

const detectors = new WeakMap<Data, Detector>();

/** User-agent matching and IP verification over a (possibly fresher) copy of the data. */
export function detector(data: Data): Detector {
  const existing = detectors.get(data);
  if (existing) return existing;

  const index = data.bots
    .filter((b) => b.userAgent)
    .map((bot) => ({ bot, needle: bot.userAgent!.pattern.toLowerCase() }))
    .sort((a, b) => b.needle.length - a.needle.length);
  const matchers = new Map<string, ((ip: string) => boolean) | null>();

  const d: Detector = {
    match(userAgent) {
      if (!userAgent) return null;
      const ua = userAgent.toLowerCase();
      return index.find((e) => ua.includes(e.needle))?.bot ?? null;
    },
    verify(ip, bot) {
      if (!matchers.has(bot.id)) {
        const prefixes = data.ipRanges[bot.id]?.prefixes ?? [];
        matchers.set(bot.id, prefixes.length ? createIPMatcher(prefixes) : null);
      }
      const m = matchers.get(bot.id);
      return m ? m(ip) : null;
    },
  };
  detectors.set(data, d);
  return d;
}

export type CheckResult = {
  input: { userAgent: string | null; ip: string | null };
  isAIBot: boolean;
  /** true: IP in official ranges. false: ranges published but IP not in them. null: cannot verify. */
  verified: boolean | null;
  spoofed: boolean;
  bot: Bot | null;
};

export function check(data: Data, userAgent: string | null, ip: string | null): CheckResult {
  const d = detector(data);
  const bot = d.match(userAgent);
  const verified = bot && ip ? d.verify(ip, bot) : null;
  return { input: { userAgent, ip }, isAIBot: bot !== null, verified, spoofed: verified === false, bot };
}
