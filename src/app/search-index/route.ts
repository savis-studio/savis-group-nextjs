import { getSearchIndex } from "@/lib/search-index";

// The data itself stays cached for an hour (and is purged on publish, see lib/search-index.ts). A short route revalidate
// replaces the build-time version, made from bundled data, soon after a deploy.
export const revalidate = 300;

/** JSON index the header search loads the first time it opens. */
export async function GET() {
  return Response.json(await getSearchIndex(), { headers: { "Cache-Control": "public, max-age=300, s-maxage=300, stale-while-revalidate=3600" } });
}
