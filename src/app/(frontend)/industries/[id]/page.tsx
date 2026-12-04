import type { Metadata } from "next";
import { WatchStrip } from "@/components/solutions/WatchStrip";
import { industryProductKeys, watchFilms } from "@/lib/watch";
import { notFound } from "next/navigation";
import { CaseCard } from "@/components/home/CaseCard";
import { PageShell } from "@/components/page/PageShell";
import { BankIntegration } from "@/components/solutions/BankIntegration";
import { JumpBar, UcMini } from "@/components/solutions/Blocks";
import { Button, ProductCard, Section, SectionHead } from "@/components/ui";
import { PillarCard } from "@/components/ui/PillarCard";
import { filmOfProduct } from "@/lib/films-server";
import { PILLAR_ICON } from "@/lib/thumbs";
import { SmartLink } from "@/components/ui/SmartLink";
import { Thumb } from "@/components/ui/Thumb";
import { HeroCard } from "@/components/ui/HeroMosaic";
import { industryThumb, productThumb, useCaseThumb } from "@/lib/thumbs";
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
    .flatMap((f) => { const p = getProduct(f.thumb); return p ? [{ ...f, desc: f.desc ?? p.desc, p }] : []; });

  const links = [
    ...(focus.length > 1 ? [{ href: "#key-solutions", label: "Key solutions" }] : []),
    { href: "#products", label: "Products" },
    ...(ucs.length ? [{ href: "#use-cases", label: "Use cases" }] : []),
    ...(cases.length ? [{ href: "#customers", label: "Customers" }] : []),
  ];

  return (
    <PageShell
      path={`/industries/${ind.id}`}
      eyebrow="Industry"
      title={ind.name}
      aside={<HeroCard spec={{ cls: "gov", icon: industryThumb(ind.name, 0).icon, lbl: `~ind-${ind.id}` }} />}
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
      <JumpBar title={ind.name} links={links} actions={<Button href="/contact">Request a demo</Button>} />

      {focus.length > 1 && (
        <section id="key-solutions" className="sv-spot">
          <div className="sv-wrap">
            <SectionHead eyebrow="In focus" title={`Key solutions for ${short}`} />
            <div className="sv-cols3">
              {focus.map((f) => (
                <SmartLink key={f.title} href={f.href} className="sv-spot__c">
                  <span className="sv-spot__v"><Thumb spec={productThumb(f.p)} /></span>
                  <b>{f.title}</b>
                  <span>{f.desc}</span>
                  <span className="sv-go">{f.cta} →</span>
                </SmartLink>
              ))}
            </div>
          </div>
        </section>
      )}

      <Section id="products">
        <SectionHead eyebrow="Recommended" title={`Products for ${short}`} />
        <div className="sv-grid5">
          {products.map((p) => {
            const film = filmOfProduct(p.slug);
            return (
              <ProductCard
                key={p.slug}
                thumb={film
                  ? <span className="sv-prodposter" style={{ backgroundImage: `url(${film.poster})` }} aria-hidden="true"><i><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M7 4.5v15l13-7.5z" /></svg></i></span>
                  : <Thumb spec={productThumb(p)} />}
                name={p.name} description={p.desc} tags={roleTags(p)} href={`/products/${p.slug}`}
              />
            );
          })}
        </div>
      </Section>


      {ind.id === "bfsi" && <BankIntegration />}

      {pillars.length > 0 && (
        <Section tone={ind.id === "bfsi" ? "surface" : undefined} id="pillars">
          <SectionHead eyebrow="Pillars" title="Relevant solution pillars" />
          <div className="sv-hfg sv-hfg--fit" style={{ "--n": Math.min(pillars.length, 3) } as React.CSSProperties}>
            {pillars.map((p) => <PillarCard key={p.id} art={<Thumb spec={{ cls: p.id, icon: PILLAR_ICON[p.id] ?? "shield", lbl: `~ind-${ind.id}-${p.id}` }} />} number={p.n} title={p.name} href={`/solutions/${p.id}`} />)}
          </div>
        </Section>
      )}

      {ucs.length > 0 && (
        <Section tone="surface" id="use-cases">
          <SectionHead eyebrow="Use cases" title="Typical use cases"><Button href="/use-cases" variant="ghost">All use cases →</Button></SectionHead>
          <div className="sv-hfg sv-hfg--fit" style={{ "--n": Math.min(ucs.length, 4) } as React.CSSProperties}>
            {ucs.map((u) => {
              const up = pillarById(u.pillar);
              return (
                <SmartLink key={u.id} href={`/use-cases/${u.id}`} className="sv-card sv-card--link sv-ucx">
                  <Thumb spec={useCaseThumb(u)} />
                  <span className="sv-eyebrow">{up ? `${up.n} · ${up.name}` : ""}</span>
                  <h3>{u.name}</h3>
                  <p>{u.tagline}</p>
                  <UcMini flow={u.flow} />
                  <span className="sv-go">See the flow &amp; architecture →</span>
                </SmartLink>
              );
            })}
          </div>
        </Section>
      )}

      {cases.length > 0 && (
        <Section id="customers">
          <SectionHead eyebrow="Case studies" title={`Proven in ${short.split(" &")[0]}`}><Button href="/customers" variant="ghost">All case studies →</Button></SectionHead>
          <div className="sv-cols3">
            {cases.map((c) => <CaseCard key={c.id} item={c} category={categories.get(c.cat) ?? ""} />)}
          </div>
        </Section>
      )}

      <WatchStrip films={watchFilms(industryProductKeys(ind.id))} />

      {clusterOfIndustry(ind.id) && <Packs fixed={clusterOfIndustry(ind.id)!} />}

    </PageShell>
  );
}
