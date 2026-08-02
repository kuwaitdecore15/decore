"use client";

import { useRef, useState, type FormEvent } from "react";
import { ImagePlus, Send, X } from "lucide-react";
import { quoteFormSchema } from "@/lib/validations";
import type { Dictionary } from "@/i18n/get-dictionary";

/**
 * Quote form — full project brief with optional photo attachment
 * (≤ 5 MB, jpg/png/webp) and honeypot. POSTs multipart FormData to
 * /api/quote, then redirects the visitor to the WhatsApp link the API
 * returns (all details pre-filled).
 */

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const OK_TYPES = ["image/jpeg", "image/png", "image/webp"];

type Status = "idle" | "sending" | "success" | "error";
type FieldErrors = Partial<
  Record<"name" | "phone" | "email" | "message" | "attachment", string>
>;

const inputCls =
  "w-full rounded-lg border border-charcoal/15 bg-white px-4 py-3.5 text-sm text-charcoal placeholder:text-stone2/70 transition focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/25";

export default function QuoteForm({
  dict,
  services,
}: {
  dict: Dictionary;
  services: { slug: string; title: string }[];
}) {
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [file, setFile] = useState<File | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  function onFileChange(f: File | null) {
    if (!f) {
      setFile(null);
      return;
    }
    if (!OK_TYPES.includes(f.type)) {
      setErrors((e) => ({ ...e, attachment: dict.validation.fileTypeInvalid }));
      setFile(null);
      if (fileRef.current) fileRef.current.value = "";
      return;
    }
    if (f.size > MAX_FILE_BYTES) {
      setErrors((e) => ({ ...e, attachment: dict.validation.fileTooLarge }));
      setFile(null);
      if (fileRef.current) fileRef.current.value = "";
      return;
    }
    setErrors((e) => ({ ...e, attachment: undefined }));
    setFile(f);
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fields = {
      name: (form.elements.namedItem("name") as HTMLInputElement).value,
      phone: (form.elements.namedItem("phone") as HTMLInputElement).value,
      email: (form.elements.namedItem("email") as HTMLInputElement).value,
      serviceId: (form.elements.namedItem("serviceId") as HTMLSelectElement).value,
      areaSize: (form.elements.namedItem("areaSize") as HTMLInputElement).value,
      message: (form.elements.namedItem("message") as HTMLTextAreaElement).value,
      company: (form.elements.namedItem("company") as HTMLInputElement).value,
    };

    const parsed = quoteFormSchema.safeParse(fields);
    if (!parsed.success) {
      const next: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as keyof FieldErrors;
        if (next[field]) continue;
        if (field === "name") next.name = dict.validation.nameRequired;
        else if (field === "phone")
          next.phone = fields.phone.trim()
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
      const body = new FormData();
      Object.entries(parsed.data).forEach(([k, v]) => {
        if (typeof v === "string") body.set(k, v);
      });
      if (file) body.set("attachment", file);

      const res = await fetch("/api/quote", { method: "POST", body });
      const json = (await res.json().catch(() => null)) as
        | { ok?: boolean; whatsappUrl?: string }
        | null;
      if (!res.ok || !json?.ok || !json.whatsappUrl) throw new Error("bad status");

      setStatus("success");
      form.reset();
      setFile(null);
      // Hand the visitor to WhatsApp with everything pre-filled.
      window.setTimeout(() => {
        window.location.href = json.whatsappUrl as string;
      }, 900);
    } catch {
      setStatus("error");
    }
  }

  const t = dict.quote;
  const labelCls = "mb-2 block text-xs font-bold uppercase tracking-widest text-charcoal/70";
  const fieldError = (msg?: string) =>
    msg ? <p className="mt-1.5 text-xs text-red-700">{msg}</p> : null;

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5">
      {/* Honeypot */}
      <div aria-hidden className="absolute -start-[9999px] h-0 w-0 overflow-hidden opacity-0">
        <label>
          Company
          <input type="text" name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="quote-name" className={labelCls}>
            {t.formName} <span className="text-gold-dark">*</span>
          </label>
          <input id="quote-name" name="name" type="text" placeholder={dict.contact.formNamePlaceholder} className={inputCls} />
          {fieldError(errors.name)}
        </div>
        <div>
          <label htmlFor="quote-phone" className={labelCls}>
            {t.formPhone} <span className="text-gold-dark">*</span>
          </label>
          <input id="quote-phone" name="phone" type="tel" dir="ltr" placeholder={dict.contact.formPhonePlaceholder} className={`${inputCls} text-start`} />
          {fieldError(errors.phone)}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="quote-email" className={labelCls}>
            {t.formEmail} <span className="font-normal normal-case text-stone2">({dict.common.optional})</span>
          </label>
          <input id="quote-email" name="email" type="email" dir="ltr" placeholder={dict.contact.formEmailPlaceholder} className={`${inputCls} text-start`} />
          {fieldError(errors.email)}
        </div>
        <div>
          <label htmlFor="quote-service" className={labelCls}>
            {t.formService}
          </label>
          <select id="quote-service" name="serviceId" className={`${inputCls} appearance-none`} defaultValue="">
            <option value="">{t.selectService}</option>
            {services.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="quote-area" className={labelCls}>
          {t.formArea} <span className="font-normal normal-case text-stone2">({dict.common.optional})</span>
        </label>
        <input id="quote-area" name="areaSize" type="text" inputMode="decimal" dir="ltr" placeholder={t.areaPlaceholder} className={`${inputCls} text-start`} />
      </div>

      <div>
        <label htmlFor="quote-message" className={labelCls}>
          {t.formMessage} <span className="text-gold-dark">*</span>
        </label>
        <textarea id="quote-message" name="message" rows={5} placeholder={t.messagePlaceholder} className={`${inputCls} resize-y`} />
        {fieldError(errors.message)}
      </div>

      <div>
        <span className={labelCls}>
          {t.formAttachment} <span className="font-normal normal-case text-stone2">({dict.common.optional})</span>
        </span>
        <label
          htmlFor="quote-attachment"
          className="flex cursor-pointer items-center justify-center gap-3 rounded-lg border border-dashed border-gold/50 bg-gold/5 px-5 py-6 text-sm text-charcoal/70 transition hover:border-gold hover:bg-gold/10"
        >
          <ImagePlus className="h-5 w-5 text-gold-dark" />
          {file ? file.name : t.attachmentHint}
        </label>
        <input
          ref={fileRef}
          id="quote-attachment"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          onChange={(e) => onFileChange(e.target.files?.[0] ?? null)}
        />
        {file ? (
          <button
            type="button"
            onClick={() => {
              setFile(null);
              if (fileRef.current) fileRef.current.value = "";
            }}
            className="mt-2 inline-flex items-center gap-1.5 text-xs text-stone2 transition hover:text-red-700"
          >
            <X className="h-3.5 w-3.5" /> {dict.common.close}
          </button>
        ) : null}
        {fieldError(errors.attachment)}
      </div>

      <p className="rounded-lg border border-gold/30 bg-gold/5 px-5 py-3.5 text-xs leading-relaxed text-charcoal/70">
        {t.whatsappNote}
      </p>

      <button
        type="submit"
        disabled={status === "sending"}
        className="group inline-flex items-center justify-center gap-3 rounded-full bg-gold px-9 py-4 text-xs font-bold uppercase tracking-widest text-charcoal shadow-gold transition hover:bg-gold-light disabled:cursor-not-allowed disabled:opacity-60"
      >
        {status === "sending" ? dict.common.submitting : dict.common.submit}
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
