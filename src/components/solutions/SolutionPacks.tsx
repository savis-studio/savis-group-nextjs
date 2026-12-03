"use client";

import { useState } from "react";
import { Section, SectionHead } from "@/components/ui";
import { SmartLink } from "@/components/ui/SmartLink";
import { PACKS, PACK_INDUSTRIES } from "@/data/packs";

/** Pack cards. `fixed` shows one industry cluster without the filter; `names` maps product slugs to names. */
export function SolutionPacks({ names, fixed, tone = "surface" }: { names: Record<string, string>; fixed?: string; tone?: "surface" }) {
  const [filter, setFilter] = useState(fixed ?? "");
  const label = (k: string) => PACK_INDUSTRIES.find(([key]) => key === k)?.[1] ?? k;
  const shown = PACKS.filter((p) => !filter || p[4].includes(filter));
  return (
    <Section tone={tone} id="packs">
      <SectionHead
        eyebrow="Solution packages"
        title={fixed ? `Packages for ${label(fixed)}` : `${PACKS.length} ready-made packages, mapped to your industry`}
      />
      {!fixed && (
        <div className="sv-pk__filter" role="group" aria-label="Filter by industry">
          <button type="button" aria-pressed={filter === ""} onClick={() => setFilter("")}>All</button>
          {PACK_INDUSTRIES.map(([k, l]) => (
            <button key={k} type="button" aria-pressed={filter === k} onClick={() => setFilter(k)}>{l}</button>
          ))}
        </div>
      )}
      <div className="sv-cols4 sv-pk__grid">
        {shown.map(([name, who, what, products, clusters]) => (
          <div key={name} className="sv-card sv-pk">
            <h3>{name}</h3>
            <span className="sv-eyebrow">{who}</span>
            <p>{what}</p>
            <div className="sv-pk__ind">{clusters.map((k) => <span key={k}>{label(k)}</span>)}</div>
            <div className="sv-pk__chips">
              {products.filter((s) => names[s]).map((s) => <SmartLink key={s} href={`/products/${s}`}>{names[s]}</SmartLink>)}
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}
