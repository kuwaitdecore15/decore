"use client";

import { useState, type FormEvent } from "react";
import { Send } from "lucide-react";
import { contactFormSchema } from "@/lib/validations";
import type { Dictionary } from "@/i18n/get-dictionary";

/**
 * Contact form — client-side zod validation with localized messages,
 * honeypot field ("company"), POSTs JSON to /api/contact.
 */

type Status = "idle" | "sending" | "success" | "error";
type FieldErrors = Partial<Record<"name" | "phone" | "email" | "message", string>>;

const inputCls =
  "w-full rounded-lg border border-charcoal/15 bg-white px-4 py-3.5 text-sm text-charcoal placeholder:text-stone2/70 transition focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/25";

export default function ContactForm({ dict }: { dict: Dictionary }) {
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<FieldErrors>({});

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = {
      name: (form.elements.namedItem("name") as HTMLInputElement).value,
      phone: (form.elements.namedItem("phone") as HTMLInputElement).value,
      email: (form.elements.namedItem("email") as HTMLInputElement).value,
      message: (form.elements.namedItem("message") as HTMLTextAreaElement).value,
      company: (form.elements.namedItem("company") as HTMLInputElement).value,
    };

    const parsed = contactFormSchema.safeParse(data);
    if (!parsed.success) {
      const next: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as keyof FieldErrors;
        if (next[field]) continue;
        if (field === "name") next.name = dict.validation.nameRequired;
        else if (field === "phone")
          next.phone = data.phone.trim()
            ? dict.validation.phoneInvalid
            : dict.validation.phoneRequired;
        else if (field === "email") next.email = dict.validation.emailInvalid;
        else if (field === "message") next.message = dict.validation.messageRequired;
      }
      setErrors(next);
      return;
    }
    setErrors({});
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      if (!res.ok) throw new Error("bad status");
      setStatus("success");
      form.reset();
    } catch {
      setStatus("error");
    }
  }

  const t = dict.contact;
  const fieldError = (msg?: string) =>
    msg ? <p className="mt-1.5 text-xs text-red-700">{msg}</p> : null;

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5">
      {/* Honeypot — invisible to humans, irresistible to bots */}
      <div aria-hidden className="absolute -start-[9999px] h-0 w-0 overflow-hidden opacity-0">
        <label>
          Company
          <input type="text" name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="mb-2 block text-xs font-bold uppercase tracking-widest text-charcoal/70">
            {t.formName} <span className="text-gold-dark">*</span>
          </label>
          <input id="contact-name" name="name" type="text" placeholder={t.formNamePlaceholder} className={inputCls} />
          {fieldError(errors.name)}
        </div>
        <div>
          <label htmlFor="contact-phone" className="mb-2 block text-xs font-bold uppercase tracking-widest text-charcoal/70">
            {t.formPhone} <span className="text-gold-dark">*</span>
          </label>
          <input id="contact-phone" name="phone" type="tel" dir="ltr" placeholder={t.formPhonePlaceholder} className={`${inputCls} text-start`} />
          {fieldError(errors.phone)}
        </div>
      </div>

      <div>
        <label htmlFor="contact-email" className="mb-2 block text-xs font-bold uppercase tracking-widest text-charcoal/70">
          {t.formEmail} <span className="font-normal normal-case text-stone2">({dict.common.optional})</span>
        </label>
        <input id="contact-email" name="email" type="email" dir="ltr" placeholder={t.formEmailPlaceholder} className={`${inputCls} text-start`} />
        {fieldError(errors.email)}
      </div>

      <div>
        <label htmlFor="contact-message" className="mb-2 block text-xs font-bold uppercase tracking-widest text-charcoal/70">
          {t.formMessage} <span className="text-gold-dark">*</span>
        </label>
        <textarea id="contact-message" name="message" rows={5} placeholder={t.formMessagePlaceholder} className={`${inputCls} resize-y`} />
        {fieldError(errors.message)}
      </div>

      <button
        type="submit"
        disabled={status === "sending"}
        className="group inline-flex items-center justify-center gap-3 rounded-full bg-gold px-9 py-4 text-xs font-bold uppercase tracking-widest text-charcoal shadow-gold transition hover:bg-gold-light disabled:cursor-not-allowed disabled:opacity-60"
      >
        {status === "sending" ? dict.common.sending : dict.common.sendMessage}
        <Send className="h-4 w-4 transition-transform group-hover:translate-x-0.5 rtl:-rotate-180 rtl:group-hover:-translate-x-0.5" />
      </button>

      {status === "success" ? (
        <p className="rounded-lg border border-gold/40 bg-gold/10 px-5 py-4 text-sm leading-relaxed text-charcoal">
          {t.success}
        </p>
      ) : null}
      {status === "error" ? (
        <p className="rounded-lg border border-red-800/25 bg-red-800/5 px-5 py-4 text-sm leading-relaxed text-red-900">
          {t.error}
        </p>
      ) : null}
    </form>
  );
}
