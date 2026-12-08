import type { ComponentProps } from "react";
import { Thumb } from "@/components/ui/Thumb";
import { ProductCard } from "@/components/ui/ProductCard";
import { filmOfProduct } from "@/lib/films-server";
import { productThumb, type ThumbSpec } from "@/lib/thumbs";
import { roleTags } from "@/lib/content";

type Product = { slug: string; name: string; desc: string; pillar: string; role?: string | null; isNew?: boolean | null };

/** A product card as the mockup draws it: the poster of the product video with a play button, edge to edge. */
export function ProductTile({ p, className, ...rest }: { p: Product } & Omit<ComponentProps<typeof ProductCard>, "name" | "description" | "tags" | "href" | "thumb">) {
  const film = filmOfProduct(p.slug);
  return (
    <ProductCard
      {...rest}
      className={film ? `has-th${className ? ` ${className}` : ""}` : className}
      thumb={film
        ? <span className="sv-prod__th" aria-hidden="true"><img src={film.poster} alt="" loading="lazy" /><em /></span>
        : <Thumb spec={productThumb(p as { slug: string; name: string; pillar: string }) as ThumbSpec} />}
      name={p.name}
      description={p.desc}
      tags={roleTags(p as never)}
      href={`/products/${p.slug}`}
    />
  );
}
