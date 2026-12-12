"use client";

import { useId, useState, type FormEvent } from "react";
import {
  contactSchema,
  fieldErrors,
  HONEYPOT_FIELD,
  type ContactField,
  type ContactResponse,
} from "@/lib/contact-schema";
import { t } from "@/i18n";
import { buttonClass } from "./button";

type Status = { kind: "idle" } | { kind: "sending" } | { kind: "sent" } | { kind: "error"; message: string };

const fieldClass =
  "min-h-touch w-full rounded-field border border-line bg-[rgba(15,23,42,0.7)] px-[13px] py-[11px] text-base text-ink placeholder:text-muted/70 focus:border-cyan focus:shadow-[0_0_0_3px_rgba(34,211,238,0.18)] focus:outline-none aria-[invalid=true]:border-danger";

export function ContactForm() {
  const id = useId();
  const [errors, setErrors] = useState<Partial<Record<ContactField, string>>>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;

    const parsed = contactSchema.safeParse(data);
    if (!parsed.success) {
      const next = fieldErrors(parsed.error);
      setErrors(next);
      setStatus({ kind: "idle" });
      const first = (["name", "email", "message"] as const).find((f) => next[f]);
      if (first) form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    setErrors({});
    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const body = (await res.json().catch(() => null)) as ContactResponse | null;
      if (res.ok && body?.ok) {
        form.reset();
        setStatus({ kind: "sent" });
        return;
      }
      if (body && !body.ok) {
        if (body.fields) setErrors(body.fields);
        setStatus({ kind: "error", message: body.fields ? t.contact.errors.unknown : body.message });
        return;
      }
      setStatus({ kind: "error", message: t.contact.errors.unknown });
    } catch {
      setStatus({ kind: "error", message: t.contact.errors.network });
    }
  }

  const clearError = (field: ContactField) =>
    setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));

  const field = (name: ContactField) => ({
    id: `${id}-${name}`,
    name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${id}-${name}-error` : undefined,
    onInput: () => clearError(name),
  });

  const errorText = (name: ContactField) =>
    errors[name] ? (
      <p id={`${id}-${name}-error`} className="m-0 text-[13px] text-danger">
        {errors[name]}
      </p>
    ) : null;

  return (
    <form noValidate onSubmit={onSubmit} className="grid gap-3" aria-busy={status.kind === "sending"}>
      <div className="grid gap-1.5">
        <label htmlFor={`${id}-name`} className="text-sm text-muted">
          {t.contact.name}
        </label>
        <input {...field("name")} autoComplete="name" required maxLength={120} placeholder="Awa Diallo" className={fieldClass} />
        {errorText("name")}
      </div>
      <div className="grid gap-1.5">
        <label htmlFor={`${id}-email`} className="text-sm text-muted">
          {t.contact.email}
        </label>
        <input
          {...field("email")}
          type="email"
          autoComplete="email"
          inputMode="email"
          required
          placeholder="awa@entreprise.com"
          className={fieldClass}
        />
        {errorText("email")}
      </div>
      <div className="grid gap-1.5">
        <label htmlFor={`${id}-message`} className="text-sm text-muted">
          {t.contact.message}
        </label>
        <textarea
          {...field("message")}
          required
          rows={4}
          maxLength={5000}
          placeholder="On cherche un dev fullstack pour…"
          className={`${fieldClass} min-h-24 resize-y`}
        />
        {errorText("message")}
      </div>

      {/* Honeypot: hidden from people and assistive tech, tempting for bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={`${id}-${HONEYPOT_FIELD}`}>{t.contact.honeypot}</label>
        <input id={`${id}-${HONEYPOT_FIELD}`} name={HONEYPOT_FIELD} type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div>
        <button type="submit" disabled={status.kind === "sending"} className={buttonClass("primary", "disabled:opacity-70")}>
          {status.kind === "sending" ? t.contact.sending : `${t.contact.submit} →`}
        </button>
      </div>

      <div role="status" aria-live="polite" className="min-h-0">
        {status.kind === "sent" ? <p className="m-0 text-sm text-success">{t.contact.success}</p> : null}
        {status.kind === "error" ? <p className="m-0 text-sm text-danger">{status.message}</p> : null}
      </div>
    </form>
  );
}
