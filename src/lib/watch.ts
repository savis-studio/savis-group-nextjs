import "server-only";
import type { ProductFilm } from "@/data/films";
import { getProducts, pillarById, useCasesOfIndustry } from "@/lib/content";
import { productFilms } from "@/lib/films-server";

/**
 * The product videos behind a page, as in the mockup's "Watch" strip: the first eight keys that have a video, shown in
 * the order of the film list, each captioned with its pillar.
 */
export function watchFilms(keys: string[]): ProductFilm[] {
  const all = productFilms();
  const withFilm = new Set<string | undefined>(all.map((f) => f.product));
  const chosen = new Set<string | undefined>([...new Set(keys)].filter((k) => withFilm.has(k)).slice(0, 8));
  return all.filter((f) => chosen.has(f.product)).map((f) => ({ ...f, text: pillarById(f.pillar ?? "")?.name ?? f.text }));
}

/** Products of the use cases that serve an industry. */
export const industryProductKeys = (industry: string) =>
  useCasesOfIndustry(industry).flatMap((u) => u.products.filter((s): s is string => typeof s === "string"));

/** What an article is about, in the mockup's words: product names that appear in the text, otherwise a topic guess. */
const TOPICS: Array<[RegExp, string[]]> = [
  [/wallet|eudi/, ["digital-id-wallet", "national-eid-trust"]],
  [/sign|qtsp|eidas/, ["remote-signing", "trustca-timestamp"]],
  [/deepfake|liveness|biometric|face/, ["liveness-deepfake", "trustonboard"]],
  [/payment|bank|psd|qr/, ["open-banking-suite", "3d-secure"]],
  [/quantum|pqc/, ["quantum-safe-gateway", "sam-appliance"]],
  [/attack|cyber|breach/, ["savis-soc", "zero-trust-gateway"]],
  [/id\b|identity/, ["national-eid-trust", "trustonboard"]],
];

export function articleProductKeys(text: string): string[] {
  const t = text.toLowerCase();
  const withFilm = new Set(productFilms().map((f) => f.product));
  const named = getProducts()
    .filter((p) => withFilm.has(p.slug) && t.includes(p.name.toLowerCase().replace(/^savis\s+/, "")))
    .map((p) => p.slug)
    .slice(0, 6);
  if (named.length) return named;
  return TOPICS.find(([rx]) => rx.test(t))?.[1] ?? [];
}

/** Plain text of an article body, bundled HTML or CMS rich text, for the product match above. */
export function plainText(html: string | undefined, body: unknown): string {
  if (html) return html.replace(/<[^>]*>/g, " ");
  const out: string[] = [];
  const walk = (n: unknown) => {
    if (!n || typeof n !== "object") return;
    const o = n as { text?: unknown; children?: unknown[]; root?: unknown };
    if (typeof o.text === "string") out.push(o.text);
    o.children?.forEach(walk);
    if (o.root) walk(o.root);
  };
  walk(body);
  return out.join(" ");
}
