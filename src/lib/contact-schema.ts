import * as z from "zod/mini";
import { t } from "@/i18n";

/** Shared by the form (client) and /api/contact (server). */
export const MESSAGE_MIN = 10;
export const MESSAGE_MAX = 5000;

/** Hidden field: humans leave it empty, naive bots fill it. */
export const HONEYPOT_FIELD = "website";

export const contactSchema = z.object({
  name: z.string().check(z.trim(), z.minLength(1, t.contact.errors.name), z.maxLength(120, t.contact.errors.name)),
  email: z
    .string()
    .check(z.trim(), z.email(t.contact.errors.email), z.maxLength(254, t.contact.errors.email)),
  message: z
    .string()
    .check(
      z.trim(),
      z.minLength(MESSAGE_MIN, t.contact.errors.messageShort),
      z.maxLength(MESSAGE_MAX, t.contact.errors.messageLong),
    ),
  [HONEYPOT_FIELD]: z.optional(z.string()),
});

export type ContactInput = z.infer<typeof contactSchema>;
export type ContactField = "name" | "email" | "message";

/** First error message per field, for inline display. */
export function fieldErrors(error: z.core.$ZodError): Partial<Record<ContactField, string>> {
  const out: Partial<Record<ContactField, string>> = {};
  for (const issue of error.issues) {
    const key = issue.path[0];
    if ((key === "name" || key === "email" || key === "message") && !out[key]) out[key] = issue.message;
  }
  return out;
}

/** API response contract. */
export type ContactResponse =
  | { ok: true }
  | {
      ok: false;
      error: "validation" | "rate_limited" | "unavailable" | "server";
      message: string;
      fields?: Partial<Record<ContactField, string>>;
    };
