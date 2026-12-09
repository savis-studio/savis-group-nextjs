/**
 * Tells a Microsoft Teams channel that an article draft waits for review. Off unless TEAMS_WEBHOOK_URL holds the address
 * of a Teams workflow that posts a received card ("When a Teams webhook request is received"). The address contains the
 * workflow's key, so it is never written to a log.
 */
import { categoryLabel } from "./insight-categories";

/**
 * "new": a new article saved as a draft. "revision": an assistant saved a draft over a published article.
 * "published": an assistant with the Publish directly key put a new or draft article live. "updated": it changed a live one.
 */
export type DraftEvent = "new" | "revision" | "published" | "updated";

export function draftEvent(operation: string, status: unknown, previousStatus: unknown, byAssistant: boolean): DraftEvent | null {
  // People publishing in the admin panel stay quiet; an assistant going live without review is always announced.
  if (status === "published") {
    if (!byAssistant) return null;
    if (operation === "create") return "published";
    return operation === "update" ? (previousStatus === "published" ? "updated" : "published") : null;
  }
  if (status !== "draft") return null;
  if (operation === "create") return "new";
  // Only the first draft over the published article counts, so later saves of the same draft stay quiet.
  if (operation === "update" && byAssistant && previousStatus === "published") return "revision";
  return null;
}

export interface DraftNotice {
  event: DraftEvent;
  title: string;
  summary: string;
  type: string;
  category: string;
  author: string;
  /** The article in the admin panel. */
  url: string;
}

const clip = (s: string, max: number) => {
  const text = s.replace(/\s+/g, " ").trim();
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
};

/** Plain text: unlike TextBlock, a TextRun reads no Markdown, so words from an article cannot become a link. */
const words = (text: string, style: Record<string, unknown> = {}) => ({ type: "RichTextBlock", inlines: [{ type: "TextRun", text, ...style }] });

const HEADLINE: Record<DraftEvent, string> = {
  new: "Bản nháp mới chờ duyệt",
  revision: "AI sửa một bài đã đăng: bản nháp chờ duyệt",
  published: "AI đã đăng bài lên website, không qua duyệt",
  updated: "AI đã sửa một bài đang đăng, thay đổi lên website ngay",
};

export function draftCard(n: DraftNotice) {
  const section = categoryLabel(n.type);
  const lines = [
    words(HEADLINE[n.event], { weight: "Bolder", color: n.event === "published" || n.event === "updated" ? "Attention" : "Accent" }),
    words(clip(n.title, 200) || "(chưa có tiêu đề)", { weight: "Bolder", size: "Medium" }),
    words(clip([section, n.category, n.author].filter(Boolean).join(" · "), 200), { isSubtle: true }),
    ...(n.summary.trim() ? [words(clip(n.summary, 400))] : []),
  ];
  return {
    type: "message",
    attachments: [{
      contentType: "application/vnd.microsoft.card.adaptive",
      contentUrl: null,
      content: {
        $schema: "http://adaptivecards.io/schemas/adaptive-card.json",
        type: "AdaptiveCard",
        version: "1.4",
        body: lines,
        actions: [{ type: "Action.OpenUrl", title: "Mở trong admin", url: n.url }],
      },
    }],
  };
}

/** The configured address: https, or plain http to this machine for testing. Undefined when unset or unusable. */
export function teamsWebhook(value = process.env.TEAMS_WEBHOOK_URL): string | undefined {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    if (url.protocol === "https:" || (url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname))) return value;
  } catch {
    /* reported below without repeating the value */
  }
  console.warn("TEAMS_WEBHOOK_URL is not an https address; no Teams notice is sent.");
  return undefined;
}

/** Never throws: a failed notice must not affect the article that was saved. */
export async function postToTeams(webhook: string, card: unknown): Promise<void> {
  try {
    const res = await fetch(webhook, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(card), signal: AbortSignal.timeout(10_000) });
    if (!res.ok) console.warn(`Teams notice failed: HTTP ${res.status}`);
  } catch (err) {
    console.warn("Teams notice failed:", err instanceof Error ? err.name : "unknown error");
  }
}
