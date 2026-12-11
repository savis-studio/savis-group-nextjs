import type { Metadata } from "next";
import { AboutBody } from "@/components/about/AboutBody";
import { PageShell } from "@/components/page/PageShell";
import { Button, SectionHead } from "@/components/ui";
import { buildMetadata } from "@/lib/seo";
import { DeferredGlobe } from "@/components/home/Deferred";
import { FilmSection } from "@/components/home/FilmSection";
import { FILMS } from "@/data/films";
import { getOffices } from "@/lib/content";

const PATH = "/about";

export const metadata: Metadata = buildMetadata({
  title: "About SAVIS Group",
  description: "A global technology company built on digital trust: founded in Hanoi in 2004, 700+ engineers, ten offices on four continents and national PKI since 2006.",
  path: PATH,
});

export default function AboutPage() {
  return (
    <PageShell
      path={PATH}
      eyebrow="About SAVIS Group"
      title="A global technology company built on digital trust."
      label="Company"
      actions={
        <>
          <Button href="/contact" onBand>Contact SAVIS</Button>
          <Button href="/careers" variant="ghost" onBand>Join us</Button>
        </>
      }
      aside={<DeferredGlobe offices={getOffices()} label="Globe showing SAVIS offices connected to Hanoi headquarters" />}
      cta={false}
    >
      <AboutBody
        film={
          <section className="sv-section sv-section--surface" id="ab-film">
            <div className="sv-wrap">
              <SectionHead eyebrow="Our story in motion" title="From Hanoi 2004 to Vision 2030" />
              <FilmSection src={FILMS.brand.src} poster={FILMS.brand.poster} caption={FILMS.brand.label} />
            </div>
          </section>
        }
      />
    </PageShell>
  );
}
