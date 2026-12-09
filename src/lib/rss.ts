import { categoryLabel } from "./insight-categories";
import type { ArticleSummary } from "./insights";
import { SITE_NAME, absoluteUrl } from "./site";

const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const rfc822 = (iso: string) => new Date(`${iso}T00:00:00Z`).toUTCString();

export const FEED_PATH = "/insights/rss.xml";
export const FEED_LIMIT = 50;

/** RSS 2.0 feed of the newest dated articles. */
export function buildRss(articles: ArticleSummary[]): string {
  const dated = articles
    .filter((a): a is ArticleSummary & { iso: string } => Boolean(a.iso))
    .sort((a, b) => b.iso.localeCompare(a.iso))
    .slice(0, FEED_LIMIT);
  const items = dated.map((a) => {
    const link = absoluteUrl(`/insights/${a.id}`);
    return [
      "    <item>",
      `      <title>${escape(a.title)}</title>`,
      `      <link>${link}</link>`,
      `      <guid isPermaLink="true">${link}</guid>`,
      `      <pubDate>${rfc822(a.iso)}</pubDate>`,
      `      <category>${escape(categoryLabel(a.type))}</category>`,
      `      <description>${escape(a.sum)}</description>`,
      "    </item>",
    ].join("\n");
  });
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    `    <title>${SITE_NAME} Insights &amp; News</title>`,
    `    <link>${absoluteUrl("/insights")}</link>`,
    `    <atom:link href="${absoluteUrl(FEED_PATH)}" rel="self" type="application/rss+xml"/>`,
    "    <description>News, press releases, regulation updates, expert analysis and daily tech bulletins on digital identity, trust services and fraud prevention.</description>",
    "    <language>en</language>",
    ...(dated[0] ? [`    <lastBuildDate>${rfc822(dated[0].iso)}</lastBuildDate>`] : []),
    ...items,
    "  </channel>",
    "</rss>",
    "",
  ].join("\n");
}

