import type { ProductFilm } from "@/data/films";
import { FilmGrid } from "@/components/solutions/FilmGrid";
import { Section, SectionHead } from "@/components/ui";

/** "Watch" strip of product videos at the end of use case, case study, industry and article pages. Nothing when no video applies. */
export function WatchStrip({ films }: { films: ProductFilm[] }) {
  if (!films.length) return null;
  return (
    <Section tone="surface" className="sv-watch" id="watch">
      <SectionHead eyebrow="Watch" title={films.length > 1 ? "The products behind it, in short videos" : "The product behind it, in a short video"} />
      <FilmGrid films={films} strip />
    </Section>
  );
}
