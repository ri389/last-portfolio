import { t } from "@/i18n";
import { contactSchema, fieldErrors, HONEYPOT_FIELD, type ContactResponse } from "./contact-schema";
import type { Mailer } from "./mailer";
import type { RateLimiter } from "./rate-limit";

export interface ContactDeps {
  mailer: Mailer | null;
  limiter: RateLimiter;
  log?: (msg: string, err?: unknown) => void;
}

const json = (body: ContactResponse, status: number, headers?: HeadersInit) =>
  Response.json(body, { status, headers });

export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
}

/** POST /api/contact, framework-agnostic so it can be unit tested. */
export async function handleContact(request: Request, deps: ContactDeps): Promise<Response> {
  const log = deps.log ?? console.error;

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return json({ ok: false, error: "validation", message: t.contact.errors.unknown }, 400);
  }

  const parsed = contactSchema.safeParse(payload);
  if (!parsed.success) {
    return json(
      { ok: false, error: "validation", message: t.contact.errors.unknown, fields: fieldErrors(parsed.error) },
      422,
    );
  }

  // Honeypot filled: pretend success so bots learn nothing, send nothing.
  if (parsed.data[HONEYPOT_FIELD]) return json({ ok: true }, 200);

  const { allowed, retryAfterMs } = deps.limiter.hit(clientIp(request));
  if (!allowed) {
    return json(
      { ok: false, error: "rate_limited", message: t.contact.errors.rateLimited },
      429,
      { "Retry-After": String(Math.ceil(retryAfterMs / 1000)) },
    );
  }

  if (!deps.mailer) {
    return json({ ok: false, error: "unavailable", message: t.contact.errors.unavailable }, 503);
  }

  try {
    await deps.mailer.send(parsed.data);
    return json({ ok: true }, 200);
  } catch (err) {
    log("[contact] send failed", err);
    return json({ ok: false, error: "server", message: t.contact.errors.unavailable }, 502);
  }
}
