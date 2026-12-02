'use client';

import { useState } from 'react';

export function CopyButton({ text, label = 'Copy' }: { text: string; label?: string }) {
  const [state, setState] = useState<'idle' | 'done' | 'error'>('idle');
  return (
    <button
      type="button"
      className="btn small copy"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setState('done');
        } catch {
          setState('error');
        }
        setTimeout(() => setState('idle'), 1800);
      }}
    >
      {state === 'done' ? 'Copied' : state === 'error' ? 'Select and copy' : label}
    </button>
  );
}
