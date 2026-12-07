import type { Metadata } from "next";
import { InsightsTabs } from "@/components/insights/InsightsTabs";
import { PageShell } from "@/components/page/PageShell";
import { CaseListing } from "@/components/insights/CaseListing";
import { NextSteps } from "@/components/solutions/Blocks";
import { Section, SectionHead } from "@/components/ui";
import { getCases, getClientGroups } from "@/lib/content";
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
      <CaseListing banded articles={articles} jump={{ label: "Trusted by", href: "clients" }} />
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
