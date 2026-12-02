/** The AI Bots DB mark: a list whose top row is a bot. Eyes are cut out so it works on any background. */
export function Logo({ size = 32, title }: { size?: number; title?: string }) {
  return (
    <svg viewBox="8 8 48 48" width={size} height={size} role={title ? 'img' : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      <defs>
        <mask id="aibd-eyes">
          <rect x="0" y="0" width="64" height="64" fill="#fff" />
          <circle cx="26" cy="17" r="3.4" fill="#000" />
          <circle cx="38" cy="17" r="3.4" fill="#000" />
        </mask>
      </defs>
      <g fill="var(--accent)">
        <rect x="8" y="8" width="48" height="18" rx="9" mask="url(#aibd-eyes)" />
        <rect x="8" y="31" width="48" height="10" rx="5" opacity=".55" />
        <rect x="8" y="46" width="48" height="10" rx="5" opacity=".28" />
      </g>
    </svg>
  );
}
