import { describe, expect, it } from "vitest";
import { createMemoryRateLimiter } from "@/lib/rate-limit";

describe("createMemoryRateLimiter", () => {
  it("allows up to max hits per window, then blocks with a retry delay", () => {
    let now = 0;
    const limiter = createMemoryRateLimiter(2, 1000, () => now);
    expect(limiter.hit("a").allowed).toBe(true);
    now = 100;
    expect(limiter.hit("a").allowed).toBe(true);
    now = 200;
    const blocked = limiter.hit("a");
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterMs).toBe(800);
    expect(limiter.hit("b").allowed).toBe(true);
  });

  it("frees slots once the window has passed", () => {
    let now = 0;
    const limiter = createMemoryRateLimiter(1, 1000, () => now);
    limiter.hit("a");
    now = 1000;
    expect(limiter.hit("a").allowed).toBe(true);
  });
});
