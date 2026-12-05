import type { Metadata } from "next";
import { PAGE_HERO_SCENES } from "@/data/page-hero-scenes";
import { PageShell } from "@/components/page/PageShell";
import { PORTAL_ICON } from "@/data/partner-portal-icon";
import { SmartLink } from "@/components/ui/SmartLink";
import { BannerCard } from "@/components/ui/Thumb";
import { hashSeed, pickCardArt, type CardArt } from "@/lib/thumbs";
import "@/styles/partners.css";
import { Button, Section, SectionHead } from "@/components/ui";
import company from "@/data/mockup/company.json";
import { MEMBER_LOGO, MEMBER_URL, PARTNER_LOGO, TECH_PARTNER_GROUPS } from "@/data/partner-logos";
import { SALES_EMAIL } from "@/lib/site";
import { buildMetadata } from "@/lib/seo";

const PATH = "/partners";

export const metadata: Metadata = buildMetadata({
  title: "Partners",
  description: "Grow with the SAVIS partner ecosystem: global technology partners, standards bodies and a channel program for resellers, integrators, OEMs and consortia.",
  path: PATH,
});

const APPLY = "/contact";
const BENEFITS = [
  "Sales and pre-sales training",
  "Technical certification and sandbox access",
  "Joint marketing and lead sharing",
  "Regional support from ten SAVIS offices",
];

const tiers = (() => {
  const out: Array<{ k: CardArt; n: string; d: string }> = [];
  (company.partnerTiers as Array<[string, string]>).forEach(([n, d], i) => out.push({ k: pickCardArt(n, d, i, out[i - 1]?.k), n, d }));
  return out;
})();

export default function PartnersPage() {
  return (
    <PageShell
      path={PATH}
      aside={<div className="sv-scene-hero" aria-hidden="true" dangerouslySetInnerHTML={{ __html: PAGE_HERO_SCENES.partners }} />}
      eyebrow="Partners"
      title="Grow with the SAVIS partner ecosystem."
      label="Partners"
      lead="Global technology partners, standards bodies and a channel program for resellers and integrators."
      actions={<Button href={APPLY} onBand>Become a partner</Button>}
      cta={false}
    >
      <Section id="partner-portal">
        <div className="pp-box">
          <span dangerouslySetInnerHTML={{ __html: PORTAL_ICON }} style={{ display: "contents" }} />
          <div>
            <span className="sv-eyebrow" style={{ color: "#C4F3FF" }}>Partner Portal</span>
            <h2>For registered SAVIS partners</h2>
            <p>One place for partners to work with SAVIS. New to the program? Apply to become a partner.</p>
          </div>
          <div className="pp-act">
            <Button href={`mailto:${SALES_EMAIL}?subject=Partner%20Portal%20access`} style={{ background: "#fff", color: "var(--band)" }}>Request Partner Portal access</Button>
            <Button href={APPLY} variant="ghost" onBand>Become a partner</Button>
          </div>
        </div>
      </Section>

      <Section>
        <SectionHead eyebrow="Technology partners" title="Global technology partners, focused on digital trust" />
        <p style={{ margin: "0 0 var(--space-30)", color: "var(--muted)" }}>Grouped by SAVIS solution area.</p>
        <div className="sv-pl">
          {TECH_PARTNER_GROUPS.map(([area, names]) => (
            <div key={area}>
              <span className="sv-eyebrow">{area}</span>
              <div className="sv-pl__grid">
                {names.map((n, i) => PARTNER_LOGO[n]
                  ? <span key={n + i} className="sv-pl__tile" title={n}><img src={PARTNER_LOGO[n]} alt={n} loading="lazy" /></span>
                  : <span key={n + i} className="sv-pl__tile sv-pl__txt">{n}</span>)}
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section tone="surface">
        <SectionHead eyebrow="Memberships" title="Standards bodies and industry associations" />
        <div className="sv-mw">
          {(company.memberships as Array<[string, string]>).map(([n, d]) => {
            const body = (
              <>
                {MEMBER_LOGO[n] && <img src={MEMBER_LOGO[n]} alt="" loading="lazy" />}
                <b>{n}</b><span>{d}</span>
                {MEMBER_URL[n] && <i className="sv-mw__go">Visit site ↗</i>}
              </>
            );
            return MEMBER_URL[n]
              ? <a key={n} className="sv-mw__t" href={MEMBER_URL[n]} target="_blank" rel="noopener noreferrer">{body}</a>
              : <div key={n} className="sv-mw__t">{body}</div>;
          })}
        </div>
      </Section>

      <Section>
        <SectionHead eyebrow="Partner program" title="Four ways to partner" />
        <div className="sv-cols4 pp-5">
          {tiers.map(({ k, n, d }, i) => (
            <BannerCard key={n} ban={{ ...k, seed: hashSeed(n + i) % 97 }} className="cp-link">
              <h3 style={{ fontSize: 18 }}>{n}</h3>
              <p>{d}</p>
              <SmartLink href={APPLY} className="cp-more">Become a partner →</SmartLink>
            </BannerCard>
          ))}
        </div>
        <div style={{ marginTop: 28 }}><ul className="sv-ticks">{BENEFITS.map((x) => <li key={x}>{x}</li>)}</ul></div>
      </Section>
    </PageShell>
  );
}
