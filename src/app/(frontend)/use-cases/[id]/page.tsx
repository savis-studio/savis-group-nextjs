import { UseCaseLibrary, pillarShort } from "@/components/hubs/UseCaseLibrary";
import { ProductTile } from "@/components/ui/ProductTile";
import { ArchGraph } from "@/components/datasheet/ArchGraph";
import { UxDemo } from "@/components/solutions/UxDemo";
import { ZoneGraph } from "@/components/solutions/ZoneGraph";
import { PILLAR_SCENES } from "@/data/pillar-scenes";
import { useCaseDevice, useCaseScene } from "@/data/page-heroes";
import { HeroDevice } from "@/components/solutions/HeroDevice";
import { logicalToArch } from "@/lib/uc-arch";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaseCard } from "@/components/home/CaseCard";
import { HeroCard } from "@/components/ui/HeroMosaic";
import { PageShell } from "@/components/page/PageShell";
import { InfoCard, JumpBar, LinkPills, NextSteps, UcMini } from "@/components/solutions/Blocks";
import { Layers, Steps } from "@/components/solutions/Layers";
import { Button, Card, ProductCard, Section, SectionHead } from "@/components/ui";
import { SmartLink } from "@/components/ui/SmartLink";
import { Thumb } from "@/components/ui/Thumb";
import { WatchStrip } from "@/components/solutions/WatchStrip";
import { watchFilms } from "@/lib/watch";
import { productThumb, useCaseThumb } from "@/lib/thumbs";
import {
  getCase, getCaseCategories, getIndustry, getProduct, getUseCase, getUseCases, getPillars, pillarById, roleTags,
} from "@/lib/content";
import { buildMetadata } from "@/lib/seo";

export const dynamicParams = false;
// A pillar (identity, cyber, ...) is a page of its own next to the use cases.
const pillarOf = (id: string) => getPillars().find((p) => p.id === id && getUseCases().some((u) => u.pillar === id));
export const generateStaticParams = () => [...getPillars().filter((p) => pillarOf(p.id)), ...getUseCases()].map((u) => ({ id: u.id }));

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const id = (await params).id;
  const area = pillarOf(id);
  if (area) return buildMetadata({ title: `${pillarShort(id)} use cases`, description: `${pillarShort(id)} use cases: ${area.pitch}`, path: `/use-cases/${id}` });
  const u = getUseCase(id);
  if (!u) return {};
  return buildMetadata({ title: u.name, description: u.tagline.length < 110 ? `${u.tagline} ${u.problem}` : u.tagline, path: `/use-cases/${u.id}` });
}

export default async function UseCasePage({ params }: Props) {
  const id = (await params).id;
  if (pillarOf(id)) return <UseCaseLibrary pillarId={id} />;
  const u = getUseCase(id);
  if (!u) notFound();
  const pillar = pillarById(u.pillar);
  const products = u.products.flatMap((s) => getProduct(s) ?? []);
  const inds = u.industries.flatMap((i) => getIndustry(i) ?? []);
  const cases = u.cases.flatMap((c) => getCase(c) ?? []);
  const categories = new Map(getCaseCategories().map((c) => [c.id, c.name]));
  const logical = logicalToArch(u);
  const films = watchFilms(u.products.filter((s): s is string => typeof s === "string"));
  const related = getUseCases().filter((x) => x.pillar === u.pillar && x.id !== u.id).slice(0, 3);
  const device = useCaseDevice(u.id);

  return (
    <PageShell
      path={`/use-cases/${u.id}`}
      eyebrow={pillar ? `Use case · Pillar ${pillar.n}` : "Use case"}
      title={u.name}
      aside={device
        ? <HeroDevice device={device} />
        : <div className="sv-scene-hero" aria-hidden="true" dangerouslySetInnerHTML={{ __html: useCaseScene(u.id) ?? PILLAR_SCENES[u.pillar] ?? "" }} />}
      lead={u.tagline}
      trail={[
        { label: "Solutions & Products", href: "/solutions" },
        { label: "Use cases", href: "/use-cases" },
        ...(pillar ? [{ label: pillar.name, href: `/use-cases/${pillar.id}` }] : []),
      ]}
      actions={
        <>
          <Button href="/contact" onBand>Discuss This Use Case</Button>
          <Button href="/use-cases" variant="ghost" onBand>All use cases</Button>
        </>
      }
      cta={false}
    >
      <JumpBar
        title={u.name}
        links={[
          { href: "#problem", label: "Problem" },
          { href: "#journey", label: "User journey" },
          { href: "#architecture", label: "Architecture" },
          ...(films.length ? [{ href: "#watch", label: "Video" }] : []),
          { href: "#products", label: "Products" },
        ]}
        actions={<Button href="/contact">Request a demo</Button>}
      />

      <Section id="problem">
        <div className="sv-ucintro">
          <div>
            <span className="sv-eyebrow">The problem</span>
            <p className="sv-ucintro__lead">{u.problem}</p>
          </div>
          <div className="sv-card sv-info">
            <span className="sv-eyebrow">Outcomes</span>
            <ul className="sv-ticks">{u.benefits.map((b) => <li key={b}>{b}</li>)}</ul>
            {inds.length > 0 && (
              <>
                <span className="sv-eyebrow" style={{ marginTop: 8 }}>Industries</span>
                <LinkPills>{inds.map((i) => <SmartLink key={i.id} href={`/industries/${i.id}`}>{i.name}</SmartLink>)}</LinkPills>
              </>
            )}
          </div>
        </div>
      </Section>

      <Section tone="surface" id="journey">
        <SectionHead eyebrow="User journey · UI/UX flow" title="What the user sees, step by step" />
        <UxDemo steps={u.flow as never} desktop={u.ui !== "mobile"} />
      </Section>

      <Section id="architecture">
        <SectionHead eyebrow="Logical architecture" title="How the pieces fit" />
        {logical ? <ArchGraph arch={logical} name={u.name.length > 30 ? u.name.slice(0, 28) + "…" : u.name} /> : <Layers layers={u.logical} label="Logical architecture" />}
      </Section>

      <Section id="system">
        <SectionHead eyebrow="System architecture" title="Where it runs" />
        {u.system.length ? <ZoneGraph zones={u.system} name={u.name} /> : <Layers layers={u.system} label="System architecture by network zone" />}
      </Section>

      <Section tone="surface" id="products">
        <SectionHead eyebrow="Products" title="SAVIS products in this use case" />
        <div className="sv-grid">
          {products.map((p) => (
            <ProductTile key={p.slug} p={p} />
          ))}
        </div>
      </Section>

      {cases.length > 0 && (
        <Section>
          <SectionHead eyebrow="Proven in production" title="Case studies" />
          <div className="sv-cols3">
            {cases.map((c) => <CaseCard key={c.id} item={c} category={categories.get(c.cat) ?? ""} />)}
          </div>
        </Section>
      )}

      {related.length > 0 && (
        <Section tone="surface">
          <SectionHead eyebrow="Related use cases" title={`More in ${pillar?.name ?? "this pillar"}`} />
          <div className="sv-cols3">
            {related.map((x) => <Card key={x.id} thumb={<Thumb spec={useCaseThumb(x)} />} title={x.name} href={`/use-cases/${x.id}`} cta="See the flow & architecture">{x.tagline}<UcMini flow={x.flow} /></Card>)}
          </div>
        </Section>
      )}

      <WatchStrip films={films} />
    </PageShell>
  );
}
