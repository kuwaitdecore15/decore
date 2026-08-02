"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import type { Service } from "@prisma/client";
import UploadField from "@/components/admin/upload-field";
import {
  Banner,
  Card,
  Field,
  Spinner,
  Toggle,
  btnGhost,
  btnPrimary,
  inputCls,
} from "@/components/admin/ui";

/** Create/edit form for a single service (EN + AR). */
export default function ServiceForm({ service }: { service?: Service }) {
  const router = useRouter();
  const [form, setForm] = useState({
    slug: service?.slug ?? "",
    titleEn: service?.titleEn ?? "",
    titleAr: service?.titleAr ?? "",
    descEn: service?.descEn ?? "",
    descAr: service?.descAr ?? "",
    imageUrl: service?.imageUrl ?? "",
    sortOrder: service?.sortOrder ?? 0,
    isActive: service?.isActive ?? true,
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
    setSaved(false);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setSaved(false);
    try {
      const res = await fetch(
        service ? `/api/admin/services/${service.id}` : "/api/admin/services",
        {
          method: service ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        }
      );
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) {
        setError(data?.error ?? "Save failed — please review the fields.");
        return;
      }
      if (service) {
        setSaved(true);
        router.refresh();
      } else {
        router.push("/admin/services");
        router.refresh();
      }
    } catch {
      setError("Network error — the service was not saved.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error ? <Banner kind="error" message={error} /> : null}
      {saved ? <Banner kind="success" message="Service saved successfully." /> : null}

      <Card className="space-y-5 p-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Title (English)">
            <input
              required
              minLength={2}
              value={form.titleEn}
              onChange={(e) => set("titleEn", e.target.value)}
              className={inputCls}
              placeholder="Gypsum Ceilings"
            />
          </Field>
          <Field label="Title (Arabic)" dir="rtl">
            <input
              required
              minLength={2}
              value={form.titleAr}
              onChange={(e) => set("titleAr", e.target.value)}
              className={inputCls}
              placeholder="أسقف جبسية"
            />
          </Field>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Description (English)">
            <textarea
              required
              minLength={10}
              rows={5}
              value={form.descEn}
              onChange={(e) => set("descEn", e.target.value)}
              className={inputCls}
              placeholder="Describe the service for English visitors…"
            />
          </Field>
          <Field label="Description (Arabic)" dir="rtl">
            <textarea
              required
              minLength={10}
              rows={5}
              value={form.descAr}
              onChange={(e) => set("descAr", e.target.value)}
              className={inputCls}
              placeholder="وصف الخدمة للزوار باللغة العربية…"
            />
          </Field>
        </div>
      </Card>

      <Card className="space-y-5 p-6">
        <Field label="Service image">
          <UploadField
            kind="image"
            folder="services"
            value={form.imageUrl}
            onChange={(url) => set("imageUrl", url)}
          />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Slug" hint="Lowercase kebab-case, used in the URL (e.g. gypsum-ceilings).">
            <input
              required
              pattern="[a-z0-9]+(-[a-z0-9]+)*"
              value={form.slug}
              onChange={(e) => set("slug", e.target.value)}
              className={inputCls}
              placeholder="gypsum-ceilings"
              dir="ltr"
            />
          </Field>
          <Field label="Sort order" hint="Lower numbers appear first.">
            <input
              type="number"
              min={0}
              value={form.sortOrder}
              onChange={(e) => set("sortOrder", Number.parseInt(e.target.value || "0", 10))}
              className={inputCls}
            />
          </Field>
        </div>

        <div className="flex items-center gap-3">
          <Toggle
            checked={form.isActive}
            onChange={(v) => set("isActive", v)}
            label="Service active"
          />
          <span className="text-sm font-semibold text-charcoal">
            {form.isActive ? "Visible on the website" : "Hidden from the website"}
          </span>
        </div>
      </Card>

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={busy} className={btnPrimary}>
          {busy ? <Spinner /> : <Save className="h-4 w-4" />}
          {busy ? "Saving…" : service ? "Save changes" : "Create service"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/admin/services")}
          className={btnGhost}
        >
          Back to services
        </button>
      </div>
    </form>
  );
}
