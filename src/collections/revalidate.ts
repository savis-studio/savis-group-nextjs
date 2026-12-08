import { revalidatePath, revalidateTag } from "next/cache";
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from "payload";
import { CATALOG_TAG, INSIGHTS_TAG, REPORTS_TAG } from "../lib/cache-tags";

/** Runs a purge, skipping it outside a Next request (seed and import scripts) or when the caller asked to. */
function purge(context: Record<string, unknown> | undefined, run: () => void): void {
  if (context?.disableRevalidate) return;
  try {
    run();
  } catch {
    /* not inside a Next.js request */
  }
}

const purgeCatalog = () => {
  revalidateTag(CATALOG_TAG, { expire: 0 });
  revalidatePath("/", "layout");
};

/** Refresh the header and footer after catalogue edits. */
export const revalidateSite: CollectionAfterChangeHook = ({ doc, context }) => {
  purge(context, purgeCatalog);
  return doc;
};

/** The same after a pillar or an industry is deleted, so the menus drop it at once. */
export const revalidateSiteAfterDelete: CollectionAfterDeleteHook = ({ context }) => {
  purge(context, purgeCatalog);
};

/** Articles and reports carry their cover and pictures (URL, alt text, size) in the cached lists, so refresh those. */
const purgeContent = () => {
  revalidateTag(INSIGHTS_TAG, { expire: 0 });
  revalidateTag(REPORTS_TAG, { expire: 0 });
};

/** After a picture is replaced or edited (not on upload: a new picture is not used anywhere yet). */
export const revalidateMediaUsers: CollectionAfterChangeHook = ({ doc, operation, context }) => {
  if (operation === "update") purge(context, purgeContent);
  return doc;
};

export const revalidateMediaUsersAfterDelete: CollectionAfterDeleteHook = ({ context }) => {
  purge(context, purgeContent);
};
