import { ProductTile } from "@/components/ui/ProductTile";
import type { Metadata } from "next";
import { WatchStrip } from "@/components/solutions/WatchStrip";
import { industryProductKeys, watchFilms } from "@/lib/watch";
import { notFound } from "next/navigation";
import { CaseCard } from "@/components/home/CaseCard";
import { PageShell } from "@/components/page/PageShell";
import { BankIntegration } from "@/components/solutions/BankIntegration";
import { UcMini } from "@/components/solutions/Blocks";
import { Button, Section, SectionHead } from "@/components/ui";
import { SmartLink } from "@/components/ui/SmartLink";
import { BannerCard, Thumb } from "@/components/ui/Thumb";
import { cardBanners, productThumb } from "@/lib/thumbs";
import { PILLAR_SCENES } from "@/data/pillar-scenes";
import { productScene } from "@/data/product-scenes";
import SCENES from "@/data/mockup/industry-scenes.json";
import {
  casesOfIndustry, getCaseCategories, getIndustries, getIndustry, getProduct, pillarById, roleTags, useCasesOfIndustry,
} from "@/lib/content";
import { Packs } from "@/components/solutions/Packs";
import { clusterOfIndustry } from "@/data/packs";
import { hashToPath } from "@/lib/routes";
import { buildMetadata } from "@/lib/seo";

export const dynamicParams = false;
export const generateStaticParams = () => getIndustries().map((i) => ({ id: i.id }));

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const i = getIndustry((await params).id);
  if (!i) return {};
  return buildMetadata({ title: `${i.name} solutions`, description: i.pitch, path: `/industries/${i.id}` });
}

const shortName = (n: string) => n.split(",")[0];
// Hand-picked "key solutions" per sector; other sectors show their first three recommended products.
const FOCUS: Record<string, Array<{ title: string; desc?: string; href: string; thumb: string; cta: string }>> = {
  bfsi: [
    { title: "Digital Banking Platform", href: "/products/digital-banking-platform", thumb: "digital-banking-platform", cta: "See the product" },
    { title: "Secure Payment", desc: "Protect every payment end to end: transaction signing with dynamic linking, 3-D Secure 2.0, tokenization and Payment HSM.", href: hashToPath("#grp-payment-security"), thumb: "3d-secure", cta: "See the solutions" },
    { title: "SCA FIDO2 & Passkey", desc: "Strong customer authentication without passwords or OTPs: FIDO2 passkeys and device-bound keys with biometrics to approve logins and payments.", href: "/products/passwordless", thumb: "passwordless", cta: "See the product" },
  ],
};

export default async function IndustryPage({ params }: Props) {
  const ind = getIndustry((await params).id);
  if (!ind) notFound();
  const products = ind.picks.flatMap((s) => getProduct(s) ?? []);
  const featured = products.slice(0, 6);
  const ucs = useCasesOfIndustry(ind.id);
  const cases = casesOfIndustry(ind.id).slice(0, 6);
  const categories = new Map(getCaseCategories().map((c) => [c.id, c.name]));
  const pillars = ind.pillars.flatMap((p) => pillarById(p) ?? []);
  const short = shortName(ind.name);
  const focus = (FOCUS[ind.id] ?? featured.slice(0, 3).map((p) => ({ title: p.name, desc: p.desc, href: `/products/${p.slug}`, thumb: p.slug, cta: "See the product" })))
    .flatMap((f) => {
      const p = getProduct(f.thumb);
      // The scene the mockup's "In focus" band draws: the product's hero scene without its caption, or a scene taken from the band.
      return p ? [{ ...f, desc: f.desc ?? p.desc, p, scene: (SCENES.focus as Record<string, string>)[p.slug] ?? productScene(p.slug)?.replace(/<span class="s3-label">[^<]*<\/span>/, "") }] : [];
    });

  // Picture-less cards (pillars, then use cases) get the mockup's generated banners, counted in page order.
  const banners = cardBanners([
    ...pillars.map((p) => ({ heading: p.name, text: "", pillar: p.id })),
    ...ucs.map((u) => {
      const up = pillarById(u.pillar);
      return { heading: u.name, text: [up ? `${up.n} · ${up.name}` : "", u.name, u.tagline, ...u.flow.slice(0, 4).map((s) => s[1]), "See the flow & architecture →"].join(" ") };
    }),
  ]);

  return (
    <PageShell
      path={`/industries/${ind.id}`}
      eyebrow="Industry"
      title={ind.name}
      aside={<div className="sv-scene-hero" aria-hidden="true" dangerouslySetInnerHTML={{ __html: PILLAR_SCENES[ind.pillars[0]] ?? "" }} />}
      lead={ind.pitch}
      trail={[{ label: "Solutions & Products", href: "/solutions" }, { label: "Industries", href: "/industries" }]}
      actions={
        <>
          <Button href="/contact" onBand>Discuss Your Project</Button>
          <Button href="/customers" variant="ghost" onBand>Explore Use Cases</Button>
        </>
      }
      cta={false}
    >
      {focus.length > 1 && (
        <section id="key-solutions" className="sv-spot">
          <div className="sv-wrap">
            <SectionHead eyebrow="In focus" title={`Key solutions for ${short}`} />
            <div className="sv-cols3">
              {focus.map((f) => (
                <SmartLink key={f.title} href={f.href} className="sv-spot__c sv-spot__c--scene">
                  {f.scene
                    ? <span className="sv-spot__v" aria-hidden="true" dangerouslySetInnerHTML={{ __html: f.scene }} />
                    : <span className="sv-spot__v"><Thumb spec={productThumb(f.p)} /></span>}
                  <span className="sv-spot__t">
                    <b>{f.title}</b>
                    <span>{f.desc}</span>
                    <span className="sv-go">{f.cta} →</span>
                  </span>
                </SmartLink>
              ))}
            </div>
          </div>
        </section>
      )}

      <Section id="products">
        <SectionHead eyebrow="Recommended" title={`Products for ${short}`} size={30} />
        <div className="sv-grid5">
          {products.map((p) => <ProductTile key={p.slug} p={p} />)}
        </div>
      </Section>


      {ind.id === "bfsi" && <BankIntegration />}

      {pillars.length > 0 && (
        <Section tone={ind.id === "bfsi" ? "surface" : undefined} id="pillars">
          <SectionHead eyebrow="Pillars" title="Relevant solution pillars" size={28} />
          <div className="sv-hfg sv-hfg--fit" style={{ "--n": Math.min(pillars.length, 3) } as React.CSSProperties}>
            {pillars.map((p, i) => (
              <BannerCard key={p.id} href={`/solutions/${p.id}`} className="sv-indpl clamp" ban={banners[i]}>
                <span className="sv-pillar__num">{p.n}</span>
                <h3>{p.name}</h3>
              </BannerCard>
            ))}
          </div>
        </Section>
      )}

      {ucs.length > 0 && (
        <Section tone="surface" id="use-cases">
          <SectionHead eyebrow="Use cases" title="Typical use cases" size={28}><SmartLink href="/use-cases" className="sv-more">All use cases →</SmartLink></SectionHead>
          <div className="sv-hfg sv-hfg--fit" style={{ "--n": Math.min(ucs.length, 4) } as React.CSSProperties}>
            {ucs.map((u, i) => {
              const up = pillarById(u.pillar);
              return (
                <BannerCard key={u.id} href={`/use-cases/${u.id}`} className="sv-ucx clamp" ban={banners[pillars.length + i]} hideTag>
                  <span className="sv-eyebrow">{up ? `${up.n} · ${up.name}` : ""}</span>
                  <h3>{u.name}</h3>
                  <p>{u.tagline}</p>
                  <UcMini flow={u.flow} />
                  <span className="sv-go">See the flow &amp; architecture →</span>
                </BannerCard>
              );
            })}
          </div>
        </Section>
      )}

      {cases.length > 0 && (
        <Section id="customers">
          <SectionHead eyebrow="Case studies" title={`Proven in ${short.split(" &")[0]}`} size={28}><SmartLink href="/customers" className="sv-more">All case studies →</SmartLink></SectionHead>
          <div className="sv-cols4">
            {cases.map((c) => <CaseCard key={c.id} item={c} category={categories.get(c.cat) ?? ""} />)}
          </div>
        </Section>
      )}

      <WatchStrip films={watchFilms(industryProductKeys(ind.id))} />

      {clusterOfIndustry(ind.id) && <Packs fixed={clusterOfIndustry(ind.id)!} />}

    </PageShell>
  );
}
