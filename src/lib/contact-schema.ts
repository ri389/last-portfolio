import { z } from "zod";
import { t } from "@/i18n";

/** Shared by the form (client) and /api/contact (server). */
export const MESSAGE_MIN = 10;
export const MESSAGE_MAX = 5000;

/** Hidden field: humans leave it empty, naive bots fill it. */
export const HONEYPOT_FIELD = "website";

export const contactSchema = z.object({
  name: z.string().trim().min(1, t.contact.errors.name).max(120, t.contact.errors.name),
  email: z.string().trim().pipe(z.email(t.contact.errors.email)).pipe(z.string().max(254, t.contact.errors.email)),
  message: z
    .string()
    .trim()
    .min(MESSAGE_MIN, t.contact.errors.messageShort)
    .max(MESSAGE_MAX, t.contact.errors.messageLong),
  [HONEYPOT_FIELD]: z.string().optional(),
});

export type ContactInput = z.infer<typeof contactSchema>;
export type ContactField = "name" | "email" | "message";

/** First error message per field, for inline display. */
export function fieldErrors(error: z.ZodError): Partial<Record<ContactField, string>> {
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
