import { getArticles } from "@/lib/insights";
import { buildRss } from "@/lib/rss";

export const revalidate = 3600;

export async function GET() {
  return new Response(buildRss(await getArticles()), {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
