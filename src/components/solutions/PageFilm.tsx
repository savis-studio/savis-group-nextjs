import "@/styles/services.css";
import { FilmPoster } from "@/components/solutions/FilmPoster";
import { Section, SectionHead } from "@/components/ui";
import { pageFilm } from "@/lib/films-server";

/** "Watch" band with a film beside its text, as under the hero of Services, Trust Center and the PQC Lab. Nothing when the film's files are missing. */
export function PageFilm({ slug, title, text, label }: { slug: string; title: string; text: string; label: string }) {
  const film = pageFilm(slug, label);
  if (!film) return null;
  return (
    <Section id="watch">
      <div className="sv-watch">
        <div>
          <SectionHead eyebrow="Watch" title={title} />
          <p className="sv-watch__lead">{text}</p>
        </div>
        <FilmPoster src={film.src} poster={film.poster} caption={film.label} />
      </div>
    </Section>
  );
}
