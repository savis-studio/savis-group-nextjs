import "server-only";
import { existsSync } from "node:fs";
import path from "node:path";
import { FILMS, PRODUCT_FILM_DEFS, type Film, type ProductFilm } from "@/data/films";
import { getProduct, pillarOfProduct } from "@/lib/content";

const hasPoster = (url: string) => existsSync(path.join(process.cwd(), "public", url));
/** The videos are not in git or in public/: they live in films/ (a bind mount on the VPS) and are served by /film/[file]. */
const hasVideo = (slug: string) => existsSync(path.join(process.cwd(), "films", `${slug}.mp4`));

/** Product films whose video and poster files are in public/. Read once per server process. */
let cache: ProductFilm[] | undefined;
export function productFilms(): ProductFilm[] {
  if (cache && process.env.NODE_ENV === "production") return cache;
  cache = PRODUCT_FILM_DEFS.flatMap(([slug, name, text]) => {
    const product = getProduct(slug);
    const src = `/film/${slug}.mp4`;
    const poster = `/images/video/${slug}.jpg`;
    if (!product || !hasVideo(slug) || !hasPoster(poster)) return [];
    return [{ src, poster, title: name, text, label: `${name}: ${text}`, pillar: pillarOfProduct(product)?.id ?? "", product: slug }];
  });
  return cache;
}

export const filmsOfPillar = (pillar: string) => productFilms().filter((f) => f.pillar === pillar);
export const filmOfProduct = (slug: string) => productFilms().find((f) => f.product === slug);

/** Films shown in the "Watch" strip of the solutions page: product films when there are any, otherwise the company films. */
export const stripFilms = (): Film[] => {
  const all = productFilms();
  return all.length ? all : [FILMS.brand, FILMS.services];
};

/** A page film that is not a product film (Trust Center, PQC Lab): its video is in films/<slug>.mp4 and its poster in public/images/video. Nothing when either file is missing. */
export function pageFilm(slug: string, label: string): Film | undefined {
  const poster = `/images/video/${slug}.jpg`;
  if (!hasVideo(slug) || !hasPoster(poster)) return undefined;
  return { src: `/film/${slug}.mp4`, poster, title: label, text: "", label };
}
