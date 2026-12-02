'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import type { Purpose as PurposeType } from 'ai-bots-db';
import { PURPOSE_INFO, PURPOSE_ORDER } from '@/lib/purposes';

export type BotRow = {
  id: string;
  name: string;
  operator: string;
  operatorSlug: string;
  purpose: PurposeType;
  respects: 'yes' | 'no' | 'unknown' | null;
  ips: boolean;
  confirmed: boolean;
  deprecated: boolean;
};

const RESPECTS = { yes: '✅', no: '❌', unknown: '❔' } as const;

export function BotTable({ rows, showOperator = true }: { rows: BotRow[]; showOperator?: boolean }) {
  const [query, setQuery] = useState('');
  const [purposes, setPurposes] = useState<Set<PurposeType>>(new Set());

  const counts = useMemo(() => {
    const c: Partial<Record<PurposeType, number>> = {};
    for (const r of rows) c[r.purpose] = (c[r.purpose] ?? 0) + 1;
    return c;
  }, [rows]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter(
      (r) =>
        (purposes.size === 0 || purposes.has(r.purpose)) &&
        (!q || `${r.name} ${r.operator} ${r.id} ${r.purpose}`.toLowerCase().includes(q)),
    );
  }, [rows, query, purposes]);

  const toggle = (p: PurposeType) =>
    setPurposes((prev) => {
      const next = new Set(prev);
      if (next.has(p)) next.delete(p);
      else next.add(p);
      return next;
    });

  return (
    <div>
      <div className="controls controls-center">
        <input
          id="bot-search"
          className="input search-wide"
          type="search"
          placeholder="Search bots or companies…"
          aria-label="Search bots"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="chips" role="group" aria-label="Filter by purpose">
          <button type="button" className="chip" aria-pressed={purposes.size === 0} onClick={() => setPurposes(new Set())}>
            <span style={{ fontWeight: 700 }}>All</span>
            <span className="muted">{rows.length}</span>
          </button>
          {PURPOSE_ORDER.filter((p) => counts[p]).map((p) => (
            <button key={p} type="button" className="chip" aria-pressed={purposes.has(p)} onClick={() => toggle(p)}>
              <span className={`purpose p-${p}`}>{PURPOSE_INFO[p].label}</span>
              <span className="muted">{counts[p]}</span>
            </button>
          ))}
        </div>
      </div>
      <p className="muted" style={{ marginBottom: 10, fontSize: 14, textAlign: 'center' }} aria-live="polite">
        Showing {shown.length} of {rows.length} bots
      </p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Bot</th>
              {showOperator && <th>Company</th>}
              <th>Purpose</th>
              <th className="hide-sm">robots.txt</th>
              <th className="hide-sm">IP list</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.id}>
                <td className="name">
                  <Link href={`/bots/${r.id}`}>{r.name}</Link>
                  {r.deprecated && <span className="muted" style={{ fontSize: 13 }}> · deprecated</span>}
                  {!r.confirmed && <span className="muted" style={{ fontSize: 13 }} title="Not yet confirmed by the operator"> · unconfirmed</span>}
                </td>
                {showOperator && (
                  <td>
                    <Link href={`/companies/${r.operatorSlug}`} style={{ color: 'var(--ink)' }}>{r.operator}</Link>
                  </td>
                )}
                <td><span className={`purpose p-${r.purpose}`}>{PURPOSE_INFO[r.purpose].label}</span></td>
                <td className="hide-sm" title={r.respects ? `robots.txt: ${r.respects}` : 'No robots.txt token'}>
                  {r.respects ? RESPECTS[r.respects] : '–'}
                </td>
                <td className="hide-sm">{r.ips ? '✅' : '–'}</td>
              </tr>
            ))}
            {shown.length === 0 && (
              <tr>
                <td colSpan={5} className="muted" style={{ textAlign: 'center', padding: 32 }}>
                  No bots match. Know one we&apos;re missing?{' '}
                  <a href="https://github.com/ai-bots-db/ai-bots-db/issues/new?template=new-bot.yml">Report it</a>.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
