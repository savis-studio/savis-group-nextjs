import type { Metadata } from "next";
import DATA from "@/data/mockup/investors-sections.json";
import { PageShell } from "@/components/page/PageShell";
import { Button } from "@/components/ui";
import { INVESTOR_EMAIL } from "@/data/company-pages-2";
import { hashToPath } from "@/lib/routes";
import { buildMetadata } from "@/lib/seo";
import "@/styles/investors.css";

const PATH = "/investors";
/** The mockup's markup links to its own hashes (#esg); on the site they are pages. */
const withPaths = (html: string) =>
  html
    .replace(/href="(#[^"]*)"/g, (_m, h: string) => `href="${hashToPath(h)}"`)
    // The markup also names About sections without the ab- prefix the About page uses for its ids.
    .replace(/href="\/about#(story|strategy)"/g, (_m, id: string) => `href="/about#ab-${id}"`);

const IR = `mailto:${INVESTOR_EMAIL}?subject=Investor%20materials`;

export const metadata: Metadata = buildMetadata({
  title: "Investors",
  description: "Investing in trusted digital infrastructure: SAVIS Group's investment highlights, 2026–2030 strategy, governance and how to request investor materials.",
  path: PATH,
});

/** Everything under the hero is the mockup's own markup (investment KPIs and highlights, strategy, financial adviser, governance, request access, legal note). */
export default function InvestorsPage() {
  return (
    <PageShell
      path={PATH}
      trail={[{ label: "Company", href: "/about" }]}
      aside={<div aria-hidden="true" dangerouslySetInnerHTML={{ __html: DATA.side }} />}
      eyebrow="Investors"
      title="Investing in trusted digital infrastructure."
      label="Investors"
      lead="SAVIS Group builds the identity, trust and security platforms that nations and enterprises run on. This page is for investors and strategic partners interested in our long-term growth."
      actions={
        <>
          <Button href={IR} onBand>Contact Investor Relations</Button>
          <Button href="/about#ab-strategy" variant="ghost" onBand>Strategy 2026–2030</Button>
        </>
      }
      cta={false}
    >
      <div className="mk-html" dangerouslySetInnerHTML={{ __html: withPaths(DATA.sections.join("\n")) }} />
    </PageShell>
  );
}
