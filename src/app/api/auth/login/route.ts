import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  ADMIN_COOKIE,
  adminCookieOptions,
  signAdminToken,
  verifyPassword,
} from "@/lib/auth";
import { logActivity } from "@/lib/activity";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { adminLoginSchema } from "@/lib/validations";

/**
 * POST /api/auth/login — admin sign-in.
 * Rate-limited per IP, zod-validated, bcrypt-verified. On success the JWT
 * session is stored in the httpOnly "decore_admin" cookie.
 */
export async function POST(req: NextRequest) {
  const rl = rateLimit(`login:${getClientIp(req.headers)}`, 5, 60_000);
  if (!rl.success) {
    return NextResponse.json(
      { ok: false, error: "Too many attempts — try again in a minute." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request body." },
      { status: 400 }
    );
  }

  const parsed = adminLoginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Enter a valid email and a password of 8+ characters." },
      { status: 422 }
    );
  }

  const email = parsed.data.email.toLowerCase();
  const genericFail = NextResponse.json(
    { ok: false, error: "Invalid email or password." },
    { status: 401 }
  );

  let admin;
  try {
    admin = await prisma.admin.findUnique({ where: { email } });
  } catch (err) {
    console.error("[auth/login] database error:", err);
    return NextResponse.json(
      { ok: false, error: "Service unavailable — database is not reachable." },
      { status: 503 }
    );
  }
  if (!admin) return genericFail;

  const ok = await verifyPassword(parsed.data.password, admin.passwordHash);
  if (!ok) return genericFail;

  const token = await signAdminToken({
    sub: admin.id,
    name: admin.name,
    email: admin.email,
    role: admin.role,
  });

  await logActivity(admin.id, "login", "auth", admin.id, `Login: ${admin.email}`);

  const res = NextResponse.json({ ok: true, role: admin.role, name: admin.name });
  res.cookies.set(ADMIN_COOKIE, token, adminCookieOptions);
  return res;
}
