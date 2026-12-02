import { getData } from '@/lib/data';

export const revalidate = 21600;

/** GET /ip-ranges.json: official IP ranges keyed by bot id. */
export async function GET() {
  const data = await getData();
  return Response.json(data.ipRanges, { headers: { 'Access-Control-Allow-Origin': '*' } });
}
