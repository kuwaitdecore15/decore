"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Plus, Save, Trash2 } from "lucide-react";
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
  selectCls,
} from "@/components/admin/ui";

/**
 * Create/edit form for a project including its ordered media list.
 * Media entries may be images or videos (mp4/webm URLs); the public project
 * page renders videos with a <video> tag. is_before / is_after checkboxes
 * designate the before/after pair used by the comparison slider.
 */

export interface ProjectImageForm {
  imageUrl: string;
  captionEn: string;
  captionAr: string;
  sortOrder: number;
  isBefore: boolean;
  isAfter: boolean;
}

export interface ProjectFormProject {
  id: string;
  slug: string;
  titleEn: string;
  titleAr: string;
  descEn: string;
  descAr: string;
  category: "RESIDENTIAL" | "COMMERCIAL" | "VILLAS" | "OFFICES";
  isFeatured: boolean;
  images: ProjectImageForm[];
}

const CATEGORIES = ["RESIDENTIAL", "COMMERCIAL", "VILLAS", "OFFICES"] as const;

const emptyImage = (sortOrder: number): ProjectImageForm => ({
  imageUrl: "",
  captionEn: "",
  captionAr: "",
  sortOrder,
  isBefore: false,
  isAfter: false,
});

function isVideo(url: string) {
  return /\.(mp4|webm)(\?.*)?$/i.test(url);
}

export default function ProjectForm({ project }: { project?: ProjectFormProject }) {
  const router = useRouter();
  const [form, setForm] = useState({
    slug: project?.slug ?? "",
    titleEn: project?.titleEn ?? "",
    titleAr: project?.titleAr ?? "",
    descEn: project?.descEn ?? "",
    descAr: project?.descAr ?? "",
    category: project?.category ?? ("RESIDENTIAL" as (typeof CATEGORIES)[number]),
    isFeatured: project?.isFeatured ?? false,
  });
  const [images, setImages] = useState<ProjectImageForm[]>(project?.images ?? []);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
    setSaved(false);
  }

  function setImage<K extends keyof ProjectImageForm>(
    index: number,
    key: K,
    value: ProjectImageForm[K]
  ) {
    setImages((list) => list.map((img, i) => (i === index ? { ...img, [key]: value } : img)));
    setSaved(false);
  }

  function addImage() {
    setImages((list) => [...list, emptyImage(list.length)]);
  }

  function removeImage(index: number) {
    setImages((list) =>
      list.filter((_, i) => i !== index).map((img, i) => ({ ...img, sortOrder: i }))
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setSaved(false);
    const payload = {
      ...form,
      images: images
        .filter((img) => img.imageUrl.trim().length > 0)
        .map((img, i) => ({ ...img, sortOrder: i })),
    };
    try {
      const res = await fetch(
        project ? `/api/admin/projects/${project.id}` : "/api/admin/projects",
        {
          method: project ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) {
        setError(data?.error ?? "Save failed — please review the fields.");
        return;
      }
      if (project) {
        setSaved(true);
        router.refresh();
      } else {
        router.push("/admin/projects");
        router.refresh();
      }
    } catch {
      setError("Network error — the project was not saved.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error ? <Banner kind="error" message={error} /> : null}
      {saved ? <Banner kind="success" message="Project saved successfully." /> : null}

      <Card className="space-y-5 p-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Title (English)">
            <input
              required
              minLength={2}
              value={form.titleEn}
              onChange={(e) => set("titleEn", e.target.value)}
              className={inputCls}
              placeholder="Mishref Villa Majlis"
            />
          </Field>
          <Field label="Title (Arabic)" dir="rtl">
            <input
              required
              minLength={2}
              value={form.titleAr}
              onChange={(e) => set("titleAr", e.target.value)}
              className={inputCls}
              placeholder="مجلس فيلا مشرف"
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
              placeholder="What made this project special…"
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
              placeholder="وصف المشروع باللغة العربية…"
            />
          </Field>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Slug" hint="Lowercase kebab-case, used in the URL.">
            <input
              required
              pattern="[a-z0-9]+(-[a-z0-9]+)*"
              value={form.slug}
              onChange={(e) => set("slug", e.target.value)}
              className={inputCls}
              placeholder="mishref-villa-majlis"
              dir="ltr"
            />
          </Field>
          <Field label="Category">
            <select
              value={form.category}
              onChange={(e) => set("category", e.target.value as (typeof CATEGORIES)[number])}
              className={selectCls}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c.charAt(0) + c.slice(1).toLowerCase()}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <div className="flex items-center gap-3">
          <Toggle
            checked={form.isFeatured}
            onChange={(v) => set("isFeatured", v)}
            label="Featured project"
          />
          <span className="text-sm font-semibold text-charcoal">
            {form.isFeatured ? "Featured on the homepage" : "Not featured"}
          </span>
        </div>
      </Card>

      {/* Media */}
      <Card className="p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-heading text-lg text-charcoal">Project Media</h3>
            <p className="mt-1 text-xs text-stone2">
              Images and videos in display order. Mark one “Before” and one “After”
              to power the comparison slider on the project page.
            </p>
          </div>
          <button type="button" onClick={addImage} className={btnGhost}>
            <Plus className="h-4 w-4" /> Add media
          </button>
        </div>

        {images.length === 0 ? (
          <p className="rounded-lg border border-dashed border-charcoal/15 px-4 py-8 text-center text-sm text-stone2">
            No media yet — add photos of the finished work, progress shots or a video walkthrough.
          </p>
        ) : (
          <div className="space-y-6">
            {images.map((img, i) => (
              <div key={i} className="rounded-xl border border-charcoal/10 bg-ivory p-5">
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-gold-dark">
                    Media #{i + 1}
                    {img.imageUrl && isVideo(img.imageUrl) ? " · video" : ""}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeImage(i)}
                    aria-label={`Remove media ${i + 1}`}
                    className="rounded-lg p-2 text-red-500 transition hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <UploadField
                  kind={isVideo(img.imageUrl) ? "video" : "image"}
                  folder="projects"
                  value={img.imageUrl}
                  onChange={(url) => setImage(i, "imageUrl", url)}
                />

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <Field label="Caption (English)">
                    <input
                      value={img.captionEn}
                      onChange={(e) => setImage(i, "captionEn", e.target.value)}
                      className={inputCls}
                      placeholder="Cove-lit ceiling, hand-carved border"
                    />
                  </Field>
                  <Field label="Caption (Arabic)" dir="rtl">
                    <input
                      value={img.captionAr}
                      onChange={(e) => setImage(i, "captionAr", e.target.value)}
                      className={inputCls}
                      placeholder="سقف بإضاءة تجويفية"
                    />
                  </Field>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-6">
                  <label className="flex items-center gap-2 text-sm font-semibold text-charcoal">
                    <input
                      type="checkbox"
                      checked={img.isBefore}
                      onChange={(e) => setImage(i, "isBefore", e.target.checked)}
                      className="h-4 w-4 rounded border-charcoal/30 accent-gold"
                    />
                    Before
                  </label>
                  <label className="flex items-center gap-2 text-sm font-semibold text-charcoal">
                    <input
                      type="checkbox"
                      checked={img.isAfter}
                      onChange={(e) => setImage(i, "isAfter", e.target.checked)}
                      className="h-4 w-4 rounded border-charcoal/30 accent-gold"
                    />
                    After
                  </label>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={busy} className={btnPrimary}>
          {busy ? <Spinner /> : <Save className="h-4 w-4" />}
          {busy ? "Saving…" : project ? "Save changes" : "Create project"}
        </button>
        <button type="button" onClick={() => router.push("/admin/projects")} className={btnGhost}>
          Back to projects
        </button>
      </div>
    </form>
  );
}
