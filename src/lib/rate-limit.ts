/**
 * Best-effort limit per IP address (per /64 for IPv6, see rateKey) for the public forms. In memory, so it resets on restart and is per instance;
 * Cloudflare is the real guard. Returns true when the caller is over the limit.
 *
 * Work per call is bounded: a key keeps at most `max` timestamps (a refused call is not recorded), and when more
 * than `maxKeys` keys are held the least recently seen one is dropped, instead of scanning the whole map.
 */
export function rateLimiter(max = 5, windowMs = 10 * 60 * 1000, maxKeys = 5000) {
  // Map keeps insertion order; re-inserting a key on every call makes the first key the least recently seen.
  const hits = new Map<string, number[]>();
  return (key: string): boolean => {
    key = rateKey(key);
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

/**
 * The bucket an address is counted in. An IPv6 client usually holds a whole /64, so it is counted by that prefix;
 * an IPv4-mapped IPv6 address counts as its IPv4 address. IPv4 and anything unparsable are used as they are.
 */
export function rateKey(ip: string): string {
  if (!ip.includes(":")) return ip;
  const addr = ip.split("%")[0].toLowerCase();
  const mapped = /^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/.exec(addr);
  if (mapped) return mapped[1];
  const halves = addr.split("::");
  if (halves.length > 2) return addr;
  const head = halves[0] ? halves[0].split(":") : [];
  const tail = halves.length === 2 && halves[1] ? halves[1].split(":") : [];
  const groups = halves.length === 2 ? [...head, ...Array<string>(Math.max(0, 8 - head.length - tail.length)).fill("0"), ...tail] : head;
  if (groups.length < 4 || groups.slice(0, 4).some((g) => !/^[0-9a-f]{1,4}$/.test(g))) return addr;
  return `${groups.slice(0, 4).map((g) => parseInt(g, 16).toString(16)).join(":")}::/64`;
}

/** The visitor's address as Cloudflare reports it. */
export const clientIp = (h: { get(name: string): string | null }) =>
  h.get("cf-connecting-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
