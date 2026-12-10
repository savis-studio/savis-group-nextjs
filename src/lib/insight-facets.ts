import news from "@/data/mockup/news.json";
import { NEWS_TOPICS as CATEGORY_TOPICS, NEWS_TOPIC_RULES } from "./insight-categories";
import type { ArticleSummary } from "./insights";

/**
 * Topic and region of a news item, for the filters on the News and Regulation tabs. The CMS holds neither, so this
 * follows the mockup: the value recorded for an imported article, otherwise keyword rules over title, summary and tags.
 */
const REGULATION_TOPIC = "Regulation & Policy";
const TOPIC_RULES: Array<[topic: string, words: RegExp]> = [
  [REGULATION_TOPIC, /regulat|decree|circular|\bbill\b|policy|\blaw\b|directive|duty of care/i],
  ...NEWS_TOPIC_RULES,
];
/** A recorded topic in the spelling of the lists, whatever its capitalization. */
const canonical = (t?: string) => [REGULATION_TOPIC, ...CATEGORY_TOPICS].find((c) => c.toLowerCase() === (t ?? "").toLowerCase());
const VIETNAM = /viet\s?nam|vneid|\bsbv\b|state bank of viet|decree|circular|bac ninh|hanoi|napas/i;

export const NEWS_TOPICS = TOPIC_RULES.map(([topic]) => topic);
export const NEWS_REGIONS = ["Vietnam", "International"];

const recorded = new Map(
  (news as Array<{ id: string; cat?: string; topic?: string; region?: string }>).map((n) => [n.id, n]),
);

export function newsFacets(n: ArticleSummary): { topic: string; region: string } {
  const known = recorded.get(n.id);
  const text = [n.title, n.sum, n.tags.join(" ")].join(" ");
  return {
    // News carries its topic in the CMS; the other tabs follow the mockup's record, then the keyword rules.
    topic: (n.type === "news" ? canonical(n.cat) : undefined) ?? canonical(known?.topic) ?? TOPIC_RULES.find(([, words]) => words.test(text))![0],
    region: known?.region ?? (VIETNAM.test(text) ? "Vietnam" : "International"),
  };
}

/** Whether a news item is about regulation, as the mockup decides it: filed as Regulation, or on that topic. */
export const isRegulatory = (n: ArticleSummary) => recorded.get(n.id)?.cat === "Regulation" || newsFacets(n).topic === REGULATION_TOPIC;
