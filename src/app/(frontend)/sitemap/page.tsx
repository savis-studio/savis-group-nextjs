import { groupPath } from "@/data/group-paths";
import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/page/PageShell";
import { Section, SectionHead } from "@/components/ui";
import { getCases, getDetailSlugs, getIndustries, getPillars, getProduct, getProducts, getUseCases, groupsOfPillar } from "@/lib/content";
import { INSIGHT_GROUPS, cmsCases, newestFirst } from "@/lib/insight-groups";
import { getArticles } from "@/lib/insights";
import { getJobs, jobPath } from "@/lib/jobs";
import { getReports, reportPath } from "@/lib/reports";
import { buildMetadata } from "@/lib/seo";

const PATH = "/sitemap";

export const metadata: Metadata = buildMetadata({
  title: "Site map",
  description: "Every page of the SAVIS Group website in one list: solutions, products, industries, use cases, customers, reports, insights and company pages.",
  path: PATH,
});

type Entry = [label: string, href: string];

const COMPANY: Entry[] = [
  ["Home", "/"], ["Services", "/services"], ["Developers", "/services/developers"], ["Innovation", "/innovation"], ["Post-quantum lab", "/innovation/pqc-lab"],
  ["About SAVIS", "/about"], ["Culture", "/about/culture"], ["ESG", "/about/esg"], ["Integrity", "/about/integrity"], ["Partners", "/partners"],
  ["Careers", "/careers"], ["Investors", "/investors"], ["Trust Center", "/trust-center"], ["Contact", "/contact"], ["Resources", "/resources"],
  ["Datasheets library", "/resources/datasheets"], ["Brochures", "/resources/brochures"], ["Solution briefs", "/resources/briefs"], ["Videos", "/resources/videos"],
  ["Privacy", "/privacy"], ["Terms", "/terms"], ["Cookies", "/cookies"],
];

function Block({ title, entries }: { title: string; entries: Entry[] }) {
  if (entries.length === 0) return null;
  return (
    <section style={{ marginBottom: "var(--space-30)" }}>
      <h2 style={{ fontSize: 22, margin: "0 0 12px" }}>{title} <small style={{ fontWeight: 400, opacity: 0.6 }}>({entries.length})</small></h2>
      <ul style={{ columnWidth: 280, columnGap: 32, margin: 0, padding: 0, listStyle: "none", lineHeight: 1.9 }}>
        {entries.map(([label, href]) => <li key={href} style={{ breakInside: "avoid" }}><Link href={href}>{label}</Link></li>)}
      </ul>
    </section>
  );
}

export default async function SitemapPage() {
  const [articles, reports, jobs] = await Promise.all([getArticles(), getReports(), getJobs()]);
  const pillars = getPillars();
  const solutions: Entry[] = [["All solutions", "/solutions"], ...pillars.flatMap((p): Entry[] => [
    [p.name, `/solutions/${p.id}`],
    ...groupsOfPillar(p.slug).map((g): Entry => [`${p.name}: ${g.name}`, groupPath(g.slug)]),
  ])];
  const datasheets: Entry[] = getDetailSlugs().flatMap((slug) => getProduct(slug) ?? []).map((p): Entry => [`${p.name} datasheet`, `/products/${p.slug}/datasheet`]);
  const insights = INSIGHT_GROUPS.map((group) => ({
    group,
    entries: articles.filter(group.pick).sort(newestFirst).map((a): Entry => [a.title, `/insights/${a.id}`]),
  }));

  return (
    <PageShell path={PATH} eyebrow="Site map" title="SAVIS Group site map" lead="Every page of the website in one list." cta={false}>
      <Section>
        <SectionHead eyebrow="Explore" title="Solutions, products and industries" />
        <Block title="Solutions" entries={solutions} />
        <Block title="Products" entries={getProducts().map((p): Entry => [p.name, `/products/${p.slug}`])} />
        <Block title="Datasheets" entries={datasheets} />
        <Block title="Industries" entries={[["All industries", "/industries"], ...getIndustries().map((i): Entry => [i.name, `/industries/${i.id}`])]} />
        <Block title="Use cases" entries={[["All use cases", "/use-cases"], ...getUseCases().map((u): Entry => [u.name, `/use-cases/${u.id}`])]} />
        <Block title="Customers and case studies" entries={[["All customers", "/customers"], ...cmsCases(articles).map((a): Entry => [a.title, `/insights/${a.id}`]), ...getCases().map((c): Entry => [c.title, `/customers/${c.id}`])]} />
      </Section>
      <Section tone="surface">
        <SectionHead eyebrow="Read" title="Reports and insights" />
        <Block title="Reports and whitepapers" entries={reports.length ? [["All reports", "/resources/reports"], ...reports.map((r): Entry => [r.title, reportPath(r.slug)])] : []} />
        <Block title="Insights" entries={[["Insights overview", "/insights"], ["RSS feed", "/insights/rss.xml"]]} />
        {insights.map(({ group, entries }) => <Block key={group.id} title={group.label} entries={entries} />)}
      </Section>
      <Section>
        <SectionHead eyebrow="Company" title="Company and resources" />
        <Block title="Company and resources" entries={COMPANY} />
        <Block title="Open positions" entries={(jobs ?? []).map((j): Entry => [j.title, jobPath(j.slug)])} />
      </Section>
    </PageShell>
  );
}
