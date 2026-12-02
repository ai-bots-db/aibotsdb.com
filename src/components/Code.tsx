import { CopyButton } from './CopyButton';
import { guessLang, highlight, type Lang } from '@/lib/highlight';

/**
 * A code block with syntax highlighting and a copy button. Lines never wrap mid-word; long lines scroll.
 * `inline` is for one-line commands (button beside the text).
 */
export function Code({ code, title, lang, inline = false }: { code: string; title?: string; lang?: Lang; inline?: boolean }) {
  const body = highlight(code, lang ?? guessLang(code, title));
  if (inline) {
    return (
      <div className="code code-inline">
        <pre>
          <code>{body}</code>
        </pre>
        <CopyButton text={code} />
      </div>
    );
  }
  return (
    <div className="code">
      {title ? (
        <div className="code-title">
          <span>{title}</span>
          <CopyButton text={code} />
        </div>
      ) : (
        <CopyButton text={code} />
      )}
      <pre>
        <code>{body}</code>
      </pre>
    </div>
  );
}
