/** Which illustration and colour each kind of card gets. Rules ported from the design mockup (NW_*, UC_ICON, CS_TH). */
import { pillarBySlug } from "./content";
import { vxArt } from "./vx-art";

export interface ThumbSpec {
  /** Colour family: identity, cyber, gov, finance, ai. */
  cls: string;
  /** Illustration key understood by vxArt. */
  icon: string;
  /** Seed label: "~id" for no caption, "caption|id" for a caption drawn in the art. */
  lbl?: string;
  /** Small label at the bottom left. */
  left?: string;
  /** No words drawn inside the art (article cards). */
  plain?: boolean;
}

/** An illustration without the words drawn in it. */
export const stripWords = (art: string) => art.replace(/<text\b[\s\S]*?<\/text>/g, "");

/** The illustration markup of a card. */
export function thumbArt(spec: ThumbSpec): string {
  const art = vxArt(spec.icon, undefined, undefined, spec.lbl);
  return spec.plain ? stripWords(art) : art;
}

export { vxArt };

/** Icon for a use case, product or case study, picked from its id and name. */
export function ucIcon(id: string, name: string, pillar: string): string {
  const t = `${id} ${name}`.toLowerCase();
  const rules: Array<[RegExp, string]> = [
    [/quantum|pqc|crypto-agil/, "shield"], [/pay|card|3ds|token|merchant|transaction|tap/, "card"],
    [/sign|contract|seal|invoice/, "sign"], [/open-bank|api|consent|tpp/, "api"], [/wallet|mdl|licen/, "wallet"],
    [/face|biometric|palm|finger|liveness|deepfake|abis|dedup/, "face"], [/border|travel|egate|airport/, "border"],
    [/public|gov|citizen|service|lgsp|tax/, "gov"], [/passkey|password|sca|otp|login|auth|access/, "key"],
    [/ai|data|analytics|media|content/, "chip"], [/id|identity|onboard|kyc|eid/, "id"],
  ];
  for (const [re, k] of rules) if (re.test(t)) return k;
  return pillar === "cyber" ? "shield" : pillar === "finance" ? "card" : pillar === "gov" ? "gov" : pillar === "ai" ? "chip" : "id";
}

const NW_SC: Record<string, string> = {
  globe: "border", finance: "card", transit: "bus", gov: "gov", sign: "sign", dip: "wallet", abis: "face", kiosk: "id",
  quantum: "shield", identity: "id", eco: "chip", wallet: "wallet", verify: "face", token: "key", audit: "law", kyc: "face",
  omni: "api", pay: "card", bank: "bank",
};
const NW_PR: Record<string, string> = { Award: "mega", Corporate: "border", Event: "gov", Partnership: "api" };

export function newsThumb(n: { id: string; type: string; cat: string; scene?: string | null }): ThumbSpec {
  const icon =
    (n.scene && NW_SC[n.scene]) ||
    (n.type === "press" ? NW_PR[n.cat] || "mega"
      : n.type === "case-study" ? "sign"
      : n.type === "regulation" ? "law"
      : n.type === "insight" ? "bulb"
      : "news");
  const cls = n.type === "press" || n.type === "case-study" ? "ai" : n.type === "regulation" ? "gov" : n.type === "insight" ? "identity" : "cyber";
  return { cls, icon, lbl: `~${n.id}`, left: n.cat, plain: true };
}

const CS_TH: Record<string, string> = { national: "identity", bankca: "cyber", openbanking: "finance", govdigital: "gov", security: "ai", onboarding: "identity", signing: "finance" };
const CASE_CAT_ICON: Record<string, string> = { national: "root", bankca: "key", signing: "sign", onboarding: "face", openbanking: "api", security: "shield", govdigital: "gov" };

export function caseThumb(c: { id: string; cat: string; client: string; title: string; country?: string }): ThumbSpec {
  const ic = ucIcon(c.id, c.title, "");
  const icon = c.cat === "national" || c.cat === "bankca" ? "root" : ic === "id" && CASE_CAT_ICON[c.cat] ? CASE_CAT_ICON[c.cat] : ic;
  return { cls: CS_TH[c.cat] ?? "identity", icon, lbl: `${c.client}|${c.id}`, left: c.country };
}

export function useCaseThumb(u: { id: string; name: string; pillar: string }, left?: string): ThumbSpec {
  return { cls: u.pillar, icon: ucIcon(u.id, u.name, u.pillar), lbl: u.id, left };
}

export function productThumb(p: { slug: string; name: string; pillar: string }): ThumbSpec {
  // Products carry the long pillar slug; the colour family and icon rules use the short id.
  const pillar = pillarBySlug(p.pillar)?.id ?? p.pillar;
  return { cls: pillar, icon: ucIcon(p.slug, p.name, pillar), lbl: p.slug };
}

/** Industry cards: icon, caption and palette by sector name. */
const IM: Array<[RegExp, string, string, string]> = [
  [/government|public sector/i, "gov", "Government", "indigo"], [/banking|financial services|insurance/i, "card", "Banking", "teal"],
  [/payments|fintech/i, "wallet", "Payments", "cyan"], [/trust service|\bcas?\b/i, "root", "Trust services", "blue"],
  [/telecom/i, "iot", "Telecom", "emerald"], [/enterprise/i, "shield", "Enterprise", "violet"],
  [/media|broadcast/i, "news", "Media", "magenta"], [/retail|ecommerce/i, "wallet", "Retail", "coral"],
  [/education/i, "people", "Education", "amber"], [/health/i, "heart", "Healthcare", "coral"],
  [/energy|utilit/i, "bulb", "Energy", "emerald"], [/automotive|mobility/i, "bus", "Mobility", "indigo"],
  [/transport|logistic/i, "bus", "Logistics", "teal"],
];
export function industryThumb(name: string, index: number): { icon: string; tag: string; tone: string; seed: number } {
  const m = IM.find((x) => x[0].test(name)) ?? [/./, "shield", "", "blue"];
  return { icon: m[1], tag: m[2], tone: m[3], seed: index * 7 + 3 };
}

/** Illustration for each solution pillar. */
export const PILLAR_ICON: Record<string, string> = { identity: "face", cyber: "shield", gov: "gov", finance: "root", ai: "chip" };

/** Art, colour and tag the mockup gives a card that has no picture (`pick` and `vxCards`), chosen from its heading and then its text. */
const CARD_ART: Array<[RegExp, string, string, string]> = [
  [/quantum|\bpqc\b|post-quantum|crypto.?agil/i, "chip", "magenta", "Quantum-safe"],
  [/\bai\b|artificial intelligence|machine learning|\bnlp\b|vision|inference|semiconductor|deepfake/i, "ai", "violet", "AI"],
  [/\biot\b|edge|sensor|gateway box|receiver/i, "iot", "emerald", "IoT"],
  [/wallet/i, "wallet", "cyan", "Digital wallet"],
  [/sign|seal|contract|qtsa|timestamp|paperless/i, "sign", "blue", "Signing"],
  [/\bpki\b|root ca|certificate authorit|\bca\b|hsm|key manag/i, "root", "indigo", "PKI"],
  [/regulat|\blaw\b|decree|circular|policy|directive|bill\b|compliance|audit|readiness|certif|\biso\b|webtrust|integrity|ethic|anti-corruption/i, "law", "amber", "Compliance"],
  [/identity|\beid\b|vneid|\bkyc\b|onboard|biometric|face|liveness|passkey|fido|authenticat|login/i, "face", "blue", "Identity"],
  [/payment|bank|fapi|\bcard\b|open finance|open banking|fintech|3-d secure|transaction|insur/i, "card", "teal", "Finance"],
  [/government|ministr|commune|province|city|public service|citizen|one-stop|e-gov/i, "gov", "indigo", "Government"],
  [/attack|fraud|cyber|\bsoc\b|zero trust|threat|breach|security|protect/i, "shield", "cyan", "Security"],
  [/transport|mobility|automotive|vehicle|logistic|transit|car\b/i, "bus", "emerald", "Mobility"],
  [/award|event|press|partnership|anniversar|turns \d|announce|launch/i, "mega", "coral", "News"],
  [/learn|grow|training|career path|mentor|develop/i, "growth", "emerald", "Growth"],
  [/recognition|award|honour|prize/i, "award", "amber", "Recognition"],
  [/well-being|wellbeing|health care|care day|benefit/i, "heart", "coral", "Well-being"],
  [/people|team|culture|career|learn|benefit|grow|hiring|join|s-ers|well-being|wellbeing|family|together|recognition|award/i, "people", "coral", "People"],
  [/health|hospital|patient|education|universit|school|student/i, "gov", "emerald", "Public services"],
  [/data|archive|document|\bocr\b|analytic|media|broadcast|report/i, "news", "violet", "Data"],
  [/europe|\beu\b|global|cross-border|international|country|asia|pacific|africa|americas|middle east/i, "border", "cyan", "Global"],
  [/environment|planet|carbon|energy|utilit|sustainab|climate/i, "bulb", "emerald", "Sustainability"],
];
const CARD_ALT: Record<string, string[]> = { face: ["face", "id"], card: ["card", "api", "bank"], shield: ["shield", "key"], law: ["law", "law"], gov: ["gov", "gov"] };
const CARD_PAL = ["blue", "teal", "violet", "coral", "indigo", "amber", "cyan", "emerald", "magenta"];
export const hashSeed = (x: string) => { let h = 7; for (const c of x) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
export interface CardArt { art: string; pal: string; tag: string }

/** Cards that link to a pillar page take the pillar's art, colour and tag (the mockup's `BYP`). */
const PILLAR_CARD_ART: Record<string, [art: string, pal: string, tag: string]> = {
  identity: ["face", "blue", "Identity"], cyber: ["shield", "cyan", "Security"], gov: ["gov", "indigo", "Government"],
  finance: ["card", "teal", "Finance"], ai: ["ai", "violet", "AI & data"],
};

/** Cards of one row: the same colour never repeats on neighbours, as the mockup does. `index` is the card's place on the page. */
export function pickCardArt(heading: string, text: string, index: number, prev?: CardArt, pillar?: string): CardArt {
  const seed = hashSeed(heading + index);
  const byPillar = pillar ? PILLAR_CARD_ART[pillar] : undefined;
  const hit = (byPillar && ([/(?:)/, ...byPillar] as const)) ?? CARD_ART.find((r) => r[0].test(heading)) ?? CARD_ART.find((r) => r[0].test(text));
  const alt = hit && CARD_ALT[hit[1]];
  let k: CardArt = hit
    ? { art: alt ? alt[seed % alt.length] : hit[1], pal: hit[2], tag: hit[3] }
    : { art: ["bulb", "news", "border", "mega"][seed % 4], pal: CARD_PAL[seed % CARD_PAL.length], tag: "" };
  if (prev && prev.pal === k.pal && prev.art === k.art) { const a = CARD_ALT[k.art] ?? [k.art]; k = { ...k, art: a[(seed + 1) % a.length] }; }
  if (prev && prev.pal === k.pal) k = { ...k, pal: CARD_PAL[(CARD_PAL.indexOf(k.pal) + 1 + (seed % 3)) % CARD_PAL.length] };
  return k;
}

/** The banner the mockup drew for the i-th card of a section of a product page (art, seed, colour, tag), harvested from its rendering. */
import productCards from "@/data/mockup/product-cards.json";
export interface CardBanner { art: string; seed: number; pal: string; tag: string }
export function productCardBanner(slug: string, section: string, i: number, heading?: string): CardBanner | undefined {
  const rows = (productCards as unknown as Record<string, Array<[string, string, string, number, string, string]>>)[slug]?.filter((r) => r[0] === section);
  const r = heading ? rows?.find((x) => x[1] === heading) : rows?.[i];
  return r && { art: r[2], seed: r[3], pal: r[4], tag: r[5] };
}

/**
 * Banners of the picture-less cards of a page, in page order, as the mockup's `vxCards` draws them: `pillar` for a card
 * that links to a pillar page, otherwise the art comes from the heading and then the text.
 */
export function cardBanners(cards: Array<{ heading: string; text: string; pillar?: string }>): CardBanner[] {
  let prev: CardArt | undefined;
  return cards.map((c, i) => {
    const k = pickCardArt(c.heading, c.text, i, prev, c.pillar);
    prev = k;
    return { ...k, seed: hashSeed(c.heading + i) };
  });
}
