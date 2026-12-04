"use client";
import { useRouter } from "next/navigation";
import { useRef, useState, type ReactNode } from "react";

export interface ListingItem {
  id: string;
  category?: string;
  region?: string;
  /** Plain text the search box looks in. */
  text: string;
  node: ReactNode;
}

const PER_PAGE = 9;

/** Lower case without accents, so "Viet Nam" finds "Việt Nam". */
const plain = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/gi, "d").toLowerCase();

/** Page numbers with gaps: 1 2 3 4 5 … 12. */
export function pageList(pages: number, current: number): Array<number | "gap"> {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
  if (current <= 4) return [1, 2, 3, 4, 5, "gap", pages];
  if (current >= pages - 3) return [1, "gap", pages - 4, pages - 3, pages - 2, pages - 1, pages];
  return [1, "gap", current - 1, current, current + 1, "gap", pages];
}

function Select({ label, all, options, value, onChange }: { label: string; all: string; options: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <label className="sv-filter__sel">
      <span className="sr-only">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">{all}</option>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </label>
  );
}

/**
 * A tab's articles: category, region and text filters over a grid of cards, nine a page, or a plain list of rows,
 * twelve a page. Everything comes rendered from the server; this only chooses what to show. A filter without choices
 * is left out.
 */
export function InsightListing({ items, categories = [], regions = [], rows = false, initialCategory = "", categoryPaths, noun = "articles" }: {
  items: ListingItem[]; categories?: string[]; regions?: string[]; rows?: boolean;
  /** The category a page opens with. */
  initialCategory?: string;
  /** When each category has a page of its own: where a choice goes ("" is all). The choice then opens that page. */
  categoryPaths?: Record<string, string>;
  /** What the search box and the empty message call the items. */
  noun?: string;
}) {
  const router = useRouter();
  const perPage = rows ? 12 : PER_PAGE;
  const [category, setCategory] = useState(initialCategory);
  const [region, setRegion] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const top = useRef<HTMLDivElement>(null);

  const words = plain(query).split(/\s+/).filter(Boolean);
  const hits = items.filter((i) =>
    (!category || i.category === category) && (!region || i.region === region) && words.every((w) => plain(i.text).includes(w)));
  const pages = Math.max(1, Math.ceil(hits.length / perPage));
  const current = Math.min(page, pages);
  const from = (current - 1) * perPage;
  const shown = new Set(hits.slice(from, from + perPage).map((i) => i.id));

  const filter = (set: (v: string) => void) => (v: string) => { set(v); setPage(1); };
  const turn = (p: number) => { setPage(p); top.current?.scrollIntoView({ block: "start" }); };

  return (
    <div className="sv-listing" ref={top}>
      <div className="sv-filter">
        {categories.length > 0 && <Select label="Category" all="All categories" options={categories} value={category} onChange={categoryPaths ? (v) => router.push(categoryPaths[v] ?? "/") : filter(setCategory)} />}
        {regions.length > 0 && <Select label="Region" all="All regions" options={regions} value={region} onChange={filter(setRegion)} />}
        <label className="sv-filter__q">
          <span className="sr-only">Search</span>
          <input type="search" placeholder={`Search ${noun}`} autoComplete="off" value={query} onChange={(e) => filter(setQuery)(e.target.value)} />
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
        </label>
      </div>
      <p className="sv-listing__count" aria-live="polite">
        {hits.length ? `Showing ${from + 1}-${from + shown.size} of ${hits.length}` : ""}
      </p>
      <div className={rows ? "sv-lgrid sv-lgrid--rows" : "sv-lgrid"}>
        {items.map((i) => <div key={i.id} hidden={!shown.has(i.id)}>{i.node}</div>)}
      </div>
      {!hits.length && <p className="sv-listing__empty">No {noun} match your search. Try another keyword or category.</p>}
      {pages > 1 && (
        <nav className="sv-pager" aria-label="Pagination">
          <button type="button" aria-label="Previous page" disabled={current === 1} onClick={() => turn(current - 1)}>‹</button>
          {pageList(pages, current).map((p, i) =>
            p === "gap"
              ? <span key={`gap-${i}`} aria-hidden="true">…</span>
              : <button key={p} type="button" aria-current={p === current ? "page" : undefined} onClick={() => turn(p)}>{p}</button>)}
          <button type="button" className="sv-pager__next" aria-label="Next page" disabled={current === pages} onClick={() => turn(current + 1)}>›</button>
        </nav>
      )}
    </div>
  );
}
