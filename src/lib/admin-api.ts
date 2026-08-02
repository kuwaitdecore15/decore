import { NextResponse } from "next/server";
import type { z } from "zod";
import { getAdminFromCookie, type AdminTokenPayload } from "@/lib/auth";

/**
 * Shared guards for /api/admin/* route handlers.
 *
 * Every admin API calls requireAdminApi() (→ 401 when the session cookie is
 * missing/invalid). SUPER-only endpoints call requireSuperApi() (→ 403 for
 * STAFF). Both return either { admin } or a ready-to-return error response.
 */

export type AdminGuardResult =
  | { admin: AdminTokenPayload; error?: undefined }
  | { admin?: undefined; error: NextResponse };

function jsonError(message: string, status: number): NextResponse {
  return NextResponse.json({ ok: false, error: message }, { status });
}

/** Any authenticated admin (SUPER or STAFF). */
export async function requireAdminApi(): Promise<AdminGuardResult> {
  const admin = await getAdminFromCookie();
  if (!admin) {
    return { error: jsonError("Authentication required.", 401) };
  }
  return { admin };
}

/** SUPER admins only — 401 when logged out, 403 for STAFF. */
export async function requireSuperApi(): Promise<AdminGuardResult> {
  const admin = await getAdminFromCookie();
  if (!admin) {
    return { error: jsonError("Authentication required.", 401) };
  }
  if (admin.role !== "SUPER") {
    return { error: jsonError("This action requires a SUPER admin.", 403) };
  }
  return { admin };
}

/** Parse a JSON request body; null when the body isn't valid JSON. */
export async function readJson(req: Request): Promise<unknown | null> {
  try {
    return await req.json();
  } catch {
    return null;
  }
}

export type ParsedBody<T> =
  | { data: T; error?: undefined }
  | { data?: undefined; error: NextResponse };

/** Zod-validate an unknown payload → 422 with the first issue message. */
export function parseWith<S extends z.ZodTypeAny>(
  schema: S,
  body: unknown
): ParsedBody<z.infer<S>> {
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const where = issue?.path.join(".") || "body";
    return {
      error: jsonError(`${where}: ${issue?.message ?? "Invalid input"}`, 422),
    };
  }
  return { data: parsed.data };
}

export function notFound(message = "Record not found."): NextResponse {
  return jsonError(message, 404);
}

export function conflict(message: string): NextResponse {
  return jsonError(message, 409);
}

/** Uniform 500 for unexpected database failures (details logged server-side). */
export function serverError(err: unknown, context: string): NextResponse {
  console.error(`[admin-api] ${context}:`, err);
  return jsonError(
    "Database error — is DATABASE_URL configured and migrated?",
    500
  );
}

/** Map common Prisma errors to friendly API responses; null when unhandled. */
export function prismaError(err: unknown, entity: string): NextResponse | null {
  const code = (err as { code?: string } | null)?.code;
  if (code === "P2002") return conflict(`A ${entity} with this slug/unique value already exists.`);
  if (code === "P2025") return notFound();
  return null;
}
