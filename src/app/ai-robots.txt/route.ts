import { GENERATORS } from 'ai-bots-db';
import { getData } from '@/lib/data';

export const revalidate = 21600;

/** GET /ai-robots.txt: a ready-to-copy robots.txt that blocks every AI bot. */
export async function GET() {
  const text = GENERATORS.robots((await getData()).bots, ['all']);
  return new Response(text, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Access-Control-Allow-Origin': '*' },
  });
}
