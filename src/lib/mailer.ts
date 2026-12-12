import { Resend } from "resend";
import { fullName } from "@/content/profile";
import type { ContactInput } from "./contact-schema";
import { env, isMailConfigured } from "./env";

export interface Mailer {
  send(input: Pick<ContactInput, "name" | "email" | "message">): Promise<void>;
}

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Resend-backed mailer, or `null` when RESEND_API_KEY / CONTACT_TO_EMAIL are missing. */
export function createResendMailer(): Mailer | null {
  if (!isMailConfigured()) return null;
  const resend = new Resend(env.RESEND_API_KEY);

  return {
    async send({ name, email, message }) {
      const { error } = await resend.emails.send({
        from: env.CONTACT_FROM_EMAIL,
        to: env.CONTACT_TO_EMAIL!,
        replyTo: email,
        subject: `Portfolio — message de ${name}`,
        text: `${message}\n\n— ${name} <${email}>`,
        html: `<p>${escapeHtml(message).replace(/\n/g, "<br>")}</p><p>— ${escapeHtml(name)} &lt;${escapeHtml(email)}&gt;</p><p style="color:#888">Envoyé depuis le portfolio de ${escapeHtml(fullName)}.</p>`,
      });
      if (error) throw new Error(`Resend: ${error.name} ${error.message}`);
    },
  };
}
