import { PACKS } from "@/data/packs";
import { getProduct } from "@/lib/content";
import { productThumb, thumbArt } from "@/lib/thumbs";
import { SolutionPacks, type PackArt } from "./SolutionPacks";

/** Solution packages; pass `fixed` (an industry cluster key) to show one cluster only. */
export function Packs({ fixed, tone }: { fixed?: string; tone?: "surface" }) {
  const names: Record<string, string> = {};
  for (const p of PACKS) for (const s of p[3]) { const x = getProduct(s); if (x) names[s] = x.name; }
  // Card art: the illustration of the pack's first product, in its colour family.
  const art: Record<string, PackArt> = {};
  PACKS.forEach((p, i) => {
    const x = p[3].map((s) => getProduct(s)).find(Boolean);
    if (!x) return;
    const t = { ...productThumb(x), lbl: `~pack-${i}` };
    art[p[0]] = { cls: t.cls, html: thumbArt(t) };
  });
  return <SolutionPacks names={names} art={art} fixed={fixed} tone={tone} />;
}
