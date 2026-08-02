import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Supabase Storage helpers — SERVER ONLY (uses the service role key).
 * Never import this module from client components.
 */

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50 MB

const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const VIDEO_TYPES: Record<string, string> = {
  "video/mp4": "mp4",
  "video/webm": "webm",
};

let cached: SupabaseClient | null = null;

function storageClient(): SupabaseClient {
  if (cached) return cached;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key || key === "your-service-role-key") {
    throw new Error(
      "Supabase Storage is not configured — set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env"
    );
  }
  cached = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return cached;
}

function validateFile(
  file: File,
  allowed: Record<string, string>,
  maxBytes: number,
  label: string
): string {
  const ext = allowed[file.type];
  if (!ext) {
    throw new Error(
      `Invalid ${label} type "${file.type}" — allowed: ${Object.keys(allowed).join(", ")}`
    );
  }
  if (file.size > maxBytes) {
    throw new Error(
      `${label} is too large (${(file.size / 1024 / 1024).toFixed(1)} MB) — max ${maxBytes / 1024 / 1024} MB`
    );
  }
  return ext;
}

async function upload(
  file: File,
  bucket: string,
  folder: string,
  ext: string
): Promise<string> {
  const client = storageClient();
  const safeFolder = folder.replace(/[^a-z0-9/_-]/gi, "").replace(/^\/+|\/+$/g, "");
  const path = `${safeFolder}/${crypto.randomUUID()}.${ext}`;

  const { error } = await client.storage.from(bucket).upload(path, file, {
    contentType: file.type,
    cacheControl: "31536000",
    upsert: false,
  });
  if (error) {
    throw new Error(`Storage upload failed: ${error.message}`);
  }

  const { data } = client.storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
}

/**
 * Upload an image (jpg/png/webp, ≤ 5 MB) to the images bucket under
 * `folder` (e.g. "projects", "services"). Returns the public URL.
 */
export async function uploadImage(
  file: File,
  folder = "misc"
): Promise<string> {
  const ext = validateFile(file, IMAGE_TYPES, MAX_IMAGE_BYTES, "Image");
  const bucket = process.env.SUPABASE_BUCKET_IMAGES || "images";
  return upload(file, bucket, folder, ext);
}

/** Upload a video (mp4/webm, ≤ 50 MB) to the videos bucket. */
export async function uploadVideo(
  file: File,
  folder = "gallery"
): Promise<string> {
  const ext = validateFile(file, VIDEO_TYPES, MAX_VIDEO_BYTES, "Video");
  const bucket = process.env.SUPABASE_BUCKET_VIDEOS || "videos";
  return upload(file, bucket, folder, ext);
}
