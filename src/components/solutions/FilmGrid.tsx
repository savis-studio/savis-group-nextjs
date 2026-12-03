import type { Film } from "@/data/films";
import { VideoButton } from "@/components/resources/VideoDialog";

/** Cards that open product films in a window. */
export function FilmGrid({ films, strip }: { films: Film[]; strip?: boolean }) {
  return (
    <div className={strip ? "sv-pfilms" : "sv-cols3"}>
      {films.map((f) => (
        <VideoButton key={f.src} film={f} className={strip ? "sv-pfilm sv-pfilm--strip" : "sv-pfilm"}>
          <span className="sv-pfilm__img" style={{ backgroundImage: `url(${f.poster})` }} aria-hidden="true">
            <i><svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M7 4.5v15l13-7.5z" /></svg></i>
          </span>
          <b>{f.title}</b>
          <span>{f.text}</span>
        </VideoButton>
      ))}
    </div>
  );
}
