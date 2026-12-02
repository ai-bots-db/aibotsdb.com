import { getData } from '@/lib/data';
import { buildLlmsFull } from '@/lib/llms';

export const revalidate = 21600;

/** GET /llms-full.txt: every bot with all its details, as Markdown for AI assistants. */
export async function GET() {
  return new Response(buildLlmsFull(await getData()), {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8', 'Access-Control-Allow-Origin': '*' },
  });
}
