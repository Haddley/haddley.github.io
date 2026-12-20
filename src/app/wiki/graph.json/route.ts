import { loadWiki } from '@/lib/wiki';

// Written once at build time as out/wiki/graph.json
export const dynamic = 'force-static';

export async function GET() {
  return Response.json((await loadWiki()).graph);
}
