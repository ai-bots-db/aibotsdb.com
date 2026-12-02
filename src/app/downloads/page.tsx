import type { Metadata } from 'next';
import Link from 'next/link';
import { getData, stats } from '@/lib/data';
import { CONFIG_FORMATS, FILES, downloadUrl, viewUrl, formatBytes, type DownloadFile } from '@/lib/files';
import { GITHUB, SITE } from '@/lib/purposes';
import { countingEnabled, getDownloadCounts } from '@/lib/counter';
import { Code } from '@/components/Code';

// Download counts refresh every 5 minutes.
export const revalidate = 300;

const n = (v: number) => v.toLocaleString('en-US');

export const metadata: Metadata = {
  title: 'Downloads: robots.txt, AI bot lists and server configs',
  description:
    'Free downloads: robots.txt that blocks AI bots, the full AI bot list as JSON and CSV, official IP ranges, and ready-made nginx, Apache, Caddy, Cloudflare, HAProxy, lighttpd, IIS and Varnish configs.',
  alternates: { canonical: '/downloads' },
};

function FileRow({ f, size, count }: { f: DownloadFile; size: number; count: number | null }) {
  const ext = f.name.split('.').pop()!.toUpperCase();
  return (
    <div className="file-row">
      <span className="file-ext" aria-hidden="true">{ext.length > 4 ? 'TXT' : ext}</span>
      <div className="file-info">
        <b>{f.title}</b>
        <span className="muted">{f.description}</span>
      </div>
      <span className="muted file-size">
        {formatBytes(size)}
        {count !== null && <span className="file-count">⬇ {n(count)}</span>}
      </span>
      <span className="file-actions">
        <a className="btn small" href={viewUrl(f)} target="_blank" rel="noopener">View</a>
        <a className="btn small primary" href={downloadUrl(f)} download={f.name}>⬇ Download</a>
      </span>
    </div>
  );
}

export default async function DownloadsPage() {
  const data = await getData();
  const s = stats(data);
  const enc = new TextEncoder();
  const size = (f: DownloadFile) => enc.encode(f.build(data)).length;

  const counts = countingEnabled ? await getDownloadCounts() : null;
  const count = (f: DownloadFile) => (counts ? counts[f.name] ?? 0 : null);
  const total = counts ? Object.values(counts).reduce((a, b) => a + b, 0) : null;

  const robots = FILES.filter((f) => f.group === 'robots');
  const dataFiles = FILES.filter((f) => f.group === 'data');

  return (
    <>
      <section className="band tight">
        <div className="wrap">
          <div className="page-head">
            <h1>Downloads</h1>
            <p className="lead">
              Every file, free and ready to use. {s.bots} bots, updated {data.updatedAt}. No sign-up, and the data is public
              domain (CC0).
            </p>
            {total !== null && total > 0 && (
              <p className="pill" style={{ fontSize: 14 }}>⬇ {n(total)} downloads so far</p>
            )}
          </div>

          <div className="stack" style={{ gap: 28 }}>
            <div className="stack" style={{ gap: 12 }}>
              <h2 style={{ fontSize: 24 }}>robots.txt</h2>
              <div className="file-list">
                {robots.map((f) => <FileRow key={f.name} f={f} size={size(f)} count={count(f)} />)}
              </div>
            </div>

            <div className="stack" style={{ gap: 12 }}>
              <h2 style={{ fontSize: 24 }}>Data</h2>
              <div className="file-list">
                {dataFiles.map((f) => <FileRow key={f.name} f={f} size={size(f)} count={count(f)} />)}
              </div>
            </div>

            <div className="stack" style={{ gap: 12 }}>
              <h2 style={{ fontSize: 24 }}>Server and CDN configs</h2>
              <p className="muted">
                Server rules refuse the request, so they also stop bots that ignore robots.txt. Need a custom mix? Use the{' '}
                <Link href="/generator">generator</Link>.
              </p>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Platform</th>
                      <th>Block training and data providers</th>
                      <th>Block every AI bot</th>
                    </tr>
                  </thead>
                  <tbody>
                    {CONFIG_FORMATS.map((c) => {
                      const training = FILES.find((f) => f.name === `${c.id}-block-training.${c.ext}`)!;
                      const all = FILES.find((f) => f.name === `${c.id}-block-all.${c.ext}`)!;
                      return (
                        <tr key={c.id}>
                          <td>
                            <b>{c.label}</b>
                            <div className="muted" style={{ fontSize: 13 }}>{c.note}</div>
                          </td>
                          <td>
                            <a className="btn small" href={downloadUrl(training)} download={training.name}>⬇ {training.name}</a>
                            {counts && <div className="muted file-count">{n(count(training) ?? 0)} downloads</div>}
                          </td>
                          <td>
                            <a className="btn small" href={downloadUrl(all)} download={all.name}>⬇ {all.name}</a>
                            {counts && <div className="muted file-count">{n(count(all) ?? 0)} downloads</div>}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="band tight alt">
        <div className="wrap grid-2" style={{ alignItems: 'start' }}>
          <div className="stack">
            <h2 style={{ fontSize: 24 }}>Always the latest</h2>
            <p className="muted">
              Download links never change, so you can fetch them from scripts or a cron job. The files refresh every 6 hours
              from the daily-updated data.
            </p>
            <Code title="Update robots.txt automatically" lang="sh" code={`curl -fsSL ${SITE}/download/robots.txt -o robots.txt`} />
          </div>
          <div className="stack">
            <h2 style={{ fontSize: 24 }}>Other ways to get it</h2>
            <ul className="stack" style={{ paddingLeft: 20, gap: 8 }}>
              <li><Link href="/api">Free API</Link> for live checks and custom rules</li>
              <li>Packages: <a href="https://www.npmjs.com/package/ai-bots-db">npm</a>, <a href="https://pypi.org/project/ai-bots-db/">PyPI</a>, <a href={`${GITHUB}/tree/main/packages/go`}>Go</a>, <a href="https://packagist.org/packages/ai-bots-db/ai-bots-db">Packagist</a></li>
              <li>CDN: <code>cdn.jsdelivr.net/npm/ai-bots-db/data/bots.json</code></li>
              <li><a href={`${GITHUB}/tree/main/dist`}>All files on GitHub</a> and <a href={`${GITHUB}/releases`}>releases</a></li>
              <li><a href="/llms.txt">llms.txt</a> for AI assistants</li>
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
