import { InsightListing } from "@/components/insights/InsightListing";
import { CmsCaseCard } from "@/components/insights/InsightCards";
import { SmartLink } from "@/components/ui/SmartLink";
import { Thumb } from "@/components/ui/Thumb";
import { getCaseCategories, getCases } from "@/lib/content";
import { cmsCases } from "@/lib/insight-groups";
import type { ArticleSummary } from "@/lib/insights";
import { caseThumb } from "@/lib/thumbs";

/** The case study library: stories written in the CMS first, then the bundled ones, with category filter and search. */
export function CaseListing({ articles, jump, banded = false, view }: { articles: ArticleSummary[]; jump?: { label: string; href: string }; banded?: boolean; /** The /insights tab it is shown in. */ view?: string }) {
  const fromCms = cmsCases(articles);
  const cases = getCases();
  const cats = getCaseCategories() as Array<{ id: string; name: string }>;
  const catName = new Map(cats.map((c) => [c.id, c.name]));
  return (
    <InsightListing banded={banded} view={view}
      items={[
        ...fromCms.map((n) => ({
          id: `cms-${n.id}`,
          category: "Case study",
          text: [n.title, n.sum, n.date, ...n.tags].filter(Boolean).join(" "),
          node: <CmsCaseCard item={n} />,
        })),
        ...cases.map((x) => {
          const c = x as { id: string; client: string; title: string; summary: string; results?: string[]; cat: string; year?: number | string };
          const client = `${c.client}${c.year ? ` · ${c.year}` : ""}`;
          return {
            id: c.id,
            category: catName.get(c.cat),
            text: [c.client, c.title, c.summary, catName.get(c.cat), ...(c.results ?? [])].filter(Boolean).join(" "),
            node: (
              <SmartLink href={`/customers/${c.id}`} className="sv-hfc">
                <Thumb spec={caseThumb(x as never)} />
                <span className="sv-hfc__b"><em>{client}</em><b>{c.title}</b><span>{c.results?.[0] ?? c.summary}</span></span>
              </SmartLink>
            ),
          };
        }),
      ]}
      categories={[...(fromCms.length ? ["Case study"] : []), ...cats.filter((c) => cases.some((x) => x.cat === c.id)).map((c) => c.name)]}
      searchLabel="Search case studies"
      emptyLabel="No case studies match your search. Try another keyword or category."
      jump={jump}
    />
  );
}
