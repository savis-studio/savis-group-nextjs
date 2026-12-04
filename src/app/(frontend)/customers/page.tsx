import type { Metadata } from "next";
import { SmartLink } from "@/components/ui/SmartLink";
import { Thumb } from "@/components/ui/Thumb";
import { InsightsTabs } from "@/components/insights/InsightsTabs";
import { PageShell } from "@/components/page/PageShell";
import { HubFilter } from "@/components/hubs/HubFilter";
import { NextSteps } from "@/components/solutions/Blocks";
import { Button, Section, SectionHead } from "@/components/ui";
import { getCaseCategories, getCases, getClientGroups } from "@/lib/content";
import { INSIGHT_GROUPS } from "@/lib/insight-groups";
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
  return (
    <PageShell
      path={PATH}
      eyebrow="Case study"
      title="Trust, deployed in production."
      label="Case studies"
      trail={[{ label: "Insights", href: "/insights" }]}
      aside={<HeroMosaic bare items={cases.slice(0, 4).map((c) => ({ key: c.id, spec: caseThumb(c as never), title: (c as { client: string }).client }))} />}
      lead="National PKI, bank CAs, open banking and digital government - real projects, real results."
      actions={
        <>
          <Button href="/contact" onBand>Discuss Your Project</Button>
          <Button href="/industries" variant="ghost" onBand>Browse industries</Button>
        </>
      }
      cta={false}
    >
      <InsightsTabs groups={tabs} current="cases" base="/insights" />
      <HubFilter
        label="Filter case studies"
        chips={[
          { id: "all", label: "All", count: cases.length },
          ...cats.filter((c) => cases.some((x) => x.cat === c.id)).map((c) => ({ id: c.id, label: c.name, count: cases.filter((x) => x.cat === c.id).length })),
          { id: "trusted", label: "Trusted by", href: "#clients" },
        ]}
      >
        <Section>
          <div className="sv-hfg sv-hfg--3">
            {cases.map((x) => (
              <div key={x.id} data-hf-g={x.cat} className="sv-hf__c">
                <SmartLink href={`/customers/${x.id}`} className="sv-hfc">
                  <Thumb spec={caseThumb(x as never)} />
                  <span className="sv-hfc__b"><em>{x.client}{(x as { year?: number | string }).year ? ` · ${(x as { year?: number | string }).year}` : ""}</em><b>{x.title}</b><span>{x.summary}</span></span>
                </SmartLink>
              </div>
            ))}
          </div>
        </Section>
      </HubFilter>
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
