import config from "@payload-config";
import { getPayload } from "payload";
import { withDatabase } from "@/lib/cms-fallback";

// Never prerendered or cached: each request asks the database.
export const dynamic = "force-dynamic";

const HEADERS = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };
const TIMEOUT_MS = 4000;

/**
 * Health check for Docker and deploy.sh: 200 when the app can read the database, 503 otherwise. It answers with a fixed
 * body and no error detail, so it is harmless in public (the Cloudflare Tunnel exposes every path).
 */
export async function GET() {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const payload = await getPayload({ config });
    await Promise.race([
      // Behind the same breaker as the page readers, so a probe every 10 s cannot pile up connection attempts.
      withDatabase(() => payload.count({ collection: "pillars" })),
      new Promise((_, reject) => { timer = setTimeout(() => reject(new Error("database timeout")), TIMEOUT_MS); }),
    ]);
    return Response.json({ ok: true }, { headers: HEADERS });
  } catch (err) {
    console.error("Health check failed:", err instanceof Error ? err.message : err);
    return Response.json({ ok: false }, { status: 503, headers: HEADERS });
  } finally {
    clearTimeout(timer);
  }
}
