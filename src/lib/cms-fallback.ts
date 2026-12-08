/** True while `next build` prerenders pages. The build (and the Docker build) has no database. */
export const isBuilding = () => process.env.NEXT_PHASE === "phase-production-build";

/**
 * Decides what a reader does when the CMS cannot be read. During the build, and in local development, it logs and lets the
 * caller use its bundled fallback. In a production server it rethrows: the render fails, so Next keeps serving the last
 * good page (and `unstable_cache` stores nothing) instead of caching bundled data or a "page not found".
 */
export function fallBackOrThrow(err: unknown, what: string): void {
  if (!isBuilding() && process.env.NODE_ENV === "production") throw err;
  console.warn(`CMS unavailable, using ${what}:`, err instanceof Error ? err.message : err);
}
