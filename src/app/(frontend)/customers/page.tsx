import type { Metadata } from "next";
import { SmartLink } from "@/components/ui/SmartLink";
import { Thumb } from "@/components/ui/Thumb";
import { InsightsTabs } from "@/components/insights/InsightsTabs";
import { PageShell } from "@/components/page/PageShell";
import { InsightListing } from "@/components/insights/InsightListing";
import { NextSteps } from "@/components/solutions/Blocks";
import { Section, SectionHead } from "@/components/ui";
import { getCaseCategories, getCases, getClientGroups } from "@/lib/content";
import { CmsCaseCard } from "@/components/insights/InsightCards";
import { INSIGHT_GROUPS, cmsCases } from "@/lib/insight-groups";
import { getArticles } from "@/lib/insights";
import { buildMetadata } from "@/lib/seo";
import { HeroMosaic } from "@/components/ui/HeroMosaic";
import { caseThumb } from "@/lib/thumbs";

const PATH = "/customers";

export const metadata: Metadata = buildMetadata({
  title: "Customers",
  description: `${getCases().length} customer stories: national trust infrastructure, bank CAs, remote signing, eKYC, open banking and digital government delivered by SAVIS.`,
  path: PATH,
});

export default async function CustomersPage() {
  const articles = await getArticles();
  const tabs = INSIGHT_GROUPS.filter((g) => articles.some(g.pick));
  const cases = getCases();
  const cats = getCaseCategories() as Array<{ id: string; name: string; lead?: string }>;
  const fromCms = cmsCases(articles);
  const catName = new Map(cats.map((c) => [c.id, c.name]));
  return (
    <PageShell
      path={PATH}
      className="sv-insights"
      eyebrow="Case study"
      title="Trust, deployed in production."
      label="Case studies"
      trail={[{ label: "Insights", href: "/insights" }]}
      aside={<HeroMosaic bare wide items={cases.slice(0, 4).map((c) => ({ key: c.id, spec: caseThumb(c as never), title: (c as { client: string }).client }))} />}
      lead="National PKI, bank CAs, open banking and digital government - real projects, real results."
      cta={false}
    >
      <InsightsTabs groups={tabs} current="cases" base="/insights" />
      <InsightListing banded
          items={[...fromCms.map((n) => ({
            id: `cms-${n.id}`,
            category: "Case study",
            text: [n.title, n.sum, n.date, ...n.tags].filter(Boolean).join(" "),
            node: <CmsCaseCard item={n} />,
          })), ...cases.map((x) => {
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
          })]}
          categories={[...(fromCms.length ? ["Case study"] : []), ...cats.filter((c) => cases.some((x) => x.cat === c.id)).map((c) => c.name)]}
          searchLabel="Search case studies"
          emptyLabel="No case studies match your search. Try another keyword or category."
          jump={{ label: "Trusted by", href: "clients" }}
        />
      <Section tone="surface" id="clients">
        <SectionHead eyebrow="Trusted by" title="Government, banks and enterprises" />
        {getClientGroups().map(([group, names]) => (
          <div key={group} style={{ marginBottom: "var(--space-30)" }}>
            <h3 style={{ margin: "0 0 10px", fontSize: 16 }}>{group}</h3>
            <ul className="sv-pills" style={{ listStyle: "none", margin: 0, padding: 0 }}>
              {names.map((n) => <li key={n}>{n}</li>)}
            </ul>
          </div>
        ))}
      </Section>
      <NextSteps />
    </PageShell>
  );
}
