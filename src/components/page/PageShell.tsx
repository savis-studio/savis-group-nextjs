import type { ReactNode } from "react";
import { JsonLd } from "@/components/seo/JsonLd";
import { Button, CtaBanner, Hero, Section } from "@/components/ui";
import type { Crumb } from "@/components/ui/Hero";
import { journeyFor } from "@/lib/journey-bar";
import { breadcrumbLd } from "@/lib/seo";
import { DeferredNetwork } from "@/components/home/Deferred";
import { JourneyBar } from "./JourneyBar";

export interface PageShellProps {
  /** Path of this page, used for the last breadcrumb in structured data. */
  path: string;
  title: ReactNode;
  accent?: string;
  eyebrow?: string;
  lead?: ReactNode;
  /** Levels between Home and this page, for example [{ label: "Solutions", href: "/solutions" }]. */
  trail?: Array<{ label: string; href: string }>;
  /** Short label for this page in the breadcrumb; defaults to the title when it is a string. */
  label?: string;
  /** Shorter text for the visible breadcrumb only; the structured data keeps the label. */
  shortLabel?: string;
  aside?: ReactNode;
  /** Decoration drawn behind the hero text; the drifting glow and node network by default. */
  backdrop?: ReactNode;
  /** Class of the <main> element. */
  className?: string;
  /** Page-level buttons shown in the hero. */
  actions?: ReactNode;
  /** Closing "Talk to an expert" banner. On by default. */
  cta?: boolean;
  /** Hide the "Your next step" bar. */
  journey?: false;
  children?: ReactNode;
}

/**
 * Frame for every sub-page: hero with visible breadcrumb, breadcrumb structured data, the page body and the closing CTA.
 * Compose the body from Section / SectionHead; alternate default and surface tones down the page.
 */
export function PageShell({ path, title, accent, eyebrow, lead, trail = [], label, shortLabel, aside, backdrop, className, actions, cta = true, journey, children }: PageShellProps) {
  const current = label ?? (typeof title === "string" ? title : "");
  const crumbs: Crumb[] = [{ label: "Home", href: "/" }, ...trail, { label: shortLabel ?? current }];
  return (
    <main className={className}>
      <JsonLd data={breadcrumbLd([...trail.map((t) => ({ name: t.label, path: t.href })), { name: current, path }])} />
      <Hero title={title} accent={accent} eyebrow={eyebrow} lead={lead} crumbs={crumbs} aside={aside} backdrop={backdrop ?? <><div className="sv-hx" aria-hidden="true"><i className="sv-hx__a1" /><i className="sv-hx__a2" /><i className="sv-hx__a3" /><i className="sv-hx__grid" /></div><DeferredNetwork /></>}>
        {actions}
      </Hero>
      {children}
      {cta && (
        <Section tone="surface">
          <CtaBanner title="Talk to a SAVIS solution expert" action={<Button href="/contact" onBand>Contact us</Button>}>
            From a first workshop to 24/7 operation.
          </CtaBanner>
        </Section>
      )}
      {journey !== false && (() => { const j = journeyFor(path); return j ? <JourneyBar spec={j} /> : null; })()}
    </main>
  );
}
