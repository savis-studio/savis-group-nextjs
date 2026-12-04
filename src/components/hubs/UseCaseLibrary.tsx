import { HubLinks } from "@/components/hubs/HubLinks";
import { pillars as catalogPillars } from "@/components/layout/catalog";
import { PageShell } from "@/components/page/PageShell";
import { NextSteps } from "@/components/solutions/Blocks";
import { Button } from "@/components/ui";
import { HeroMosaic } from "@/components/ui/HeroMosaic";
import { LineIcon } from "@/components/ui/LineIcon";
import { SmartLink } from "@/components/ui/SmartLink";
import { Thumb } from "@/components/ui/Thumb";
import { getPillars, getUseCases } from "@/lib/content";
import type { LineIconName } from "@/lib/line-icons";
import { useCaseThumb } from "@/lib/thumbs";

/** Use cases shown per pillar on the all-pillars page. */
const PER_PILLAR = 8;
const PILLAR_LINE: Record<string, LineIconName> = { identity: "id", cyber: "shield", gov: "gov", finance: "card", ai: "chip" };
export const pillarShort = (id: string) => catalogPillars.find((p) => p.id === id)?.short ?? id;

/** The use case library: every pillar at /use-cases, one pillar at /use-cases/<pillar>. */
export function UseCaseLibrary({ pillarId }: { pillarId?: string }) {
  const pillars = getPillars();
  const all = getUseCases();
  const pillar = pillars.find((p) => p.id === pillarId);
  const groups = (pillar ? [pillar] : pillars).filter((p) => all.some((u) => u.pillar === p.id));
  const mosaic = pillar ? all.filter((u) => u.pillar === pillar.id).slice(0, 4) : pillars.flatMap((p) => all.find((u) => u.pillar === p.id) ?? []);
  return (
    <PageShell
      path={pillar ? `/use-cases/${pillar.id}` : "/use-cases"}
      eyebrow="Solutions by use case"
      title={pillar ? `${pillarShort(pillar.id)} use cases` : "See it work before you buy it."}
      label={pillar ? pillarShort(pillar.id) : "Use cases"}
      lead={pillar ? pillar.pitch : "Real-world journeys, step by step - the problem, the flow, the products behind it."}
      trail={[{ label: "Solutions & Products", href: "/solutions" }, ...(pillar ? [{ label: "Use cases", href: "/use-cases" }] : [])]}
      aside={<HeroMosaic items={mosaic.map((u) => ({ spec: useCaseThumb(u), title: u.name, note: `${u.flow.length} steps` }))} />}
      actions={
        <>
          <Button href="/contact" onBand>Discuss Your Project</Button>
          <Button href="/industries" variant="ghost" onBand>Browse industries</Button>
        </>
      }
      cta={false}
    >
      <HubLinks
        label="Filter use cases"
        links={[
          { href: "/use-cases", label: "All", count: all.length, current: !pillar },
          ...pillars.map((p) => ({ href: `/use-cases/${p.id}`, label: pillarShort(p.id), count: all.filter((u) => u.pillar === p.id).length, current: p.id === pillar?.id })),
        ]}
      />
      {groups.map((p, i) => {
        const items = all.filter((u) => u.pillar === p.id);
        const shown = pillar ? items : items.slice(0, PER_PILLAR);
        return (
          <section key={p.id} id={p.id} className={i % 2 ? "sv-section sv-section--surface" : "sv-section"}>
            <div className="sv-wrap">
              {!pillar && (
                <div className="sv-hfh">
                  <span className="sv-hfh__i"><LineIcon name={PILLAR_LINE[p.id] ?? "shield"} /></span>
                  <h2>{pillarShort(p.id)}</h2>
                  <em>{items.length} use cases</em>
                  <SmartLink href={`/use-cases/${p.id}`}>View all →</SmartLink>
                </div>
              )}
              <div className="sv-hfg">
                {shown.map((u) => (
                  <SmartLink key={u.id} href={`/use-cases/${u.id}`} className="sv-hfc">
                    <Thumb spec={useCaseThumb(u, `${u.flow.length} steps`)} />
                    <span className="sv-hfc__b"><em>{pillarShort(p.id)}</em><b>{u.name}</b><span>{u.tagline}</span></span>
                  </SmartLink>
                ))}
              </div>
            </div>
          </section>
        );
      })}
      <NextSteps />
    </PageShell>
  );
}
