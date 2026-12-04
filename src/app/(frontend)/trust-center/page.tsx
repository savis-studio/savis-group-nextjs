import type { Metadata } from "next";
import { TreeDiagram } from "@/components/ui/HeroDiagrams";
import { PageShell } from "@/components/page/PageShell";
import { InfoCard, JumpBar } from "@/components/solutions/Blocks";
import { CertViewer } from "@/components/trust/CertViewer";
import { PageFilm } from "@/components/solutions/PageFilm";
import { Button, Card, DataTable, KeyValueList, Section, SectionHead } from "@/components/ui";
import { OPEN_STANDARDS, SECURITY_PRACTICES, TRUST_CERTS, TRUST_FEATURED } from "@/data/company-pages-2";
import company from "@/data/mockup/company.json";
import { MEMBER_LOGO, MEMBER_URL } from "@/data/partner-logos";
import { REGULATORY_ROWS } from "@/data/regulatory";
import { buildMetadata } from "@/lib/seo";

const PATH = "/trust-center";
const DOCS = "/contact";

export const metadata: Metadata = buildMetadata({
  title: "Trust Center",
  description: "Security, compliance and certifications: TrustCA eIDAS and NIS2 certification, ISO 27001, 9001 and 14001, FIDO2 server certification, memberships and responsible disclosure.",
  path: PATH,
});

export default function TrustCenterPage() {
  return (
    <PageShell
      path={PATH}
      aside={<TreeDiagram />}
      eyebrow="Trust Center"
      title="Security, compliance and certifications."
      label="Trust Center"
      lead="How SAVIS protects the trust services, keys and data our customers rely on."
      actions={<Button href={DOCS} onBand>Request compliance documents</Button>}
      cta={false}
    >
      <JumpBar
        links={[
          { href: "#certifications", label: "Certifications" },
          { href: "#regulatory", label: "Regulatory coverage" },
          { href: "#memberships", label: "Memberships" },
          { href: "#practices", label: "Security practices" },
          { href: "#standards", label: "Open standards" },
        ]}
        actions={<Button href={DOCS}>Request documents</Button>}
      />

      <PageFilm slug="film-trust" title="Our certifications, on video" text="EU eIDAS for TrustCA remote signing, timestamp and eSeal, the NEAC license, and ISO-certified management systems." label="SAVIS Trust Center: Security, compliance and certifications" />

      <Section id="certifications">
        <SectionHead eyebrow="Certifications & compliance" title="Independent assurance" />
        <div className="sv-tcfeat">
          <CertViewer src="/images/company/tayllorcox-certificate.webp" alt="TAYLLORCOX PCEB certificate PCEB 26/08/10 for TrustCA Qualified Remote Signing, QTSA and eSeal" />
        <div className="sv-card sv-info">
          <span className="sv-eyebrow">{TRUST_FEATURED.label}</span>
          <h3 style={{ margin: 0 }}>{TRUST_FEATURED.title}</h3>
          <p style={{ margin: 0 }}>{TRUST_FEATURED.text}</p>
          <KeyValueList items={TRUST_FEATURED.facts} />
          <p style={{ margin: 0, color: "var(--muted)" }}>{TRUST_FEATURED.verify}</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}><Button href="/products/remote-signing">TrustCA Remote Signing</Button><Button href={DOCS} variant="ghost">Request the certificate and audit summary →</Button></div>
        </div>
        </div>
        <div className="sv-grid" style={{ marginTop: "var(--space-30)" }}>
          {TRUST_CERTS.map(([tag, t, d]) => <Card key={t} title={t}>{tag}. {d}</Card>)}
        </div>
      </Section>

      <Section tone="surface" id="regulatory">
        <SectionHead eyebrow="Regulatory coverage" title="Built for the rules in every market we serve" />
        <p style={{ maxWidth: 820, margin: "0 0 var(--space-18)", color: "var(--muted)" }}>
          SAVIS solutions are designed to help customers meet the standards and regulations that apply where our offices and customers operate. Compliance of a full system always depends on its complete implementation, processes and infrastructure.
        </p>
        <DataTable
          caption="Standards and regulations by market"
          columns={["Market", "Standards and regulations"]}
          rows={REGULATORY_ROWS.map((r) => [
            <>{r.market}{r.region && <><br /><small style={{ fontWeight: 500, color: "var(--muted)" }}>{r.region}</small></>}</>,
            r.standards,
          ])}
        />
      </Section>

      <Section id="memberships">
        <SectionHead eyebrow="Memberships" title="Standards bodies and associations" />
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

      <Section tone="surface" id="practices">
        <SectionHead eyebrow="Security practices" title="Built in, not bolted on" />
        <div className="sv-grid">
          <InfoCard label="How we operate" items={SECURITY_PRACTICES} />
          <div className="sv-card sv-info">
            <span className="sv-eyebrow">Report a vulnerability</span>
            <h3 style={{ margin: 0 }}>Responsible disclosure</h3>
            <p style={{ margin: 0 }}>
              Found a security issue in a SAVIS product or service? Contact our team at{" "}
              <a href="mailto:info@savis-group.com?subject=Security%20report">info@savis-group.com</a> with the subject line “Security report”.
            </p>
          </div>
        </div>
      </Section>

      <Section id="standards">
        <SectionHead eyebrow="Open standards" title="The whole portfolio is built on open standards - no vendor lock-in" />
        <DataTable
          caption="Standards and protocols by layer, with the SAVIS products that implement them"
          columns={["Layer", "Standards & protocols", "SAVIS products"]}
          rows={OPEN_STANDARDS}
        />
      </Section>
    </PageShell>
  );
}
