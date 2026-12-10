import type { MetadataRoute } from "next";
import { getArticles } from "@/lib/insights";
import { getJobs } from "@/lib/jobs";
import { getReports } from "@/lib/reports";
import { readyRoutes } from "@/lib/sitemap-routes";
import { absoluteUrl } from "@/lib/site";

export const revalidate = 60;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [articles, reports, jobs] = await Promise.all([getArticles(), getReports(), getJobs()]);
  return readyRoutes(articles, reports.map((r) => r.slug), jobs ?? []).map((r) => ({
    url: absoluteUrl(r.path),
    ...(r.lastModified ? { lastModified: r.lastModified } : {}),
    priority: r.priority,
  }));
}
