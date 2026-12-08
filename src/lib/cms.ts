import config from "@payload-config";
import { unstable_cache } from "next/cache";
import { getPayload } from "payload";
import { industries as fallbackIndustries, pillars as fallbackPillars } from "@/components/layout/catalog";
import type { CatalogPillar } from "@/components/layout/catalog";
import { CATALOG_TAG } from "./cache-tags";
import { fallBackOrThrow, isBuilding, withDatabase } from "./cms-fallback";

export interface Catalog {
  pillars: CatalogPillar[];
  industries: Array<{ id: string; name: string }>;
}

/** Reads the CMS. Throws when the database is unreachable, so a failure is never cached. */
const readCatalog = unstable_cache(
  (): Promise<Catalog | null> =>
    withDatabase(async () => {
      const payload = await getPayload({ config });
      const [p, i] = await Promise.all([
        payload.find({ collection: "pillars", limit: 50, sort: "n", depth: 0 }),
        payload.find({ collection: "industries", limit: 100, sort: "createdAt", depth: 0 }),
      ]);
      if (p.docs.length === 0) return null;
      return {
        pillars: p.docs.map((d) => ({
          id: d.slug,
          n: d.n,
          name: d.name,
          short: d.short,
          pitch: d.pitch ?? "",
          groups: (d.groups ?? []).map((g) => ({ name: g.name, items: (g.items ?? []).map((it) => it.name) })),
        })),
        industries: i.docs.length > 0 ? i.docs.map((d) => ({ id: d.slug, name: d.name })) : fallbackIndustries,
      };
    }),
  ["catalog"],
  { tags: [CATALOG_TAG], revalidate: 60 },
);

/**
 * Pillars and industries for the header and footer. Falls back to the bundled catalogue when the CMS is empty. When the
 * database cannot be read, a production server throws so the last good page stays (see cms-fallback.ts).
 */
export async function getCatalog(): Promise<Catalog> {
  // No database while `next build` prerenders pages (and in the Docker build): use the bundled catalogue.
  if (isBuilding()) return { pillars: fallbackPillars, industries: fallbackIndustries };
  try {
    const catalog = await readCatalog();
    if (catalog) return catalog;
  } catch (err) {
    fallBackOrThrow(err, "bundled catalog");
  }
  return { pillars: fallbackPillars, industries: fallbackIndustries };
}
