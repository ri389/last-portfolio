import { describe, expect, it, vi } from "vitest";
import { isMailConfigured, parseEnv } from "@/lib/env";

describe("parseEnv", () => {
  it("applies defaults and treats empty strings as unset", () => {
    const env = parseEnv({ RESEND_API_KEY: "", NODE_ENV: "test" });
    expect(env.RESEND_API_KEY).toBeUndefined();
    expect(env.RATE_LIMIT_MAX).toBe(5);
    expect(isMailConfigured(env)).toBe(false);
  });

  it("rejects an invalid email with a readable message", () => {
    expect(() => parseEnv({ CONTACT_TO_EMAIL: "not-an-email" })).toThrow(/CONTACT_TO_EMAIL/);
  });

  it("detects a complete mail configuration", () => {
    const env = parseEnv({ RESEND_API_KEY: "re_x", CONTACT_TO_EMAIL: "me@example.com", NODE_ENV: "test" });
    expect(isMailConfigured(env)).toBe(true);
  });
});

describe("parseEnv in production", () => {
  it("warns (and does not crash) when mail is not configured", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(() => parseEnv({ NODE_ENV: "production" })).not.toThrow();
    expect(warn).toHaveBeenCalledOnce();
  });
});
