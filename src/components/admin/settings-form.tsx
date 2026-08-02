"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import UploadField from "@/components/admin/upload-field";
import {
  Banner,
  Card,
  Field,
  Spinner,
  btnPrimary,
  inputCls,
} from "@/components/admin/ui";

/** Key-value site settings form (SUPER only — enforced by the page & API). */
export default function SettingsForm({ settings }: { settings: Record<string, string> }) {
  const router = useRouter();
  const [form, setForm] = useState<Record<string, string>>(settings);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  function set(key: string, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
    setSaved(false);
  }

  const text = (key: string, placeholder = "", dir?: "rtl") => (
    <input
      value={form[key] ?? ""}
      onChange={(e) => set(key, e.target.value)}
      className={inputCls}
      placeholder={placeholder}
      dir={dir}
    />
  );

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setSaved(false);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) {
        setError(data?.error ?? "Save failed — please try again.");
        return;
      }
      setSaved(true);
      router.refresh();
    } catch {
      setError("Network error — settings were not saved.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error ? <Banner kind="error" message={error} /> : null}
      {saved ? <Banner kind="success" message="Settings saved — the website reflects them immediately." /> : null}

      <Card className="space-y-5 p-6">
        <h2 className="font-heading text-lg text-charcoal">Branding</h2>
        <Field label="Logo" hint="Leave empty to use the text wordmark.">
          <UploadField kind="image" folder="settings" value={form.logo ?? ""} onChange={(url) => set("logo", url)} />
        </Field>
      </Card>

      <Card className="space-y-5 p-6">
        <h2 className="font-heading text-lg text-charcoal">Contact</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Phone">{text("phone", "+965 2226 6880", undefined)}</Field>
          <Field label="Secondary phone (optional)">{text("phone2")}</Field>
          <Field label="WhatsApp number" hint="International format, digits only (e.g. 96599008877).">
            {text("whatsapp", "96599008877")}
          </Field>
          <Field label="Email">{text("email", "info@decorekw.com")}</Field>
        </div>
      </Card>

      <Card className="space-y-5 p-6">
        <h2 className="font-heading text-lg text-charcoal">Address &amp; Hours</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Address (English)">{text("address_en")}</Field>
          <Field label="Address (Arabic)">{text("address_ar", "", "rtl")}</Field>
          <Field label="Working hours (English)">{text("hours_en", "Sat–Thu: 8:00 AM – 6:00 PM")}</Field>
          <Field label="Working hours (Arabic)">{text("hours_ar", "", "rtl")}</Field>
        </div>
        <Field label="Google Maps embed URL" hint="The “output=embed” share URL shown on the contact page.">
          {text("map_embed", "https://www.google.com/maps?q=…&output=embed")}
        </Field>
      </Card>

      <Card className="space-y-5 p-6">
        <h2 className="font-heading text-lg text-charcoal">Social Links</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Instagram">{text("instagram", "https://instagram.com/decorekw")}</Field>
          <Field label="Twitter / X">{text("twitter", "https://x.com/decorekw")}</Field>
          <Field label="Facebook">{text("facebook", "https://facebook.com/decorekw")}</Field>
          <Field label="YouTube">{text("youtube", "https://youtube.com/@decorekw")}</Field>
          <Field label="TikTok">{text("tiktok", "https://tiktok.com/@decorekw")}</Field>
          <Field label="LinkedIn">{text("linkedin", "https://linkedin.com/company/decorekw")}</Field>
        </div>
      </Card>

      <div className="flex justify-end">
        <button type="submit" disabled={busy} className={btnPrimary}>
          {busy ? <Spinner /> : <Save className="h-4 w-4" />}
          {busy ? "Saving…" : "Save settings"}
        </button>
      </div>
    </form>
  );
}
