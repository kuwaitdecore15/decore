"use client";

import { useRef, useState } from "react";
import { ImagePlus, Link2, Video } from "lucide-react";
import Image from "next/image";
import { Banner, Spinner, inputCls } from "@/components/admin/ui";

/**
 * Upload field — uploads a file to /api/admin/upload and stores the returned
 * URL, with a manual URL input always available as a fallback (e.g. when
 * Supabase Storage is not configured and the API answers 503).
 */
export default function UploadField({
  kind = "image",
  folder,
  value,
  onChange,
  accept,
}: {
  kind?: "image" | "video";
  folder: string;
  value: string;
  onChange: (url: string) => void;
  accept?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isVideo =
    kind === "video" || /\.(mp4|webm)(\?.*)?$/i.test(value ?? "");

  async function handleFile(file: File) {
    setBusy(true);
    setError(null);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("kind", kind);
      form.append("folder", folder);
      const res = await fetch("/api/admin/upload", { method: "POST", body: form });
      const data = (await res.json().catch(() => null)) as
        | { ok: boolean; url?: string; error?: string }
        | null;
      if (!res.ok || !data?.ok || !data.url) {
        setError(
          data?.error ??
            (res.status === 503
              ? "Storage is not configured — paste a URL below instead."
              : "Upload failed — try again or paste a URL below.")
        );
        return;
      }
      onChange(data.url);
    } catch {
      setError("Network error during upload — paste a URL below instead.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center gap-2 rounded-lg border border-dashed border-gold/50 bg-gold-faint px-4 py-2.5 text-sm font-semibold text-gold-dark transition hover:bg-gold/20 disabled:opacity-50"
        >
          {busy ? <Spinner /> : kind === "video" ? <Video className="h-4 w-4" /> : <ImagePlus className="h-4 w-4" />}
          {busy ? "Uploading…" : kind === "video" ? "Upload video" : "Upload image"}
        </button>
        <span className="text-xs text-stone2">
          {kind === "video" ? "MP4/WebM, up to 50 MB" : "JPG/PNG/WebP, up to 5 MB"}
        </span>
        <input
          ref={inputRef}
          type="file"
          accept={accept ?? (kind === "video" ? "video/mp4,video/webm" : "image/jpeg,image/png,image/webp")}
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void handleFile(f);
          }}
        />
      </div>

      {error ? <Banner kind="error" message={error} /> : null}

      <div className="flex items-center gap-2">
        <Link2 className="h-4 w-4 shrink-0 text-stone2" />
        <input
          type="url"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="…or paste a public URL"
          className={inputCls}
        />
      </div>

      {value ? (
        isVideo ? (
          <video src={value} controls className="max-h-40 rounded-lg border border-charcoal/10" />
        ) : (
          <Image
            src={value}
            alt="preview"
            width={96}
            height={96}
            unoptimized
            className="h-24 w-auto rounded-lg border border-charcoal/10 object-cover"
          />
        )
      ) : null}
    </div>
  );
}
