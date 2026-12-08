import config from "@payload-config";
import type { SerializedEditorState } from "@payloadcms/richtext-lexical/lexical";
import { unstable_cache } from "next/cache";
import { getPayload } from "payload";
import type { Insight } from "@/payload-types";
import { INSIGHTS_TAG } from "./cache-tags";
import { fallBackOrThrow, isBuilding } from "./cms-fallback";
import { categoryLabel, fileArticle } from "./insight-categories";
import { articleHtml, getNews as bundledNews, getNewsDetail as bundledDetail, type Cover, type NewsItem } from "./content";

/** What lists, menus, cards, the search index, RSS and the sitemap need: everything but the body. */
export interface ArticleSummary extends NewsItem {
  tags: string[];
  sources: Array<{ name: string; url: string }>;
  /** ISO date of the last edit in the CMS; none for bundled articles. */
  modified?: string;
  /** True for an article from the CMS, false for the bundled mockup data. */
  fromCms: boolean;
}

export interface ArticleDetail extends ArticleSummary {
  /** CMS rich text, or null when the article comes from the bundled data. */
  body: SerializedEditorState | null;
  /** Bundled HTML, used only when `body` is null. */
  html: string;
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const dateLabel = (iso: string) => {
  const d = new Date(iso);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
};

/** The cover relation, once populated. */
function toCover(value: unknown): Cover | undefined {
  const m = value as { url?: string | null; alt?: string | null; width?: number | null; height?: number | null; sizes?: { card?: { url?: string | null } } } | null | undefined;
  if (!m || typeof m !== "object" || !m.url) return undefined;
  return { src: m.sizes?.card?.url || m.url, full: m.url, alt: m.alt ?? "", width: m.width ?? undefined, height: m.height ?? undefined };
}

type SummaryFields = Pick<Insight, "slug" | "cat" | "type" | "dateLabel" | "publishedAt" | "updatedAt" | "scene" | "cover" | "title" | "summary" | "tags" | "sources">;

const SUMMARY_SELECT = {
  slug: true, cat: true, type: true, dateLabel: true, publishedAt: true, updatedAt: true,
  scene: true, cover: true, title: true, summary: true, tags: true, sources: true,
} as const;

function toSummary(d: SummaryFields): ArticleSummary {
  return {
    id: d.slug,
    // A card shows the topic, or the category when it has none.
    cat: d.cat || categoryLabel(d.type),
    type: d.type,
    date: d.dateLabel || (d.publishedAt ? dateLabel(d.publishedAt) : ""),
    iso: d.publishedAt ? d.publishedAt.slice(0, 10) : undefined,
    modified: d.updatedAt ? d.updatedAt.slice(0, 10) : undefined,
    scene: d.scene,
    cover: toCover(d.cover),
    title: d.title,
    sum: d.summary,
    tags: (d.tags ?? []).map((t) => t.tag),
    sources: (d.sources ?? []).map((s) => ({ name: s.name, url: s.url })),
    fromCms: true,
  };
}

const published = { _status: { equals: "published" } } as const;

/**
 * Every published article from the CMS, without bodies, so the cache entry stays far below Next's 2 MB limit. No cap on
 * the number of articles (`limit: 0`). Null when the CMS holds no article at all. Throws when the database is
 * unreachable, so a failure is never cached.
 */
const readList = unstable_cache(
  async (): Promise<ArticleSummary[] | null> => {
    const payload = await getPayload({ config });
    const res = await payload.find({
      collection: "insights",
      where: published,
      limit: 0,
      pagination: false,
      sort: ["order", "-publishedAt"],
      depth: 1, // the cover
      select: SUMMARY_SELECT,
    });
    // Everything unpublished means an empty list, not a fall back to the bundled articles.
    if (res.docs.length === 0 && (await payload.count({ collection: "insights" })).totalDocs === 0) return null;
    return res.docs.map((d) => toSummary(d as SummaryFields));
  },
  ["insights-list"],
  { tags: [INSIGHTS_TAG], revalidate: 60 },
);

/** One published article with its body, cached per slug. Null when there is none. Throws when the database is unreachable. */
const readOne = unstable_cache(
  async (slug: string): Promise<ArticleDetail | null> => {
    const payload = await getPayload({ config });
    const res = await payload.find({
      collection: "insights",
      where: { and: [published, { slug: { equals: slug } }] },
      limit: 1,
      pagination: false,
      depth: 1, // the cover, images and internal links inside the body
    });
    const d = res.docs[0];
    if (!d) return null;
    return { ...toSummary(d), body: (d.body ?? null) as unknown as SerializedEditorState | null, html: "" };
  },
  ["insight"],
  { tags: [INSIGHTS_TAG], revalidate: 60 },
);

/** The bundled data still records the old section and category: file it the way the CMS does. */
function bundledSummary(n: NewsItem): ArticleSummary {
  const d = bundledDetail(n.id)!;
  const filed = fileArticle({ type: d.type, cat: d.cat, iso: d.iso, sources: d.sources, topic: (d as { topic?: string }).topic, text: `${d.title} ${d.sum} ${d.tags.join(" ")}` });
  const { body: _body, ...rest } = d;
  return { ...rest, type: filed.type, cat: filed.cat || categoryLabel(filed.type), fromCms: false };
}

const bundledList = (): ArticleSummary[] => bundledNews().map(bundledSummary);

function bundledArticle(id: string): ArticleDetail | undefined {
  const n = bundledNews().find((x) => x.id === id);
  return n && { ...bundledSummary(n), body: null, html: articleHtml(bundledDetail(id)!.body) };
}

/**
 * All articles, without bodies. While `next build` runs there is no database, so the bundled mockup data is used; the
 * first refresh after deploy brings in the CMS content. Falls back to the bundled data when the CMS holds no article.
 * When the database cannot be read, a production server throws so the last good page stays (see cms-fallback.ts).
 */
export async function getArticles(): Promise<ArticleSummary[]> {
  if (isBuilding()) return bundledList();
  try {
    const all = await readList();
    if (all) return all;
  } catch (err) {
    fallBackOrThrow(err, "bundled articles");
  }
  return bundledList();
}

/** One article with its body, by slug. Same fallback rules as getArticles. */
export async function getArticle(id: string): Promise<ArticleDetail | undefined> {
  if (isBuilding()) return bundledArticle(id);
  try {
    const one = await readOne(id);
    if (one) return one;
    // Not published in the CMS: bundled articles stand in only while the CMS holds none at all.
    if (await readList()) return undefined;
  } catch (err) {
    fallBackOrThrow(err, "bundled articles");
  }
  return bundledArticle(id);
}

/** Ids known at build time, for static generation. Articles added later render on demand. */
export const bundledArticleIds = () => bundledNews().map((n) => n.id);
