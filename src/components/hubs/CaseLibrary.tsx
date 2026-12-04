import { InsightListing, type ListingItem } from "@/components/insights/InsightListing";
import { InsightsTabs } from "@/components/insights/InsightsTabs";
import { PageShell } from "@/components/page/PageShell";
import { NextSteps } from "@/components/solutions/Blocks";
import { Button, Section, SectionHead } from "@/components/ui";
import { HeroMosaic } from "@/components/ui/HeroMosaic";
import { SmartLink } from "@/components/ui/SmartLink";
import { Thumb } from "@/components/ui/Thumb";
import { getCaseCategories, getCases, getClientGroups } from "@/lib/content";
import { INSIGHT_GROUPS } from "@/lib/insight-groups";
import { getArticles } from "@/lib/insights";
import { caseThumb } from "@/lib/thumbs";

type Cat = { id: string; name: string; lead?: string };

/** The case study library: all stories at /customers, one solution area at /customers/<area>. */
export async function CaseLibrary({ catId }: { catId?: string }) {
  const articles = await getArticles();
  const tabs = INSIGHT_GROUPS.filter((g) => articles.some(g.pick));
  const all = getCases();
  const cats = (getCaseCategories() as Cat[]).filter((c) => all.some((x) => x.cat === c.id));
  const cat = cats.find((c) => c.id === catId);
  const cases = cat ? all.filter((x) => x.cat === cat.id) : all;
  const year = (x: unknown) => (x as { year?: number | string }).year;
  const items: ListingItem[] = all.map((x) => ({
    id: x.id,
    category: cats.find((c) => c.id === x.cat)?.name,
    text: `${x.client} ${x.title} ${x.summary}`,
    node: (
      <SmartLink href={`/customers/${x.id}`} className="sv-hfc">
        <Thumb spec={caseThumb(x as never)} />
        <span className="sv-hfc__b"><em>{x.client}{year(x) ? ` · ${year(x)}` : ""}</em><b>{x.title}</b><span>{x.summary}</span></span>
      </SmartLink>
    ),
  }));
  // Each area has a page of its own, so a choice in the list opens it.
  const paths: Record<string, string> = { "": "/customers", ...Object.fromEntries(cats.map((c) => [c.name, `/customers/${c.id}`])) };
  return (
    <PageShell
      path={cat ? `/customers/${cat.id}` : "/customers"}
      eyebrow="Case study"
      title={cat ? cat.name : "Trust, deployed in production."}
      label={cat ? cat.name : "Case studies"}
      trail={[{ label: "Insights", href: "/insights" }, ...(cat ? [{ label: "Case studies", href: "/customers" }] : [])]}
      aside={<HeroMosaic bare items={cases.slice(0, 4).map((c) => ({ key: c.id, spec: caseThumb(c as never), title: (c as { client: string }).client }))} />}
      lead={cat?.lead ?? "National PKI, bank CAs, open banking and digital government - real projects, real results."}
      actions={
        <>
          <Button href="/contact" onBand>Discuss Your Project</Button>
          <Button href="/industries" variant="ghost" onBand>Browse industries</Button>
        </>
      }
      cta={false}
    >
      <InsightsTabs groups={tabs} current="cases" base="/insights" />
      <Section>
        <InsightListing items={items} categories={cats.map((c) => c.name)} initialCategory={cat?.name ?? ""} categoryPaths={paths} noun="case studies" />
      </Section>
      {!cat && (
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
      )}
      <NextSteps />
    </PageShell>
  );
}
