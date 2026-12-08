/**
 * Best-effort limit per IP address for the public forms. In memory, so it resets on restart and is per instance;
 * Cloudflare is the real guard. Returns true when the caller is over the limit.
 *
 * Work per call is bounded: a key keeps at most `max` timestamps (a refused call is not recorded), and when more
 * than `maxKeys` keys are held the least recently seen one is dropped, instead of scanning the whole map.
 */
export function rateLimiter(max = 5, windowMs = 10 * 60 * 1000, maxKeys = 5000) {
  // Map keeps insertion order; re-inserting a key on every call makes the first key the least recently seen.
  const hits = new Map<string, number[]>();
  return (key: string): boolean => {
    const now = Date.now();
    const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
    const over = recent.length >= max;
    if (!over) recent.push(now);
    hits.delete(key);
    hits.set(key, recent);
    while (hits.size > maxKeys) {
      const oldest = hits.keys().next().value;
      if (oldest === undefined) break;
      hits.delete(oldest);
    }
    return over;
  };
}

/** The visitor's address as Cloudflare reports it. */
export const clientIp = (h: { get(name: string): string | null }) =>
  h.get("cf-connecting-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
