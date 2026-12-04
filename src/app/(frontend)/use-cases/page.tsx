import type { Metadata } from "next";
import { HubFilter } from "@/components/hubs/HubFilter";
import { pillars as catalogPillars } from "@/components/layout/catalog";
import { PageShell } from "@/components/page/PageShell";
import { NextSteps } from "@/components/solutions/Blocks";
import { Button } from "@/components/ui";
import { LineIcon } from "@/components/ui/LineIcon";
import { SmartLink } from "@/components/ui/SmartLink";
import { Thumb } from "@/components/ui/Thumb";
import { HeroMosaic } from "@/components/ui/HeroMosaic";
import { getPillars, getUseCases } from "@/lib/content";
import type { LineIconName } from "@/lib/line-icons";
import { buildMetadata } from "@/lib/seo";
import { useCaseThumb } from "@/lib/thumbs";

const PATH = "/use-cases";
/** Use cases shown per pillar until a pillar is chosen. */
const PER_PILLAR = 8;
const PILLAR_LINE: Record<string, LineIconName> = { identity: "id", cyber: "shield", gov: "gov", finance: "card", ai: "chip" };
const short = (id: string) => catalogPillars.find((p) => p.id === id)?.short ?? id;

export const metadata: Metadata = buildMetadata({
  title: "Use cases",
  description: `${getUseCases().length} real-world journeys, step by step: the problem, the user flow and the products behind it.`,
  path: PATH,
});

export default function UseCasesPage() {
  const pillars = getPillars();
  const all = getUseCases();
  return (
    <PageShell
      path={PATH}
      eyebrow="Solutions by use case"
      title="See it work before you buy it."
      label="Use cases"
      lead="Real-world journeys, step by step - the problem, the flow, the products behind it."
      trail={[{ label: "Solutions & Products", href: "/solutions" }]}
      aside={<HeroMosaic items={pillars.map((p) => all.find((u) => u.pillar === p.id)).flatMap((u) => (u ? [{ spec: useCaseThumb(u), title: u.name, note: `${u.flow.length} steps` }] : []))} />}
      actions={
        <>
          <Button href="/contact" onBand>Discuss Your Project</Button>
          <Button href="/industries" variant="ghost" onBand>Browse industries</Button>
        </>
      }
      cta={false}
    >
      <HubFilter
        label="Filter use cases"
        chips={[{ id: "all", label: "All", count: all.length }, ...pillars.map((p) => ({ id: p.id, label: short(p.id), count: all.filter((u) => u.pillar === p.id).length }))]}
      >
        {pillars.map((p, i) => {
          const items = all.filter((u) => u.pillar === p.id);
          if (!items.length) return null;
          return (
            <section key={p.id} id={p.id} data-hf-g={p.id} className={i % 2 ? "sv-section sv-section--surface" : "sv-section"}>
              <div className="sv-wrap">
                <div className="sv-hfh">
                  <span className="sv-hfh__i"><LineIcon name={PILLAR_LINE[p.id] ?? "shield"} /></span>
                  <h2>{short(p.id)}</h2>
                  <em>{items.length} use cases</em>
                  {items.length > PER_PILLAR && <a href={`#${p.id}`} data-hf-go={p.id}>View all →</a>}
                </div>
                <div className="sv-hfg">
                  {items.map((u, n) => (
                    <SmartLink key={u.id} href={`/use-cases/${u.id}`} className="sv-hfc" {...(n >= PER_PILLAR ? { "data-hf-x": "" } : {})}>
                      <Thumb spec={useCaseThumb(u, `${u.flow.length} steps`)} />
                      <span className="sv-hfc__b"><em>{short(p.id)}</em><b>{u.name}</b><span>{u.tagline}</span></span>
                    </SmartLink>
                  ))}
                </div>
              </div>
            </section>
          );
        })}
      </HubFilter>
      <NextSteps />
    </PageShell>
  );
}
