/** The SAVIS videos hosted with the website (public/video). */
export type FilmId = "brand" | "services";

export interface Film {
  src: string;
  poster: string;
  /** Heading of the card that opens the video. */
  title: string;
  text: string;
  /** Name of the video, shown under the player. */
  label: string;
}

export const FILMS: Record<FilmId, Film> = {
  brand: {
    src: "/video/savis-story.mp4",
    poster: "/images/company/film-poster.jpg",
    title: "Our history, vision, growth and global reach",
    text: "Twenty-two years of digital trust, from Vietnam to the world, in under two minutes.",
    label: "SAVIS Group: our history, vision, growth and global reach",
  },
  services: {
    src: "/video/film-services.mp4",
    poster: "/images/company/film-services.jpg",
    title: "Assess, design, deploy and operate.",
    text: "How SAVIS services take a project from the first assessment to day-to-day operation.",
    label: "SAVIS Services: Assess, design, deploy and operate",
  },
};

/** A product film: shown on its pillar page and next to the product. Add an entry when the video file is in public/video. */
export interface ProductFilm extends Film {
  /** Pillar id (identity, cyber, gov, finance, ai). */
  pillar: string;
  /** Product the film is about; its chip on the pillar page gets a play mark. */
  product?: string;
}
export const PRODUCT_FILMS: ProductFilm[] = [];
export const filmsOfPillar = (pillar: string) => PRODUCT_FILMS.filter((f) => f.pillar === pillar);
export const filmOfProduct = (slug: string) => PRODUCT_FILMS.find((f) => f.product === slug);

/** Films shown in the "Watch" strip of the solutions page: product films when there are any, otherwise the company films. */
export const stripFilms = (): Film[] => (PRODUCT_FILMS.length ? PRODUCT_FILMS : [FILMS.brand, FILMS.services]);
