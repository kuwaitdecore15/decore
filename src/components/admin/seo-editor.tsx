"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Globe, Pencil, Save, X } from "lucide-react";
import {
  Badge,
  Banner,
  Card,
  EmptyState,
  Field,
  Spinner,
  btnPrimary,
  inputCls,
} from "@/components/admin/ui";

export type SeoPageRow = {
  id: string | null;
  page: string;
  metaTitleEn: string;
  metaTitleAr: string;
  metaDescEn: string;
  metaDescAr: string;
  keywordsEn: string | null;
  keywordsAr: string | null;
};

type SeoForm = Omit<SeoPageRow, "id" | "keywordsEn" | "keywordsAr"> & {
  keywordsEn: string;
  keywordsAr: string;
};

/** SEO table + inline editor per page (SUPER only — enforced by the page). */
export default function SeoEditor({ pages: initial }: { pages: SeoPageRow[] }) {
  const router = useRouter();
  const [pages, setPages] = useState(initial);
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState<SeoForm | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);

  function startEdit(row: SeoPageRow) {
    setEditing(row.page);
    setForm({
      page: row.page,
      metaTitleEn: row.metaTitleEn,
      metaTitleAr: row.metaTitleAr,
      metaDescEn: row.metaDescEn,
      metaDescAr: row.metaDescAr,
      keywordsEn: row.keywordsEn ?? "",
      keywordsAr: row.keywordsAr ?? "",
    });
    setError(null);
    setSaved(null);
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!form) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/seo/${form.page}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          metaTitleEn: form.metaTitleEn,
          metaTitleAr: form.metaTitleAr,
          metaDescEn: form.metaDescEn,
          metaDescAr: form.metaDescAr,
          keywordsEn: form.keywordsEn,
          keywordsAr: form.keywordsAr,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) {
        setError(data?.error ?? "Save failed — please review the fields.");
        return;
      }
      setPages((list) =>
        list.map((p) =>
          p.page === form.page
            ? { ...p, ...(data.page as SeoPageRow) }
            : p
        )
      );
      setSaved(form.page);
      setEditing(null);
      router.refresh();
    } catch {
      setError("Network error — the SEO entry was not saved.");
    } finally {
      setBusy(false);
    }
  }

  if (pages.length === 0) {
    return (
      <Card>
        <EmptyState
          icon={Globe}
          title="No pages configured"
          description="SEO entries appear once the site pages are defined."
        />
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {error ? <Banner kind="error" message={error} /> : null}
      {saved ? <Banner kind="success" message={`SEO for “${saved}” saved.`} /> : null}

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-charcoal/8 text-[11px] uppercase tracking-wider text-stone2">
                <th className="px-6 py-3 font-bold">Page</th>
                <th className="px-6 py-3 font-bold">Meta title (EN)</th>
                <th className="px-6 py-3 font-bold">Meta description (EN)</th>
                <th className="px-6 py-3 font-bold">Status</th>
                <th className="px-6 py-3 text-right font-bold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {pages.map((p) => (
                <tr key={p.page} className="border-b border-charcoal/5 transition last:border-0 hover:bg-ivory">
                  <td className="px-6 py-3.5">
                    <code className="rounded bg-charcoal/5 px-2 py-0.5 text-xs font-bold text-charcoal">
                      /{p.page === "home" ? "" : p.page}
                    </code>
                  </td>
                  <td className="max-w-[220px] truncate px-6 py-3.5 font-semibold text-charcoal">
                    {p.metaTitleEn}
                  </td>
                  <td className="max-w-[260px] truncate px-6 py-3.5 text-stone2">{p.metaDescEn}</td>
                  <td className="px-6 py-3.5">
                    <Badge tone={p.id ? "green" : "gray"}>{p.id ? "Custom" : "Default"}</Badge>
                  </td>
                  <td className="px-6 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => startEdit(p)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-charcoal/15 bg-white px-3 py-2 text-sm font-semibold text-charcoal transition hover:border-gold hover:text-gold-dark"
                    >
                      <Pencil className="h-4 w-4" /> Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Editor */}
      {editing && form ? (
        <Card className="p-6">
          <div className="mb-5 flex items-center justify-between">
            <h3 className="font-heading text-lg text-charcoal">
              Editing: <span className="text-gold-dark">/{form.page === "home" ? "" : form.page}</span>
            </h3>
            <button
              type="button"
              onClick={() => setEditing(null)}
              aria-label="Close editor"
              className="rounded-lg p-2 text-stone2 transition hover:bg-charcoal/5"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <form onSubmit={save} className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Meta title (English)">
                <input required minLength={2} maxLength={200} value={form.metaTitleEn} onChange={(e) => setForm((f) => f && { ...f, metaTitleEn: e.target.value })} className={inputCls} />
              </Field>
              <Field label="Meta title (Arabic)" dir="rtl">
                <input required minLength={2} maxLength={200} value={form.metaTitleAr} onChange={(e) => setForm((f) => f && { ...f, metaTitleAr: e.target.value })} className={inputCls} />
              </Field>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Meta description (English)" hint="Shown in search results — 120–160 characters works best.">
                <textarea required minLength={10} maxLength={500} rows={3} value={form.metaDescEn} onChange={(e) => setForm((f) => f && { ...f, metaDescEn: e.target.value })} className={inputCls} />
              </Field>
              <Field label="Meta description (Arabic)" dir="rtl">
                <textarea required minLength={10} maxLength={500} rows={3} value={form.metaDescAr} onChange={(e) => setForm((f) => f && { ...f, metaDescAr: e.target.value })} className={inputCls} />
              </Field>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Keywords (English)" hint="Comma-separated.">
                <input maxLength={500} value={form.keywordsEn} onChange={(e) => setForm((f) => f && { ...f, keywordsEn: e.target.value })} className={inputCls} placeholder="gypsum ceiling kuwait, false ceiling" />
              </Field>
              <Field label="Keywords (Arabic)" dir="rtl">
                <input maxLength={500} value={form.keywordsAr} onChange={(e) => setForm((f) => f && { ...f, keywordsAr: e.target.value })} className={inputCls} placeholder="اسقف جبسية الكويت" />
              </Field>
            </div>
            <button type="submit" disabled={busy} className={btnPrimary}>
              {busy ? <Spinner /> : <Save className="h-4 w-4" />}
              {busy ? "Saving…" : "Save SEO"}
            </button>
          </form>
        </Card>
      ) : null}
    </div>
  );
}
