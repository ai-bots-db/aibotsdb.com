import { getData } from '@/lib/data';

export const revalidate = 21600;

/** GET /bots.json: the whole database (same shape as dist/bots.json in the repository). */
export async function GET() {
  const data = await getData();
  return Response.json(
    { version: data.version, updatedAt: data.updatedAt, count: data.bots.length, bots: data.bots },
    { headers: { 'Access-Control-Allow-Origin': '*' } },
  );
}
