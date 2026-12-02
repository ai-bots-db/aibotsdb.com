import { after } from 'next/server';
import { getData } from '@/lib/data';
import { fileByName } from '@/lib/files';
import { countDownload, isCountable } from '@/lib/counter';

// Runs on every request so each download can be counted. The file content itself comes from
// cached data (refreshed every 6 hours), so this stays fast.
export const dynamic = 'force-dynamic';

/** GET /download/<file>: every file from /downloads, saved by the browser under its name. */
export async function GET(request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const f = fileByName(file);
  if (!f) return new Response('Not found\n', { status: 404 });

  // Count after the response is sent, so the download is never slowed down.
  if (isCountable(request.headers.get('user-agent'))) after(() => countDownload(f.name));

  return new Response(f.build(await getData()), {
    headers: {
      'Content-Type': `${f.type}; charset=utf-8`,
      'Content-Disposition': `attachment; filename="${f.name}"`,
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 'no-store',
    },
  });
}
