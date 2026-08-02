import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

/**
 * Admin authentication helpers.
 *
 * Session model: login API signs a JWT (HS256) with the admin payload and
 * stores it in the httpOnly cookie ADMIN_COOKIE. src/middleware.ts verifies
 * the same cookie at the edge for every /admin/* request.
 */

export const ADMIN_COOKIE = "decore_admin";

export type AdminRole = "SUPER" | "STAFF";

export interface AdminTokenPayload {
  /** Admin id (cuid) */
  sub: string;
  name: string;
  email: string;
  role: AdminRole;
}

// ── Passwords ───────────────────────────────────────────────────────────────

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 12);
}

export async function verifyPassword(
  plain: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

// ── JWT ─────────────────────────────────────────────────────────────────────

function jwtSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error(
      "JWT_SECRET is missing or too short — set a long random string in .env"
    );
  }
  return new TextEncoder().encode(secret);
}

function jwtExpiresIn(): string {
  return process.env.JWT_EXPIRES_IN || "8h";
}

export async function signAdminToken(
  payload: AdminTokenPayload
): Promise<string> {
  return new SignJWT({ name: payload.name, email: payload.email, role: payload.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(jwtExpiresIn())
    .sign(jwtSecret());
}

export async function verifyAdminToken(
  token: string
): Promise<AdminTokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, jwtSecret());
    if (
      typeof payload.sub !== "string" ||
      (payload.role !== "SUPER" && payload.role !== "STAFF")
    ) {
      return null;
    }
    return {
      sub: payload.sub,
      name: typeof payload.name === "string" ? payload.name : "",
      email: typeof payload.email === "string" ? payload.email : "",
      role: payload.role,
    };
  } catch {
    return null;
  }
}

// ── Cookie session (server components / route handlers) ────────────────────

/** Cookie options to use when setting the session in a route handler. */
export const adminCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: 60 * 60 * 8, // mirrors default JWT_EXPIRES_IN (8h)
};

/**
 * Reads and verifies the admin session cookie. Returns the payload or null.
 * Usable in server components and route handlers (not in edge middleware —
 * middleware verifies the token inline with jose).
 */
export async function getAdminFromCookie(): Promise<AdminTokenPayload | null> {
  const token = cookies().get(ADMIN_COOKIE)?.value;
  if (!token) return null;
  return verifyAdminToken(token);
}

/**
 * Role gate for admin route handlers / server actions.
 * SUPER satisfies every requirement; STAFF only satisfies "STAFF".
 * Returns the payload when authorized, otherwise null.
 */
export async function requireRole(
  required: AdminRole
): Promise<AdminTokenPayload | null> {
  const admin = await getAdminFromCookie();
  if (!admin) return null;
  if (required === "STAFF") return admin; // any authenticated admin
  return admin.role === "SUPER" ? admin : null;
}
