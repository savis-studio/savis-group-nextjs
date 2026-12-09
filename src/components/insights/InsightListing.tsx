"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";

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

function Select({ label, all, options, value, onChange, jump }: { label: string; all: string; options: string[]; value: string; onChange: (v: string) => void; jump?: { label: string; href: string } }) {
  return (
    <label className="sv-filter__sel">
      <span className="sr-only">{label}</span>
      <select value={value} onChange={(e) => { if (jump && e.target.value === "__jump") { window.location.hash = jump.href; return; } onChange(e.target.value); }}>
        <option value="">{all}</option>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
        {jump && <option value="__jump">{jump.label}</option>}
      </select>
    </label>
  );
}

interface Filters { category: string; region: string; query: string; page: number }
const NONE: Filters = { category: "", region: "", query: "", page: 1 };

/** The filters and page kept in the query string (?category=…&region=…&q=…&page=2), so Back from an article restores them. */
function readFilters(categories: string[], regions: string[]): Filters {
  const p = new URLSearchParams(window.location.search);
  const category = p.get("category") ?? "";
  const region = p.get("region") ?? "";
  const page = Number.parseInt(p.get("page") ?? "", 10);
  return {
    category: categories.includes(category) ? category : "",
    region: regions.includes(region) ? region : "",
    query: (p.get("q") ?? "").slice(0, 120),
    page: Number.isFinite(page) && page > 1 ? page : 1,
  };
}

function writeFilters(f: Filters) {
  const url = new URL(window.location.href);
  const set = (k: string, v: string) => { if (v) url.searchParams.set(k, v); else url.searchParams.delete(k); };
  set("category", f.category);
  set("region", f.region);
  set("q", f.query);
  set("page", f.page > 1 ? String(f.page) : "");
  if (url.href !== window.location.href) window.history.replaceState(null, "", url.pathname + url.search + url.hash);
}

/**
 * A tab's articles: category, region and text filters over a grid of cards, nine a page, or a plain list of rows,
 * twelve a page. Everything comes rendered from the server; this only chooses what to show. A filter without choices
 * is left out. The filters and page are kept in the query string as well; `view` is the /insights tab (URL hash) the
 * listing belongs to, so only the listing on show reads and writes them.
 */
export function InsightListing({ items, categories = [], regions = [], rows = false, searchLabel = "Search articles", emptyLabel = "No articles match your search. Try another keyword or category.", jump, banded = false, view }: { items: ListingItem[]; categories?: string[]; regions?: string[]; rows?: boolean; searchLabel?: string; emptyLabel?: string; jump?: { label: string; href: string }; banded?: boolean; view?: string }) {
  const perPage = rows ? 12 : PER_PAGE;
  const [{ category, region, query, page }, setFilters] = useState<Filters>(NONE);
  const top = useRef<HTMLDivElement>(null);

  // Restore what the URL holds after hydration and when history moves (Back from an article mounts the page again).
  const owns = () => view === undefined || window.location.hash.slice(1) === view;
  const catKey = categories.join("|"), regionKey = regions.join("|");
  useEffect(() => {
    const read = () => { if (view === undefined || window.location.hash.slice(1) === view) setFilters(readFilters(catKey ? catKey.split("|") : [], regionKey ? regionKey.split("|") : [])); };
    read();
    window.addEventListener("popstate", read);
    window.addEventListener("hashchange", read);
    return () => { window.removeEventListener("popstate", read); window.removeEventListener("hashchange", read); };
  }, [view, catKey, regionKey]);

  const change = (next: Partial<Filters>) => {
    const f = { category, region, query, page, ...next };
    setFilters(f);
    if (owns()) writeFilters(f);
  };

  const words = plain(query).split(/\s+/).filter(Boolean);
  const hits = items.filter((i) =>
    (!category || i.category === category) && (!region || i.region === region) && words.every((w) => plain(i.text).includes(w)));
  const pages = Math.max(1, Math.ceil(hits.length / perPage));
  const current = Math.min(page, pages);
  const from = (current - 1) * perPage;
  const shown = new Set(hits.slice(from, from + perPage).map((i) => i.id));

  const filter = (key: "category" | "region" | "query") => (v: string) => change({ [key]: v, page: 1 });
  const turn = (p: number) => { change({ page: p }); top.current?.scrollIntoView({ block: "start" }); };

  const filterBar = (
    <div className="sv-filter">
      {categories.length > 0 && <Select label="Category" all="All categories" options={categories} value={category} onChange={filter("category")} jump={jump} />}
      {regions.length > 0 && <Select label="Region" all="All regions" options={regions} value={region} onChange={filter("region")} />}
      <label className="sv-filter__q">
        <span className="sr-only">Search</span>
        <input type="search" placeholder={searchLabel} autoComplete="off" value={query} onChange={(e) => filter("query")(e.target.value)} />
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
      </label>
    </div>
  );
  const body = (
    <>
      <p className="sv-listing__count" aria-live="polite">
        {hits.length ? `Showing ${from + 1}-${from + shown.size} of ${hits.length}` : ""}
      </p>
      <div className={rows ? "sv-lgrid sv-lgrid--rows" : "sv-lgrid"}>
        {items.map((i) => <div key={i.id} hidden={!shown.has(i.id)}>{i.node}</div>)}
      </div>
      {!hits.length && <p className="sv-listing__empty">{emptyLabel}</p>}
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
    </>
  );
  if (banded) {
    return (
      <div className="sv-listing" ref={top}>
        <div className="sv-listing__band"><div className="sv-wrap">{filterBar}</div></div>
        <section className="sv-section sv-listing__body"><div className="sv-wrap">{body}</div></section>
      </div>
    );
  }
  return (
    <div className="sv-listing" ref={top}>
      {filterBar}
      {body}
    </div>
  );
}
