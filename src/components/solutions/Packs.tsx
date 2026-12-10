import { PACKS } from "@/data/packs";
import { getProduct } from "@/lib/content";
import { SolutionPacks } from "./SolutionPacks";

/** Solution packages; pass `fixed` (an industry cluster key) to show one cluster only. */
export function Packs({ fixed, tone }: { fixed?: string; tone?: "surface" }) {
  const names: Record<string, string> = {};
  for (const p of PACKS) for (const s of p[3]) { const x = getProduct(s); if (x) names[s] = x.name; }
  return <SolutionPacks names={names} fixed={fixed} tone={tone} />;
}
