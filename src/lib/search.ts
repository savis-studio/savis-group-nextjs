/** Site search: entry shape and the scoring used by both the overlay (in the browser) and the /search page (on the server). */
export interface SearchEntry {
  /** Title. */
  t: string;
  /** Path. */
  u: string;
  /** Kind, shown as the group heading. */
  k: string;
  /** Short summary. */
  s: string;
  /** Extra keywords (tags, client, country, product names), searched but not shown. */
  x?: string;
}

/** Group order in the results. */
export const KIND_ORDER = ["Solution", "Product", "Use case", "Industry", "Customer story", "Report", "Whitepaper", "Insight", "News", "Press", "Job", "Page"];

/** Lower case, accents removed (so "dinh danh" finds "định danh"), punctuation to spaces. */
export const fold = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d").replace(/[^\p{L}\p{N}]+/gu, " ").trim();

/** As `fold`, but "+" and "#" after a letter or digit stay part of the word, so "C++" and "C#" are not just "c". */
const foldWords = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d")
    .replace(/[^\p{L}\p{N}+#]+/gu, " ").replace(/(^|[^\p{L}\p{N}+#])[+#]+/gu, "$1 ").replace(/\s+/g, " ").trim();

/**
 * The content is in English: common Vietnamese terms (accents already removed) are read as their English word. Longer
 * phrases come first, so "ngan hang mo" is open banking before "ngan hang" is a bank.
 */
const VI_TERMS: Array<[string, string]> = ([
  ["ha tang khoa cong khai", "pki"], ["chu ky dien tu", "signature"], ["chu ky so", "signature"], ["chu ky", "signature"], ["ky so", "signature"],
  ["dinh danh dien tu", "identity"], ["dinh danh so", "identity"], ["dinh danh", "identity"], ["xac minh danh tinh", "identity"],
  ["xac thuc", "authentication"], ["chung thu so", "certificate"], ["chung thu", "certificate"], ["can cuoc", "eid"],
  ["sinh trac hoc", "biometric"], ["khuon mat", "face"], ["vi dien tu", "wallet"], ["vi so", "wallet"],
  ["an ninh mang", "security"], ["an toan thong tin", "security"], ["bao mat", "security"], ["ma hoa", "encryption"],
  ["hau luong tu", "post quantum"], ["luong tu", "quantum"], ["tri tue nhan tao", "ai"], ["du lieu", "data"],
  ["ngan hang mo", "open banking"], ["ngan hang", "bank"], ["tai chinh", "financ"], ["thanh toan", "payment"],
  ["gian lan", "fraud"], ["chinh phu dien tu", "government"], ["chinh phu so", "government"], ["chinh phu", "government"],
  ["hoa don dien tu", "invoice"], ["hop dong dien tu", "contract"], ["giai phap", "solution"], ["san pham", "product"],
  ["tin tuc", "news"], ["tuyen dung", "careers"], ["doi tac", "partner"], ["lien he", "contact"],
] as Array<[string, string]>).sort((a, b) => b[0].length - a[0].length);

/** The words of a query, with Vietnamese terms read in English. */
function queryTerms(query: string): string[] {
  let q = ` ${foldWords(query)} `;
  for (const [vi, en] of VI_TERMS) q = q.split(` ${vi} `).join(` ${en} `);
  return q.split(" ").filter(Boolean);
}

const prepared = new WeakMap<SearchEntry, { t: string; s: string; x: string }>();
const fields = (e: SearchEntry) => {
  let f = prepared.get(e);
  if (!f) prepared.set(e, (f = { t: foldWords(e.t), s: foldWords(e.s), x: foldWords(e.x ?? "") }));
  return f;
};

/**
 * Every query word must appear somewhere; title hits count most, then keywords, then the summary. Single letters and
 * digits are left out when the query has longer words, and otherwise only match a whole word of a title: "a" would
 * else match nearly everything.
 */
export function search(entries: SearchEntry[], query: string, limit = 30): SearchEntry[] {
  const words = queryTerms(query);
  const long = words.filter((w) => w.length > 1);
  const terms = long.length ? long : words;
  if (terms.length === 0) return [];
  const scored: Array<[number, SearchEntry]> = [];
  for (const e of entries) {
    const f = fields(e);
    const titleWords = f.t.split(" ");
    let score = 0;
    let ok = true;
    for (const term of terms) {
      let s = 0;
      if (titleWords.includes(term)) s = 10;
      else if (term.length === 1) s = 0;
      else if (titleWords.some((w) => w.startsWith(term))) s = 8;
      else if (f.t.includes(term)) s = 6;
      else if (f.x.includes(term)) s = 4;
      else if (f.s.includes(term)) s = 2;
      if (s === 0) { ok = false; break; }
      score += s;
    }
    if (!ok) continue;
    if (f.t === terms.join(" ")) score += 20;
    else if (f.t.startsWith(terms.join(" "))) score += 8;
    scored.push([score, e]);
  }
  return scored.sort((a, b) => b[0] - a[0] || a[1].t.localeCompare(b[1].t)).slice(0, limit).map(([, e]) => e);
}

/** Groups results by kind, in display order. */
export function groupResults(results: SearchEntry[]): Array<[kind: string, items: SearchEntry[]]> {
  const by = new Map<string, SearchEntry[]>();
  for (const r of results) by.set(r.k, [...(by.get(r.k) ?? []), r]);
  return [...by.entries()].sort((a, b) => (KIND_ORDER.indexOf(a[0]) + 100) % 100 - (KIND_ORDER.indexOf(b[0]) + 100) % 100);
}
