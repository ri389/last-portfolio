/**
 * Sliding-window rate limiter kept in memory (per server instance).
 * See docs/decisions.md D7: swap for a shared store by implementing RateLimiter.
 */
export interface RateLimiter {
  /** Records a hit for `key`; returns whether it is allowed and when to retry. */
  hit(key: string): { allowed: boolean; retryAfterMs: number };
}

export function createMemoryRateLimiter(
  max: number,
  windowMs: number,
  now: () => number = Date.now,
): RateLimiter {
  const hits = new Map<string, number[]>();

  return {
    hit(key) {
      const t = now();
      const recent = (hits.get(key) ?? []).filter((at) => t - at < windowMs);
      if (recent.length >= max) {
        hits.set(key, recent);
        return { allowed: false, retryAfterMs: windowMs - (t - recent[0]!) };
      }
      recent.push(t);
      hits.set(key, recent);
      // Keep memory bounded on long-lived instances.
      if (hits.size > 10_000) {
        for (const [k, v] of hits) if (v.every((at) => t - at >= windowMs)) hits.delete(k);
      }
      return { allowed: true, retryAfterMs: 0 };
    },
  };
}
