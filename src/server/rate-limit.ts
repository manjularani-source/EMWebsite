import "server-only";

/**
 * Counts recent requests per visitor, in memory only. This suits one website process, as planned.
 * The limit is generous because Indian mobile networks put many families behind one address.
 */
export function createLimiter(limit: number, windowMs: number, maxVisitors = 10_000) {
  const seen = new Map<string, number[]>();

  return (visitor: string, now = Date.now()) => {
    const recent = (seen.get(visitor) ?? []).filter((t) => now - t < windowMs);
    if (recent.length >= limit) return false;
    recent.push(now);
    seen.delete(visitor); // re-adding keeps the map ordered by latest use
    seen.set(visitor, recent);
    if (seen.size > maxVisitors) seen.delete(seen.keys().next().value!);
    return true;
  };
}

/** The address added by our own proxy is the last one. Earlier ones can be faked by the sender. */
export const visitorAddress = (headers: Headers) => headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "unknown";
