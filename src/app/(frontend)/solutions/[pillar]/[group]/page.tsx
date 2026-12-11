import { ProductTile } from "@/components/ui/ProductTile";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaseCard } from "@/components/home/CaseCard";
import { pillars as catalogPillars } from "@/components/layout/catalog";
import { PageShell } from "@/components/page/PageShell";
import { ArchGraph } from "@/components/datasheet/ArchGraph";
import { InfoCard, JumpBar, LinkPills, Roadmap } from "@/components/solutions/Blocks";
import { Button, Card, ProductCard, Section, SectionHead } from "@/components/ui";
import { filmOfProduct } from "@/lib/films-server";
import { PILLAR_SCENES } from "@/data/pillar-scenes";
import { groupScene } from "@/data/page-heroes";
import { SmartLink } from "@/components/ui/SmartLink";
import { Thumb } from "@/components/ui/Thumb";
import { GROUP_PILLAR, groupPath } from "@/data/group-paths";
import {
  casesOfProduct, getCaseCategories, getGroup, getGroupTemplate, getGroups, industriesOfProduct, pillarById, productsOfGroup,
  roleTags, useCasesOfProduct, type Arch,
} from "@/lib/content";
import { TITLE_ROOM, buildMetadata } from "@/lib/seo";
import { productThumb, useCaseThumb } from "@/lib/thumbs";

export const dynamicParams = false;
export const generateStaticParams = () => getGroups().flatMap((g) => (GROUP_PILLAR[g.slug] ? [{ pillar: GROUP_PILLAR[g.slug], group: g.slug }] : []));

type Props = { params: Promise<{ pillar: string; group: string }> };

const resolve = async (params: Props["params"]) => {
  const { pillar, group } = await params;
  const g = getGroup(group);
  const p = pillarById(pillar);
  if (!g || !p || GROUP_PILLAR[g.slug] !== p.id) return null;
  return { g, p };
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = await resolve(params);
  if (!r) return {};
  const t = getGroupTemplate(r.g.slug);
  // One pipe only (the layout template adds "| SAVIS Group"). When the pillar would be cut, "<group> solutions" instead:
  // the group name alone can be a product's title too (Open Banking Suite).
  const pillar = catalogPillars.find((c) => c.id === r.p.id)?.short ?? r.p.name;
  const title = [`${r.g.name} - ${pillar}`, `${r.g.name} solutions`].find((x) => x.length <= TITLE_ROOM) ?? r.g.name;
  return buildMetadata({ title, description: t?.intro ?? r.p.pitch, path: groupPath(r.g.slug) });
}

const unique = <T extends { id: string }>(items: T[]) => [...new Map(items.map((x) => [x.id, x])).values()];

export default async function GroupPage({ params }: Props) {
  const r = await resolve(params);
  if (!r) notFound();
  const { g, p } = r;
  const t = getGroupTemplate(g.slug);
  const products = productsOfGroup(g);
  const ucs = unique(products.flatMap((x) => useCasesOfProduct(x.slug))).slice(0, 6);
  const cases = unique(products.flatMap((x) => casesOfProduct(x.slug))).slice(0, 3);
  const inds = unique(products.flatMap((x) => industriesOfProduct(x.slug)));
  const categories = new Map(getCaseCategories().map((c) => [c.id, c.name]));
  const arch: Arch | null = t
    ? { users: t.users, ch: t.ch, mods: products.slice(0, 6).map((x) => x.name.replace(/^(SAVIS|TrustCA) /, "")), core: t.core, ent: t.ent, tag: `SAVIS · ${p.n} ${g.name}`,
        steps: ["Users reach the service through their channels.", `${g.name} products apply the business logic and policy.`, "Keys, evidence and trust services secure every action.", "Results flow back to enterprise and national systems."] }
    : null;
  const name = g.name;
  const links = [
    { href: "#products", label: "Products" },
    ...(arch ? [{ href: "#architecture", label: "Architecture" }] : []),
    ...(t ? [{ href: "#implementation", label: "Implementation" }] : []),
    ...(ucs.length ? [{ href: "#use-cases", label: "Use cases" }] : []),
    ...(cases.length ? [{ href: "#cases", label: "Case studies" }] : []),
  ];

  return (
    <PageShell
      path={groupPath(g.slug)}
      eyebrow={`${p.n} · ${p.name}`}
      title={name}
      aside={<div className="sv-scene-hero" aria-hidden="true" dangerouslySetInnerHTML={{ __html: groupScene(g.slug) ?? PILLAR_SCENES[p.id] ?? "" }} />}
      lead={t?.intro ?? p.pitch}
      trail={[{ label: "Solutions & Products", href: "/solutions" }, { label: p.name, href: `/solutions/${p.id}` }]}
      actions={
        <>
          <Button href="/contact" onBand>Talk to a Solution Expert</Button>
          <Button href={`/solutions/${p.id}`} variant="ghost" onBand>All of {p.name}</Button>
        </>
      }
      cta={false}
    >
      <JumpBar pills links={links} actions={<Button href="/contact?topic=brochure">Request the brief</Button>} />

      <Section id="products">
        <SectionHead eyebrow="Products" title={`Products in ${name}`} />
        <div className="sv-grid">
          {products.map((x) => (
            <ProductTile key={x.slug} p={x} />
          ))}
        </div>
      </Section>

      {arch && (
        <Section tone="surface" id="architecture">
          <SectionHead eyebrow="Architecture" title={`How ${name} fits together`} />
          <ArchGraph arch={arch} name={name} />
        </Section>
      )}

      {t && (
        <Section id="implementation">
          <SectionHead eyebrow="Implementation" title="Integration, deployment and compliance" />
          <div className="sv-grid">
            <InfoCard label="Integration" items={t.int} />
            <InfoCard label="Deployment options" items={t.dep} />
            <InfoCard label="Standards & regulation" chips={t.std} />
            <InfoCard label="What you need" items={t.pre} />
          </div>
          <Roadmap title="From first workshop to 24/7 operation" notes={t.go} />
        </Section>
      )}

      {ucs.length > 0 && (
        <Section tone="surface" id="use-cases">
          <SectionHead eyebrow="Use cases" title={`${name} in action`} />
          <div className="sv-cols3">
            {ucs.map((u) => (
              <Card key={u.id} thumb={<Thumb spec={useCaseThumb(u)} />} title={u.name} href={`/use-cases/${u.id}`} cta="See how it works">{u.tagline}</Card>
            ))}
          </div>
        </Section>
      )}

      {cases.length > 0 && (
        <Section id="cases">
          <SectionHead eyebrow="Used in" title="Case studies" />
          <div className="sv-cols3">
            {cases.map((c) => <CaseCard key={c.id} item={c} category={categories.get(c.cat) ?? ""} />)}
          </div>
        </Section>
      )}

      {inds.length > 0 && (
        <Section tone="surface">
          <SectionHead eyebrow="Industries" title={`Where ${name} is used`} size={30} />
          <LinkPills>{inds.map((i) => <SmartLink key={i.id} href={`/industries/${i.id}`}>{i.name}</SmartLink>)}</LinkPills>
        </Section>
      )}
    </PageShell>
  );
}
