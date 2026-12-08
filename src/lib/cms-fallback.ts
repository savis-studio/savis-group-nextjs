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

/** How long after a connection failure every read fails at once, without touching the database. */
const COOLDOWN_MS = 10_000;

// On globalThis so every route bundle in the process shares one state.
const state: { downUntil: number; tripped: boolean; probing: boolean } =
  ((globalThis as { __savisDatabase?: typeof state }).__savisDatabase ??= { downUntil: 0, tripped: false, probing: false });

/** Error codes and messages of a database that cannot be reached (as opposed to a bad query). */
const CONNECTION_CODES = new Set(["ENOTFOUND", "EAI_AGAIN", "ECONNREFUSED", "ECONNRESET", "ETIMEDOUT", "EHOSTUNREACH", "ENETUNREACH", "EPIPE", "57P01", "57P02", "57P03"]);
const CONNECTION_TEXT = /timeout exceeded when trying to connect|timeout expired|Connection terminated|cannot connect to Postgres|ENOTFOUND|ECONNREFUSED|database is unavailable/i;

function isConnectionError(err: unknown): boolean {
  for (let e = err, depth = 0; e && depth < 6; e = (e as { cause?: unknown }).cause, depth++) {
    const { code, message } = e as { code?: unknown; message?: unknown };
    if (typeof code === "string" && (CONNECTION_CODES.has(code) || code.startsWith("08"))) return true;
    if (typeof message === "string" && CONNECTION_TEXT.test(message)) return true;
  }
  return false;
}

/**
 * Runs a database read behind a circuit breaker. Once a read fails because the database cannot be reached, every read
 * fails at once for COOLDOWN_MS; then one read at a time probes it, and the first success closes the breaker. Without
 * this, each uncached render waits for its own connection attempt (a DNS lookup for a stopped container can take many
 * seconds and ties up libuv's small thread pool), so requests pile up for minutes during an outage.
 */
export async function withDatabase<T>(read: () => Promise<T>): Promise<T> {
  if (state.tripped && (Date.now() < state.downUntil || state.probing)) {
    throw new Error("The database is unavailable (failing fast after a recent connection error).");
  }
  const probe = state.tripped;
  if (probe) state.probing = true;
  try {
    const result = await read();
    state.tripped = false;
    return result;
  } catch (err) {
    if (isConnectionError(err)) {
      state.tripped = true;
      state.downUntil = Date.now() + COOLDOWN_MS;
    }
    throw err;
  } finally {
    if (probe) state.probing = false;
  }
}
