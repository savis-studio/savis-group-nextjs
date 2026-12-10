import { MOBARCH_LEGEND, MOBARCH_SVG } from "@/data/mobarch";
import { Section, SectionHead } from "@/components/ui";
import { SmartLink } from "@/components/ui/SmartLink";

// The diagram links to products with mockup hashes; turn them into site paths.
const SVG = MOBARCH_SVG.replace(/href="#p-([a-z0-9-]+)"/g, 'href="/products/$1"');

/** Reference architecture: how adaptive mobile app defense fits into a bank. `current` highlights one product box. */
export function BankIntegration({ current, name, tone }: { current?: string; name?: string; tone?: "surface" }) {
  return (
    <Section tone={tone} id="bank-integration">
      <SectionHead eyebrow="Bank integration" title={name ? `How ${name} fits into your bank` : "How mobile app defense fits into your bank"} />
      <p className="sv-ma__lead">
        {name ? `${name} is one part of a connected trust layer.` : "SAVIS products form one connected trust layer."} Protection starts inside the app, device and fraud risk shape each decision, step-up authentication and transaction signing protect sensitive actions, and every request reaches Core Banking, the Digital Banking Platform, LOS, CRM, payments and Open Banking partners through one controlled gateway, with SAVIS AI SOC watching the whole flow. <SmartLink href="/insights/adaptive-mobile-app-defense-banks">Read the full analysis</SmartLink>.
      </p>
      <figure className="sv-ma" data-cur={current}>
        {current && <style>{`.sv-ma[data-cur="${current}"] a[href="/products/${current}"] rect:first-of-type{stroke:#FF6B00;stroke-width:4;stroke-opacity:1}`}</style>}
        <p className="sv-ma__hint">Swipe sideways to see the full diagram.</p>
        <div className="sv-ma__sc" dangerouslySetInnerHTML={{ __html: SVG }} />
        <ol>
          {MOBARCH_LEGEND.map(([n, t]) => <li key={n}><b>{n}</b><span>{t}</span></li>)}
        </ol>
        <figcaption>Reference integration architecture. Select a box to open the product. Source: SAVIS Research.</figcaption>
      </figure>
    </Section>
  );
}
