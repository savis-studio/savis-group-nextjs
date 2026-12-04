import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaseCard } from "@/components/home/CaseCard";
import { HeroCard } from "@/components/ui/HeroMosaic";
import { PageShell } from "@/components/page/PageShell";
import { JsonLd } from "@/components/seo/JsonLd";
import { ArchGraph } from "@/components/datasheet/ArchGraph";
import { BankIntegration } from "@/components/solutions/BankIntegration";
import { HeroDevice, heroDeviceOf } from "@/components/solutions/HeroDevice";
import { ProductVisual } from "@/components/solutions/ProductVisual";
import { UxDemo } from "@/components/solutions/UxDemo";
import { BANK_PAGES } from "@/data/bank-pages";
import { PRODUCT_TABLES } from "@/data/product-tables";
import { Faq, FeatureGrid, InfoCard, JumpBar, LinkPills, Roadmap } from "@/components/solutions/Blocks";
import { Button, Card, Chip, DataTable, KeyValueList, ProductCard, Section, SectionHead } from "@/components/ui";
import { SmartLink } from "@/components/ui/SmartLink";
import { Thumb } from "@/components/ui/Thumb";
import { groupPath } from "@/data/group-paths";
import { productThumb, useCaseThumb } from "@/lib/thumbs";
import { filmOfProduct } from "@/lib/films-server";
import {
  casesOfProduct, getCaseCategories, getGroup, getProduct, getProductArch, getProductDetail, getProducts, industriesOfProduct,
  pillarOfProduct, productFaq, productsOfGroup, roleTags, useCasesOfProduct,
} from "@/lib/content";
import { buildMetadata, softwareLd } from "@/lib/seo";

export const dynamicParams = false;
export const generateStaticParams = () => getProducts().map((p) => ({ slug: p.slug }));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getProduct((await params).slug);
  if (!p) return {};
  const d = getProductDetail(p.slug);
  return buildMetadata({ title: p.name, description: p.detail?.lead ?? d?.sum ?? p.desc, path: `/products/${p.slug}` });
}

const DEPLOYMENT: Array<[string, string]> = [
  ["On-premises", "Installed in your data center, under your control."],
  ["Private cloud", "Deployed in your cloud tenancy or a national cloud."],
  ["Managed service", "Operated 24/7 by SAVIS under agreed SLAs."],
  ["Integration", "APIs, SDKs and connectors for your core systems."],
];

export default async function ProductPage({ params }: Props) {
  const p = getProduct((await params).slug);
  if (!p) notFound();
  const path = `/products/${p.slug}`;
  const pillar = pillarOfProduct(p);
  const group = getGroup(p.group);
  const d = getProductDetail(p.slug);
  const arch = getProductArch(p.slug);
  const story = p.detail;
  const tables = story?.tables ?? PRODUCT_TABLES[p.slug];
  const demoUc = useCasesOfProduct(p.slug)[0];
  const related = group ? productsOfGroup(group).filter((x) => x.slug !== p.slug).slice(0, 6) : [];
  const ucs = useCasesOfProduct(p.slug).slice(0, 6);
  const cases = casesOfProduct(p.slug).slice(0, 6);
  const inds = industriesOfProduct(p.slug);
  const categories = new Map(getCaseCategories().map((c) => [c.id, c.name]));

  const film = d ? filmOfProduct(p.slug) : null; // the player sits in the detail block
  const links = [
    ...(film ? [{ href: "#video", label: "Video" }] : []),
    ...(d ? [{ href: "#features", label: "Features" }] : story ? [{ href: "#overview", label: "Overview" }] : []),
    ...(arch ? [{ href: "#architecture", label: "Architecture" }] : []),
    ...(d ? [{ href: "#faq", label: "FAQ" }] : []),
  ];

  return (
    <PageShell
      path={path}
      eyebrow={pillar && group ? `${pillar.n} · ${group.name}` : undefined}
      title={p.name}
      aside={heroDeviceOf(p.slug) ? <HeroDevice slug={p.slug} /> : <HeroCard spec={productThumb(p)} />}
      lead={p.desc}
      trail={[
        { label: "Solutions & Products", href: "/solutions" },
        ...(pillar ? [{ label: pillar.name, href: `/solutions/${pillar.id}` }] : []),
        ...(pillar && group ? [{ label: group.name, href: groupPath(group.slug) }] : []),
      ]}
      actions={
        <>
          <Button href="/contact" onBand>Request a Consultation</Button>
          <Button href="/contact" variant="ghost" onBand>Download Brochure</Button>
        </>
      }
    >
      <JsonLd data={softwareLd({ name: p.name, description: p.desc, path })} />
      <JumpBar
        pills
        title={p.name}
        links={links}
        actions={
          <>
            {film && <Button href="#video" variant="ghost">Watch</Button>}
            {d && <Button href={`${path}/datasheet`} variant="ghost">Datasheet</Button>}
            <Button href="/contact" variant="ghost">Get a quote</Button>
            <Button href="/contact">Request a demo</Button>
          </>
        }
      />

      <Section id="overview">
        <div className="sv-grid">
          <Card title={`What ${p.name} does`}>{story?.lead ?? p.desc} Delivered by SAVIS with consulting, integration and managed operations.</Card>
          <div className="sv-card sv-info">
            <div className="sv-info__img"><Thumb spec={productThumb(p)} /></div>
            <span className="sv-eyebrow">Product master record</span>
            <div className="sv-info__chips">{roleTags(p).map((t) => <Chip key={t}>{t}</Chip>)}</div>
            <p style={{ margin: 0 }}>Built on SAVIS core technology. Technical datasheet, API and deployment documentation are available on request.</p>
            <SmartLink href="/contact" className="sv-go">Request the technical datasheet →</SmartLink>
          </div>
        </div>

      </Section>

      {((story?.blocks && story.blocks.length > 0) || story?.visual || tables) && story && (
        <Section tone="surface">
          <SectionHead eyebrow="Product details" title={story.lead} />
          {story.visual && <ProductVisual kind={story.visual} />}
          {story.blocks && story.blocks.length > 0 && <div className="sv-cols3 sv-pdet">
            {story.blocks.map(([title, items], i) => {
              const base = productThumb(p);
              const label = title.replace(/^\d+\s*·\s*/, "");
              return (
                <Card key={title} thumb={<Thumb spec={{ ...base, lbl: `${label}|pd-${p.slug}-${i}` }} />} title={title}>
                  <ul className="sv-pdet__list">{items.map((it) => <li key={it}>{it}</li>)}</ul>
                </Card>
              );
            })}
          </div>}
          {tables?.map((t, i) => t.columns && t.rows ? (
            <div key={i} style={{ marginTop: "var(--space-30)" }}>
              {t.title && <h3 style={{ margin: "0 0 12px", fontSize: 20 }}>{t.title}</h3>}
              <DataTable caption={t.title} columns={t.columns} rows={t.rows} />
            </div>
          ) : t.note ? <p key={i} style={{ margin: "var(--space-18) 0 0", color: "var(--muted)", fontSize: 14 }}>{t.note}</p> : null)}
          {story.specs && story.specs.length > 0 && <div style={{ marginTop: "var(--space-30)" }}><KeyValueList items={story.specs} /></div>}
          {((story.standards && story.standards.length > 0) || story.fit) && (
            <div className="sv-grid" style={{ marginTop: "var(--space-30)" }}>
              {story.standards && story.standards.length > 0 && <InfoCard label="Standards" chips={story.standards} />}
              {story.fit && <div className="sv-card sv-info"><span className="sv-eyebrow">Best for</span><p style={{ margin: 0 }}>{story.fit}</p></div>}
            </div>
          )}
        </Section>
      )}

      {d && (
        <>
          <Section tone="surface" id="why">
            <span className="sv-eyebrow sv-eyebrow--rule">Why it matters</span>
            <p className="sv-why">{d.sum}</p>
            {film && (
              <div id="video" className="sv-vidblock">
                <SectionHead eyebrow="Watch" title={`See ${p.name} in action`} />
                <figure className="sv-sfilm">
                  <div className="sv-sfilm__box">
                    <video controls playsInline preload="none" poster={film.poster} aria-label={film.label}>
                      <source src={film.src} type="video/mp4" />
                    </video>
                  </div>
                  <figcaption>{film.label}</figcaption>
                </figure>
              </div>
            )}
          </Section>
          <Section id="features">
            <SectionHead eyebrow="Capabilities" title="Key features" />
            <FeatureGrid items={d.feat} />
          </Section>
        </>
      )}

      {arch && (
        <Section id="architecture">
          <SectionHead eyebrow="Architecture" title={`How ${p.name} works in your environment`} />
          <ArchGraph arch={arch} name={p.name.replace(/^SAVIS /, "")} />
        </Section>
      )}

      {BANK_PAGES[p.slug] && <BankIntegration current={p.slug} name={BANK_PAGES[p.slug]} />}

      {d && (
        <Section tone="surface" id="implementation">
          <SectionHead eyebrow="Implementation" title="Integration, deployment and compliance" />
          <div className="sv-grid">
            <InfoCard label="Integration" items={d.int} />
            <InfoCard label="Deployment options" items={d.dep} />
            <InfoCard label="Standards & regulation" chips={d.std} />
            <InfoCard label="What you need" items={d.pre} />
          </div>
          <Roadmap title={`Deployment roadmap for ${p.name}`} notes={d.go} />
          <div className="sv-cta" style={{ marginTop: "var(--space-30)" }}>
            <div>
              <b>{p.name} datasheet &amp; architecture pack</b>
              <span>Technical datasheet, integration guide and reference architecture, shared under NDA.</span>
            </div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Button href={`${path}/datasheet`} variant="ghost" onBand>View datasheet</Button>
              <Button href="/contact" onBand>Request the pack</Button>
            </div>
          </div>
        </Section>
      )}

      {d && (
        <Section id="faq">
          <SectionHead eyebrow="FAQ" title="Frequently asked questions" />
          <Faq items={productFaq(p.name, d)} />
        </Section>
      )}

      {demoUc && (
        <Section tone="surface" id="how-it-works">
          <SectionHead eyebrow="How it works" title={demoUc.name}>
            <SmartLink href={`/use-cases/${demoUc.id}`} className="sv-more">Full use case &amp; system architecture →</SmartLink>
          </SectionHead>
          <UxDemo steps={demoUc.flow as never} desktop={demoUc.ui !== "mobile"} />
        </Section>
      )}

      {ucs.length > 0 && (
        <Section tone="surface">
          <SectionHead eyebrow="Use cases" title="Applied in" />
          <div className="sv-cols3">
            {ucs.map((u) => (
              <Card key={u.id} thumb={<Thumb spec={useCaseThumb(u)} />} title={u.name} href={`/use-cases/${u.id}`} cta="See how it works">{u.tagline}</Card>
            ))}
          </div>
        </Section>
      )}

      <Section tone="surface" id="deployment">
        <SectionHead eyebrow="Deployment & delivery" title="Run it your way" />
        <div className="sv-cols4">
          {DEPLOYMENT.map(([t, d]) => <Card key={t} title={t}>{d}</Card>)}
        </div>
        <p style={{ margin: "var(--space-18) 0 0", color: "var(--muted)", fontSize: 13 }}>Deployment models are confirmed for each product during solution design.</p>
      </Section>

      {cases.length > 0 && (
        <Section>
          <SectionHead eyebrow="Proven in production" title={cases.length > 1 ? "Case studies" : "Case study"}>
            <SmartLink href="/customers" className="sv-more">All case studies →</SmartLink>
          </SectionHead>
          <div className="sv-cols3">
            {cases.map((c) => <CaseCard key={c.id} item={c} category={categories.get(c.cat) ?? ""} />)}
          </div>
        </Section>
      )}

      {inds.length > 0 && (
        <Section>
          <SectionHead eyebrow="Industries" title="Used in" />
          <LinkPills>{inds.map((i) => <SmartLink key={i.id} href={`/industries/${i.id}`}>{i.name}</SmartLink>)}</LinkPills>
        </Section>
      )}

      {related.length > 0 && (
        <Section tone="surface">
          <SectionHead eyebrow={group ? group.name : "Related products"} title="Related products" />
          <div className="sv-grid">
            {related.map((x) => (
              <ProductCard key={x.slug} thumb={<Thumb spec={productThumb(x)} />} name={x.name} description={x.desc} tags={roleTags(x)} href={`/products/${x.slug}`} />
            ))}
          </div>
        </Section>
      )}
    </PageShell>
  );
}
