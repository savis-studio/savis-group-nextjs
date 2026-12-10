import type { Metadata } from "next";
import { PageShell } from "@/components/page/PageShell";
import type { CSSProperties } from "react";
import { Button, Section, SectionHead } from "@/components/ui";
import { Chip } from "@/components/ui/Chip";
import { SmartLink } from "@/components/ui/SmartLink";
import { INDUSTRY_GROUPS, getIndustry, pillarById } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";
import { PAGE_HERO_SCENES } from "@/data/page-hero-scenes";
import { IndustryThumb } from "@/components/ui/Thumb";
import { industryThumb } from "@/lib/thumbs";
import SCENES from "@/data/mockup/industry-scenes.json";

const PATH = "/industries";
const SPOTLIGHT = ["government", "bfsi", "telco"];

export const metadata: Metadata = buildMetadata({
  title: "Industries",
  description: "Solutions shaped by sector: government, banking, payments, telco, enterprise, healthcare and more. See the products, use cases and case studies that matter most.",
  path: PATH,
});

export default function IndustriesPage() {
  return (
    <PageShell
      path={PATH}
      eyebrow="Industries"
      title="Solutions shaped by sector."
      label="Industries"
      aside={<div className="sv-scene-hero" aria-hidden="true" dangerouslySetInnerHTML={{ __html: PAGE_HERO_SCENES.industries }} />}
      cta={false}
      lead="Pick your sector to see the products, use cases and case studies that matter most."
      trail={[{ label: "Solutions & Products", href: "/solutions" }]}
      actions={
        <>
          <Button href="/contact" onBand>Discuss Your Project</Button>
          <Button href="/use-cases" variant="ghost" onBand>Browse use cases</Button>
        </>
      }
    >
      <section className="sv-spot">
        <div className="sv-wrap">
          <SectionHead eyebrow="Spotlight" title="Where SAVIS runs at national scale" />
          <div className="sv-cols3">
            {SPOTLIGHT.map((id) => {
              const ind = getIndustry(id);
              if (!ind) return null;
              return (
                <SmartLink key={id} href={`/industries/${id}`} className="sv-spot__c sv-spot__c--scene">
                  <span className="sv-spot__v" aria-hidden="true" dangerouslySetInnerHTML={{ __html: (SCENES.spotlight as Record<string, string>)[id] ?? "" }} />
                  <span className="sv-spot__t">
                    <b>{ind.name}</b>
                    <span>{ind.pitch}</span>
                    <span className="sv-go">Explore →</span>
                  </span>
                </SmartLink>
              );
            })}
          </div>
        </div>
      </section>

      <Section>
        <SectionHead eyebrow="All industries" title="Find your sector" />
        {INDUSTRY_GROUPS.map(([title, ids]) => (
          <div key={title} className="sv-sector">
            <h3>{title}</h3>
            <div className="sv-hfg sv-hfg--fit" style={{ "--n": Math.min(ids.length, 4) } as CSSProperties}>
              {ids.flatMap((id, i) => {
                const ind = getIndustry(id);
                if (!ind) return [];
                return [
                  <SmartLink key={id} href={`/industries/${id}`} className="sv-card sv-card--link sv-ucx">
                    <IndustryThumb {...industryThumb(ind.name, i)} />
                    <h3>{ind.name}</h3>
                    <p>{ind.pitch}</p>
                    <span className="sv-pillar__tags">{ind.pillars.slice(0, 3).flatMap((pid) => pillarById(pid) ?? []).map((pl) => <Chip key={pl.id}>{pl.name}</Chip>)}</span>
                    <span className="sv-go">Explore your industry →</span>
                  </SmartLink>,
                ];
              })}
            </div>
          </div>
        ))}
        <div style={{ marginTop: "var(--space-30)" }}><Button href="/use-cases" variant="ghost">Browse the use case library →</Button></div>
      </Section>
    </PageShell>
  );
}
