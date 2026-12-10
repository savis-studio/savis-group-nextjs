/**
 * How an article is filed. The Category (stored in `type`) decides the tab of /insights; the Topic (stored in `cat`) is
 * a finer label that only News and Press Releases have. A card shows the Topic, or the Category when there is none.
 */
export const NEWS_TOPICS = ["Digital identity & trust", "Digital government", "Cybersecurity & Quantum-safe", "Payments & Open Finance"];
export const PRESS_TOPICS = ["Award", "Partnership", "Event", "Corporate"];

/** In the order the admin lists them. */
export const INSIGHT_SECTIONS = [
  { value: "news", label: "News", topics: NEWS_TOPICS },
  { value: "press", label: "Press Releases", topics: PRESS_TOPICS },
  { value: "insight", label: "Blog", topics: [] as string[] },
  { value: "regulation", label: "Regulation & Policy", topics: [] as string[] },
  { value: "case-study", label: "Case Studies", topics: [] as string[] },
  { value: "bulletin", label: "Tech Bulletins", topics: [] as string[] },
];

export const topicsOf = (category: unknown): string[] => INSIGHT_SECTIONS.find((s) => s.value === category)?.topics ?? [];
export const categoryLabel = (category: unknown): string => INSIGHT_SECTIONS.find((s) => s.value === category)?.label ?? String(category ?? "");

/** True, or the message shown under the field in the admin and returned by the API. */
export function validateTopic(value: unknown, category: unknown): true | string {
  const found = INSIGHT_SECTIONS.find((s) => s.value === category);
  if (!found) return "Choose a category first.";
  const topic = typeof value === "string" ? value : "";
  if (found.topics.length === 0) return topic === "" ? true : `${found.label} has no topics: leave Topic empty.`;
  if (found.topics.includes(topic)) return true;
  return `Choose a topic of ${found.label}: ${found.topics.join(", ")}.`;
}

/** Keyword rules for the topic of a news article that does not record one, most specific first. */
export const NEWS_TOPIC_RULES: Array<[topic: string, words: RegExp]> = [
  ["Payments & Open Finance", /payment|bank|psd3|psr|open finance|open banking|\bqr\b|euro|card|wallet pay|transaction/i],
  ["Cybersecurity & Quantum-safe", /cyber|attack|breach|deepfake|injection|quantum|pqc|fraud|zero trust/i],
  ["Digital government", /government|public service|e-gov|egov|civil regist|voter|census|myid|nzbn|epuap/i],
  ["Digital identity & trust", /./],
];

/** Tech Bulletins start on this day, like the mockup; news without sources and any news before it stays under News. */
export const BULLETINS_FROM = "2026-11-03";

/**
 * The Category and Topic for an article recorded the old way (a section of blog, news or press and a free category),
 * as in the bundled mockup data. The database migrations 20261202 and 20261210 apply the same rules.
 */
export function fileArticle(a: { type: string; cat: string; iso?: string; sources?: unknown[]; topic?: string; text?: string }): { type: string; cat: string } {
  if (a.type === "news") {
    if (a.iso && a.iso >= BULLETINS_FROM && (a.sources?.length ?? 0) > 0) return { type: "bulletin", cat: "" };
    if (a.cat === "Regulation") return { type: "regulation", cat: "" };
    const recorded = NEWS_TOPICS.find((t) => t.toLowerCase() === (a.topic ?? "").toLowerCase());
    return { type: "news", cat: recorded ?? NEWS_TOPIC_RULES.find(([, words]) => words.test(a.text ?? ""))![0] };
  }
  if (a.type === "press") {
    if (a.cat === "Case study") return { type: "case-study", cat: "" };
    return { type: "press", cat: PRESS_TOPICS.includes(a.cat) ? a.cat : "Corporate" };
  }
  return { type: "insight", cat: "" };
}
