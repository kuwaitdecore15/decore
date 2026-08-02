import { NextResponse, type NextRequest } from "next/server";
import { requireAdminApi } from "@/lib/admin-api";
import { logActivity } from "@/lib/activity";
import { rateLimit } from "@/lib/rate-limit";
import { uploadImage, uploadVideo } from "@/lib/storage";

/**
 * POST /api/admin/upload — multipart file upload to Supabase Storage.
 *
 * FormData fields:
 *   file   — the binary (required)
 *   kind   — "image" (jpg/png/webp ≤ 5 MB) | "video" (mp4/webm ≤ 50 MB)
 *   folder — storage folder, e.g. "services" | "projects" | "gallery"
 *
 * Returns { ok, url }. 503 with a clear message when Supabase Storage is not
 * configured — the admin UI then falls back to manual URL entry.
 */
export async function POST(req: NextRequest) {
  const { admin, error } = await requireAdminApi();
  if (error) return error;

  const rl = rateLimit(`upload:${admin.sub}`, 30, 60_000);
  if (!rl.success) {
    return NextResponse.json(
      { ok: false, error: "Too many uploads — wait a moment and retry." },
      { status: 429 }
    );
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Expected multipart form data." },
      { status: 400 }
    );
  }

  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json(
      { ok: false, error: "No file provided." },
      { status: 422 }
    );
  }

  const kind = form.get("kind") === "video" ? "video" : "image";
  const folderValue = form.get("folder");
  const folder =
    (typeof folderValue === "string" && folderValue.slice(0, 60)) || "misc";

  try {
    const url =
      kind === "video"
        ? await uploadVideo(file, folder)
        : await uploadImage(file, folder);
    await logActivity(admin.sub, "create", "upload", null, `${kind} → ${folder}`);
    return NextResponse.json({ ok: true, url });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Upload failed.";
    if (message.includes("not configured")) {
      return NextResponse.json({ ok: false, error: message }, { status: 503 });
    }
    // Validation failures (type/size) and storage rejections.
    return NextResponse.json({ ok: false, error: message }, { status: 422 });
  }
}
