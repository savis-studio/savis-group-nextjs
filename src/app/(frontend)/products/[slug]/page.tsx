import { ProductTile } from "@/components/ui/ProductTile";
import type { Metadata } from "next";
import type { ReactNode } from "react";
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
import DETAIL_OVERRIDES from "@/data/mockup/product-detail-overrides.json";
import { productScene } from "@/data/product-scenes";
import { Faq, FeatureGrid, InfoCard, JumpBar, LinkPills, Roadmap, UcMini } from "@/components/solutions/Blocks";
import { Button, Card, Chip, DataTable, KeyValueList, ProductCard, Section, SectionHead } from "@/components/ui";
import { SmartLink } from "@/components/ui/SmartLink";
import { BannerCard, Thumb } from "@/components/ui/Thumb";
import { Icon3d } from "@/components/ui/Icon3d";
import CAM_DATA from "@/data/mockup/ai-camera-sections.json";
import { AiCameraSections, CamCarousel } from "@/components/solutions/AiCamera";
import { groupPath } from "@/data/group-paths";
import { pickCardArt, productCardBanner, productThumb, useCaseThumb, type CardArt } from "@/lib/thumbs";
import { filmOfProduct } from "@/lib/films-server";
import {
  casesOfProduct, getCaseCategories, getGroup, getProduct, getProductArch, getProductDetail, getProducts, industriesOfProduct,
  pillarById, pillarOfProduct, productFaq, productFlags, productsOfGroup, roleTags, useCasesOfProduct,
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
  const ov = (DETAIL_OVERRIDES as unknown as Record<string, { lead: string; blocks?: Array<[string, string[]]>; standards?: string[]; fit?: string; extra: string }>)[p.slug];
  // Where the mockup carries its own product details (tables, flows, cards), they replace the generic ones.
  const story = ov ? { ...(p.detail ?? {}), lead: ov.lead, blocks: ov.blocks, standards: ov.standards, fit: ov.fit, specs: undefined, tables: undefined } as NonNullable<typeof p.detail> : p.detail;
  const tables = ov ? undefined : story?.tables ?? PRODUCT_TABLES[p.slug];
  const demoUc = useCasesOfProduct(p.slug)[0];
  const related = group ? productsOfGroup(group).filter((x) => x.slug !== p.slug) : [];
  const ucs = useCasesOfProduct(p.slug);
  const cases = casesOfProduct(p.slug).slice(0, 6);
  const inds = industriesOfProduct(p.slug);
  const categories = new Map(getCaseCategories().map((c) => [c.id, c.name]));

  const availTags = roleTags(p).filter((t) => t === "SAVIS" || t === "CORE TECHNOLOGY" || t === "PARTNER TECHNOLOGY");
  const availText = p.role === "SY" ? "Built on SAVIS core technology. Technical datasheet, API and deployment documentation are available on request."
    : p.role === "SP" ? "Delivered with SAVIS technology partners, with consulting, integration and support from SAVIS." : "SAVIS-led solution.";
  const alsoId = productFlags(p.slug).also;
  const alsoPillar = typeof alsoId === "string" ? pillarById(alsoId) : undefined;
  const feat = d?.feat.length ?? 0; // the icons of the feature cards are numbered first
  const overviewArt = pickCardArt(`What ${p.name} does`, `${story?.lead ?? p.desc} Delivered by SAVIS with consulting, integration and managed operations.`, 0);
  const scene = productScene(p.slug);
  const film = filmOfProduct(p.slug); // with a detail block the player sits in it, otherwise it has its own section after the product details
  const isCam = p.slug === "ai-camera";
  const ucCards = (
    <>
      {ucs.map((u, i) => {
                const up = pillarById(u.pillar);
                return (
                  <BannerCard key={u.id} href={`/use-cases/${u.id}`} className="sv-ucx clamp" ban={productCardBanner(p.slug, "Use cases", i, u.name) ?? { ...pickCardArt(u.name, `${u.tagline}`, i), seed: i * 7 + 3 }} hideTag>
                    <span className="sv-eyebrow">{up ? `${up.n} · ${up.name}` : ""}</span>
                    <h3>{u.name}</h3>
                    <p>{u.tagline}</p>
                    <UcMini flow={u.flow} />
                    <span className="sv-go">See the flow &amp; architecture →</span>
                  </BannerCard>
                );
              })}
    </>
  );
  const filmBlock = film && (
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
  );
  const links = [
    ...(film ? [{ href: "#video", label: "Video" }] : []),
    ...(d ? [{ href: "#features", label: "Features" }] : story ? [{ href: "#overview", label: "Overview" }] : []),
    ...(arch ? [{ href: "#architecture", label: "Architecture" }] : []),
    ...(d ? [{ href: "#faq", label: "FAQ" }] : []),
  ];

  return (
    <PageShell
      path={path}
      eyebrow={group?.slug === "trust-services" ? "TrustCA QTSP eIDAS 2.0 · A brand of SAVIS GROUP" : pillar && group ? `${pillar.n} · ${group.name}` : undefined}
      title={p.name}
      aside={p.slug === "ai-camera" ? <div style={{ display: "flex", justifyContent: "center", minWidth: 0 }}><CamCarousel /></div> : heroDeviceOf(p.slug) ? <HeroDevice slug={p.slug} /> : scene ? <div className="sv-scene-hero sv-scene-hero--prod" dangerouslySetInnerHTML={{ __html: scene }} /> : <HeroCard spec={productThumb(p)} />}
      lead={p.desc}
      cta={false}
      trail={[
        { label: "Solutions & Products", href: "/solutions" },
        ...(pillar ? [{ label: pillar.name, href: `/solutions/${pillar.id}` }] : []),
        ...(pillar && group ? [{ label: group.name, href: groupPath(group.slug) }] : []),
      ]}
      actions={
        <>
          <Button href="/contact" onBand>Request a Consultation</Button>
          <Button href="/contact?topic=brochure" variant="ghost" onBand>Download Brochure</Button>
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
            <Button href="/contact?topic=quote" variant="ghost">Get a quote</Button>
            <Button href="/contact">Request a demo</Button>
          </>
        }
      />

      <Section id="overview">
        <div className="sv-grid" style={{ alignItems: "start" }}>
          <BannerCard ban={productCardBanner(p.slug, "Overview", 0) ?? { ...overviewArt, seed: 3 }} hideTag>
            <span className="sv-eyebrow">Overview</span>
            <h3>What {p.name} does</h3>
            <p>{story?.lead ?? p.desc} Delivered by SAVIS with consulting, integration and managed operations.</p>
            {alsoPillar && <p>Also part of <SmartLink href={`/solutions/${alsoPillar.id}`} style={{ color: "var(--brand)", fontWeight: 600 }}>{alsoPillar.name}</SmartLink>- one canonical page, referenced from both pillars.</p>}
          </BannerCard>
          <div className="sv-card sv-info">
            <Icon3d text={`Availability ${["Availability", ...availTags, availText].join("").slice(0, 80)}`} index={feat} />
            <span className="sv-eyebrow">Availability</span>
            <div className="sv-info__chips">{availTags.map((t) => <span key={t} className={t === "CORE TECHNOLOGY" ? "sv-role sv-role--core" : t === "PARTNER TECHNOLOGY" ? "sv-role sv-role--partner" : "sv-role"}>{t}</span>)}</div>
            <p style={{ margin: 0 }}>{availText}</p>
            {p.role === "SY" && <SmartLink href="/contact" className="sv-go">Request the technical datasheet →</SmartLink>}
          </div>
        </div>

      </Section>

      {p.slug === "ai-camera" && <AiCameraSections />}

      {((story?.blocks && story.blocks.length > 0) || story?.visual || tables || ov) && story && (
        <Section>
          <SectionHead eyebrow="Product details" title={story.lead} />
          {story.visual && <ProductVisual kind={story.visual} />}
          {story.blocks && story.blocks.length > 0 && <div className="sv-pdet">
            {story.blocks.reduce<{ prev?: CardArt; cards: ReactNode[] }>((acc, [title, items], i) => {
              const k = pickCardArt(title, items.join(" "), i, acc.prev);
              const ban = productCardBanner(p.slug, "Product details", i) ?? { ...k, seed: i * 7 + 3 };
              acc.cards.push(
                <BannerCard key={title} ban={ban}>
                  <h3>{title}</h3>
                  <ul className="sv-pdet__list">{items.map((it) => <li key={it}>{it}</li>)}</ul>
                </BannerCard>,
              );
              return { prev: k, cards: acc.cards };
            }, { cards: [] }).cards}
          </div>}
          {ov && <div className="sv-pextra" dangerouslySetInnerHTML={{ __html: ov.extra }} />}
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
          <Section id="why">
            <span className="sv-eyebrow">Why it matters</span>
            <p className="sv-why">{d.sum}</p>
          </Section>
          {filmBlock && <Section tone="surface">{filmBlock}</Section>}
          <Section tone="surface" id="features">
            <SectionHead eyebrow="Capabilities" title="Key features" />
            <FeatureGrid items={d.feat} />
          </Section>
        </>
      )}

      {!d && filmBlock && <Section tone="surface">{filmBlock}</Section>}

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
            <InfoCard label="Integration" items={d.int} iconIndex={feat + 1} />
            <InfoCard label="Deployment options" items={d.dep} iconIndex={feat + 2} />
            <InfoCard label="Standards & regulation" chips={d.std} iconIndex={feat + 3} />
            <InfoCard label="What you need" items={d.pre} iconIndex={feat + 4} />
          </div>
          <Roadmap title={`Deployment roadmap for ${p.name}`} />
          <div className="sv-cta" style={{ marginTop: "var(--space-30)" }}>
            <div>
              <b>{p.name} datasheet &amp; architecture pack</b>
              <span>Technical datasheet, integration guide and reference architecture - shared under NDA. Sales: <a href="mailto:sales@savis-group.com" style={{ color: "#fff", fontWeight: 700 }}>sales@savis-group.com</a></span>
            </div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Button href={`${path}/datasheet`} variant="ghost" onBand>View datasheet</Button>
              <Button href="/contact?topic=brochure" onBand>Request the pack</Button>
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
        <Section>
          {isCam ? (
            <div className="arch-2">
              <div>
                <SectionHead eyebrow="Logical architecture" title={`Where ${p.name} fits`} />
                <div dangerouslySetInnerHTML={{ __html: CAM_DATA.logical }} />
              </div>
              <div>
                <SectionHead eyebrow="Use cases" title="Applied in" />
                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>{ucCards}</div>
              </div>
            </div>
          ) : (
            <>
              <SectionHead eyebrow="Use cases" title="Applied in" />
              <div className="sv-g3">{ucCards}</div>
            </>
          )}
        </Section>
      )}

      <Section tone="surface" id="deployment">
        <SectionHead eyebrow="Deployment & delivery" title="Run it your way" size={28} />
        <div className="sv-cols4">
          {DEPLOYMENT.map(([t, text], i) => (
            <BannerCard key={t} ban={productCardBanner(p.slug, "Deployment & delivery", i) ?? { ...pickCardArt(t, text, i), seed: i * 7 + 3 }}>
              <h3>{t}</h3>
              <p>{text}</p>
            </BannerCard>
          ))}
        </div>
        <p style={{ margin: "var(--space-18) 0 0", color: "var(--muted)", fontSize: 13 }}>Deployment models are confirmed for each product during solution design.</p>
      </Section>

      {cases.length > 0 && (
        <Section>
          <SectionHead eyebrow="Proven in production" title={cases.length > 1 ? "Case studies" : "Case study"}>
            <SmartLink href="/customers" className="sv-more">All case studies →</SmartLink>
          </SectionHead>
          <div className="sv-cols3" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 260px), 1fr))" }}>
            {cases.map((c) => <CaseCard key={c.id} item={c} category={categories.get(c.cat) ?? ""} />)}
          </div>
        </Section>
      )}

      {inds.length > 0 && (
        <Section>
          <SectionHead eyebrow="Industries" title="Used in" size={28} />
          <LinkPills>{inds.map((i) => <SmartLink key={i.id} href={`/industries/${i.id}`}>{i.name}</SmartLink>)}</LinkPills>
        </Section>
      )}

      {related.length > 0 && (
        <Section tone="surface">
          <SectionHead eyebrow={group ? group.name : "Related products"} title="Related products" size={28} />
          <div className="sv-prodrow">
            {related.map((x) => (
              <ProductTile key={x.slug} p={x} />
            ))}
          </div>
        </Section>
      )}
    </PageShell>
  );
}
