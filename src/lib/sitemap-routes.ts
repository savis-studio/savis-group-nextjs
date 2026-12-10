import { getCases, getNews, getPillars, getProductDetail, type NewsItem } from "./content";
import { GROUP_PILLAR } from "@/data/group-paths";
import products from "@/data/mockup/products.json";
import useCases from "@/data/mockup/use-cases.json";
import industries from "@/data/mockup/industries.json";

/**
 * Every public route, with `ready` set once its page exists. The sitemap lists only ready routes, so crawlers are never
 * pointed at a 404. Flip a flag in the same change that adds the page (see docs/ROUTES.md for the phase of each).
 */
export interface SitemapRoute {
  path: string;
  ready: boolean;
  lastModified?: string;
  priority?: number;
}

const staticRoute = (path: string, ready: boolean, priority = 0.6): SitemapRoute => ({ path, ready, priority });

export const STATIC_ROUTES: SitemapRoute[] = [
  staticRoute("/", true, 1),
  // Phase 3
  staticRoute("/solutions", true, 0.9),
  staticRoute("/industries", true, 0.8),
  staticRoute("/use-cases", true, 0.8),
  // Phase 4
  staticRoute("/customers", true, 0.8),
  staticRoute("/insights", true, 0.8),
  staticRoute("/resources", true, 0.7),
  ...["datasheets", "brochures", "briefs", "videos"].map((k) => staticRoute(`/resources/${k}`, true, 0.6)),
  // Phase 5
  staticRoute("/services", true, 0.8),
  staticRoute("/services/developers", true, 0.6),
  staticRoute("/innovation", true, 0.7),
  staticRoute("/innovation/pqc-lab", true, 0.6),
  staticRoute("/about", true, 0.7),
  staticRoute("/about/culture", true, 0.4),
  staticRoute("/about/esg", true, 0.4),
  staticRoute("/about/integrity", true, 0.4),
  staticRoute("/partners", true, 0.6),
  staticRoute("/careers", true, 0.6),
  staticRoute("/contact", true, 0.7),
  staticRoute("/investors", true, 0.5),
  staticRoute("/trust-center", true, 0.6),
  staticRoute("/privacy", true, 0.2),
  staticRoute("/terms", true, 0.2),
  staticRoute("/cookies", true, 0.2),
  staticRoute("/sitemap", true, 0.2),
];

/** Dynamic collections: one entry per record. Flip `ready` with the phase that builds the detail page. */
export function dynamicRoutes(articles: NewsItem[] = getNews()): SitemapRoute[] {
  const out: SitemapRoute[] = [];
  const add = (ready: boolean, base: string, ids: string[], priority: number) => {
    for (const id of ids) out.push({ path: `${base}/${id}`, ready, priority });
  };
  add(true, "/solutions", getPillars().map((p) => p.id), 0.8); // Phase 3a
  for (const [g, p] of Object.entries(GROUP_PILLAR)) out.push({ path: `/solutions/${p}/${g}`, ready: true, priority: 0.7 });
  add(true, "/products", products.map((p) => p.slug), 0.7); // Phase 3
  // Datasheets: products with a detail record (the same list the datasheet page prerenders).
  for (const p of products) if (getProductDetail(p.slug)) out.push({ path: `/products/${p.slug}/datasheet`, ready: true, priority: 0.4 });
  add(true, "/industries", industries.items.map((i) => i.id), 0.7); // Phase 3
  add(true, "/use-cases", [...getPillars().map((p) => p.id), ...useCases.map((u) => u.id)], 0.6); // Phase 3, pillar pages first
  add(true, "/customers", getCases().map((c) => c.id), 0.6); // Phase 4
  for (const n of articles) {
    out.push({ path: `/insights/${n.id}`, ready: true, lastModified: (n as { modified?: string }).modified ?? n.iso, priority: 0.5 }); // Phase 4
  }
  return out;
}

/** The report pages, listed only once something is published. */
const reportRoutes = (slugs: string[]): SitemapRoute[] =>
  slugs.length ? [staticRoute("/resources/reports", true, 0.6), ...slugs.map((s) => staticRoute(`/resources/reports/${s}`, true, 0.5))] : [];

/** The open positions, one page each under /careers. */
export interface JobRoute { slug: string; updatedAt?: string }
const jobRoutes = (jobs: JobRoute[]): SitemapRoute[] =>
  jobs.map((j) => ({ path: `/careers/${j.slug}`, ready: true, priority: 0.5, ...(j.updatedAt ? { lastModified: j.updatedAt } : {}) }));

export const readyRoutes = (articles?: NewsItem[], reports: string[] = [], jobs: JobRoute[] = []): SitemapRoute[] =>
  [...STATIC_ROUTES, ...dynamicRoutes(articles), ...reportRoutes(reports), ...jobRoutes(jobs)].filter((r) => r.ready);
