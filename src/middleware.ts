import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";
import { defaultLocale, isLocale } from "@/i18n/config";

/**
 * Decore Kuwait — edge middleware.
 *
 * Two responsibilities:
 *  1. Locale routing: every public page lives under /en or /ar. Bare paths
 *     (e.g. "/" or "/services") are redirected to the default locale.
 *  2. Admin guard: /admin/* (except /admin/login) requires a valid JWT in the
 *     httpOnly "decore_admin" cookie. Admin routes sit OUTSIDE the [locale]
 *     segment and are never locale-prefixed.
 */

export const ADMIN_COOKIE = "decore_admin";
const ADMIN_LOGIN_PATH = "/admin/login";

function jwtSecret(): Uint8Array | null {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 16) return null;
  return new TextEncoder().encode(secret);
}

async function hasValidAdminSession(req: NextRequest): Promise<boolean> {
  const token = req.cookies.get(ADMIN_COOKIE)?.value;
  const secret = jwtSecret();
  if (!token || !secret) return false;
  try {
    await jwtVerify(token, secret);
    return true;
  } catch {
    return false;
  }
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // ── Admin guard ──────────────────────────────────────────────────────────
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    if (pathname === ADMIN_LOGIN_PATH) {
      // Already authenticated admins skip the login screen.
      if (await hasValidAdminSession(req)) {
        return NextResponse.redirect(new URL("/admin", req.url));
      }
      return NextResponse.next();
    }
    if (!(await hasValidAdminSession(req))) {
      const loginUrl = new URL(ADMIN_LOGIN_PATH, req.url);
      if (pathname !== "/admin") {
        loginUrl.searchParams.set("next", pathname);
      }
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  // ── Locale routing ───────────────────────────────────────────────────────
  const firstSegment = pathname.split("/")[1] ?? "";

  // Already under a valid locale prefix — pass through.
  if (isLocale(firstSegment)) {
    return NextResponse.next();
  }

  // Bare "/" or any non-localized public path → prefix with default locale.
  const url = req.nextUrl.clone();
  url.pathname = `/${defaultLocale}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  /*
   * Run on everything EXCEPT:
   *  - _next/static, _next/image (build assets)
   *  - api routes (they manage their own auth/rate limiting)
   *  - admin-assets (static admin files, if any)
   *  - any path containing a file extension (images, fonts, robots.txt …)
   */
  matcher: ["/((?!_next|api|admin-assets|.*\\..*).*)"],
};
