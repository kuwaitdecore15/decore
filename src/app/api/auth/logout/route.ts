import { NextResponse } from "next/server";
import { ADMIN_COOKIE, getAdminFromCookie } from "@/lib/auth";
import { logActivity } from "@/lib/activity";

/**
 * POST /api/auth/logout — clears the admin session cookie.
 * Always succeeds (idempotent); logs the event when a session existed.
 */
export async function POST() {
  const admin = await getAdminFromCookie();

  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });

  if (admin) {
    await logActivity(admin.sub, "logout", "auth", admin.sub, `Logout: ${admin.email}`);
  }
  return res;
}
