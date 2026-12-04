"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export interface HubChip {
  id: string;
  label: string;
  count?: number;
  /** A chip with a link jumps to a section instead of filtering. */
  href?: string;
}

/**
 * Filter chips for the use case and customer hubs. Everything is rendered by the server; the chips only hide what does not
 * match. Mark a filterable block with `data-hf-g="<chip id>"`, a "View all" button with `data-hf-go="<chip id>"` and a card
 * that only shows once a chip is chosen (beyond the first few of a group) with `data-hf-x`.
 */
export function HubFilter({ chips, label, children }: { chips: HubChip[]; label: string; children: ReactNode }) {
  const [f, setF] = useState("all");
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    root.current?.querySelectorAll<HTMLElement>("[data-hf-g]").forEach((el) => { el.hidden = f !== "all" && el.dataset.hfG !== f; });
  }, [f]);
  const pick = (id: string) => { setF(id); window.scrollTo({ top: (root.current?.offsetTop ?? 0) - 120 }); };
  return (
    <div ref={root} className="sv-hf" data-f={f} onClick={(e) => {
      const go = (e.target as HTMLElement).closest<HTMLElement>("[data-hf-go]");
      if (go) { e.preventDefault(); pick(go.dataset.hfGo ?? "all"); }
    }}>
      <nav className="sv-hf__bar" aria-label={label}>
        <div className="sv-wrap">
          {chips.map((c) => c.href
            ? <a key={c.id} href={c.href}>{c.label}</a>
            : <button key={c.id} type="button" aria-pressed={f === c.id} onClick={() => setF(c.id)}>{c.label}{c.count != null && <i>{c.count}</i>}</button>)}
        </div>
      </nav>
      {children}
    </div>
  );
}
