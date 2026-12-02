import { FILES } from '@/lib/files';
import { countingEnabled, getDownloadCounts } from '@/lib/counter';

export const revalidate = 300;

/** GET /api/downloads: public download counts per file. */
export async function GET() {
  const counts = await getDownloadCounts();
  const files = Object.fromEntries(FILES.map((f) => [f.name, counts[f.name] ?? 0]));
  const total = Object.values(files).reduce((a, b) => a + b, 0);
  return Response.json(
    { total, files, counting: countingEnabled },
    { headers: { 'Access-Control-Allow-Origin': '*' } },
  );
}
