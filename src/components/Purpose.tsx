import type { Purpose as PurposeType } from 'ai-bots-db';
import { PURPOSE_INFO, PURPOSE_ORDER } from '@/lib/purposes';

export function Purpose({ value }: { value: PurposeType }) {
  return <span className={`purpose p-${value}`}>{PURPOSE_INFO[value].label}</span>;
}

/** A single stacked bar showing how many bots have each purpose. */
export function PurposeMix({ counts }: { counts: Partial<Record<PurposeType, number>> }) {
  const total = Object.values(counts).reduce((a, b) => a + (b ?? 0), 0) || 1;
  return (
    <div className="stack" style={{ gap: 10 }}>
      <div className="mixbar" role="img" aria-label="Bots by purpose">
        {PURPOSE_ORDER.filter((p) => counts[p]).map((p) => (
          <span key={p} className={`p-${p}`} style={{ width: `${((counts[p] ?? 0) / total) * 100}%` }} />
        ))}
      </div>
      <div className="legend">
        {PURPOSE_ORDER.filter((p) => counts[p]).map((p) => (
          <span key={p} className={`purpose p-${p}`}>
            {PURPOSE_INFO[p].label} <span className="muted" style={{ fontWeight: 600 }}>{counts[p]}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
