import { getData } from '@/lib/data';
import { FILES, fileByName } from '@/lib/files';

export const revalidate = 21600;
export const dynamicParams = false;

export function generateStaticParams() {
  return FILES.map((f) => ({ file: f.name }));
}

/** GET /files/<file>: the same files as /download/<file>, shown in the browser instead of saved. */
export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const f = fileByName(file);
  if (!f) return new Response('Not found\n', { status: 404 });
  const type = f.type === 'application/json' ? 'application/json' : 'text/plain';
  return new Response(f.build(await getData()), {
    headers: { 'Content-Type': `${type}; charset=utf-8`, 'Access-Control-Allow-Origin': '*' },
  });
}
