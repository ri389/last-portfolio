import { describe, expect, it, vi } from "vitest";
import { handleContact } from "@/lib/contact-handler";
import { contactSchema } from "@/lib/contact-schema";
import type { Mailer } from "@/lib/mailer";
import { createMemoryRateLimiter } from "@/lib/rate-limit";

const valid = { name: "Awa Diallo", email: "awa@example.com", message: "Bonjour, parlons d'une mission." };

const request = (body: unknown, ip = "1.2.3.4") =>
  new Request("http://localhost/api/contact", {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": ip },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });

const setup = (mailer: Mailer | null = { send: vi.fn().mockResolvedValue(undefined) }) => ({
  mailer,
  limiter: createMemoryRateLimiter(2, 60_000),
  log: vi.fn(),
});

describe("contactSchema", () => {
  it("trims and accepts a valid message", () => {
    const r = contactSchema.safeParse({ ...valid, name: "  Awa  " });
    expect(r.success && r.data.name).toBe("Awa");
  });

  it("trims the email before checking its format", () => {
    const r = contactSchema.safeParse({ ...valid, email: "  awa@example.com " });
    expect(r.success && r.data.email).toBe("awa@example.com");
  });

  it("rejects short messages and bad emails with French messages", () => {
    const r = contactSchema.safeParse({ name: "", email: "nope", message: "court" });
    expect(r.success).toBe(false);
    const messages = r.success ? [] : r.error.issues.map((i) => i.message);
    expect(messages).toContain("Indique ton nom.");
    expect(messages).toContain("Indique un email valide.");
    expect(messages).toContain("Écris un message d'au moins 10 caractères.");
  });
});

describe("handleContact", () => {
  it("sends a valid message", async () => {
    const deps = setup();
    const res = await handleContact(request(valid), deps);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(deps.mailer!.send).toHaveBeenCalledWith(expect.objectContaining({ email: valid.email }));
  });

  it("returns field errors on invalid input", async () => {
    const res = await handleContact(request({ ...valid, email: "x" }), setup());
    expect(res.status).toBe(422);
    const body = await res.json();
    expect(body.fields.email).toBe("Indique un email valide.");
  });

  it("rejects malformed JSON", async () => {
    const res = await handleContact(request("{oops"), setup());
    expect(res.status).toBe(400);
  });

  it("silently drops honeypot submissions", async () => {
    const deps = setup();
    const res = await handleContact(request({ ...valid, website: "http://spam" }), deps);
    expect(res.status).toBe(200);
    expect(deps.mailer!.send).not.toHaveBeenCalled();
  });

  it("rate limits per IP", async () => {
    const deps = setup();
    await handleContact(request(valid), deps);
    await handleContact(request(valid), deps);
    const res = await handleContact(request(valid), deps);
    expect(res.status).toBe(429);
    expect(res.headers.get("Retry-After")).toBeTruthy();
    expect((await handleContact(request(valid, "5.6.7.8"), deps)).status).toBe(200);
  });

  it("answers 503 when mail is not configured", async () => {
    const res = await handleContact(request(valid), setup(null));
    expect(res.status).toBe(503);
    expect((await res.json()).error).toBe("unavailable");
  });

  it("answers 502 and logs when the provider fails", async () => {
    const deps = setup({ send: vi.fn().mockRejectedValue(new Error("down")) });
    const res = await handleContact(request(valid), deps);
    expect(res.status).toBe(502);
    expect(deps.log).toHaveBeenCalled();
  });
});
