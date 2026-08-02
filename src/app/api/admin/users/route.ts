import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  conflict,
  parseWith,
  readJson,
  requireSuperApi,
  serverError,
} from "@/lib/admin-api";
import { logActivity } from "@/lib/activity";
import { hashPassword } from "@/lib/auth";
import { adminUserCreateSchema } from "@/lib/validations";

/** GET /api/admin/users — SUPER only. All admin accounts (no hashes). */
export async function GET() {
  const { error } = await requireSuperApi();
  if (error) return error;

  try {
    const users = await prisma.admin.findMany({
      select: { id: true, name: true, email: true, role: true, createdAt: true },
      orderBy: { createdAt: "asc" },
    });
    return NextResponse.json({ ok: true, users });
  } catch (err) {
    return serverError(err, "users.list");
  }
}

/** POST /api/admin/users — SUPER only. Create an admin account. */
export async function POST(req: NextRequest) {
  const { admin, error } = await requireSuperApi();
  if (error) return error;

  const body = await readJson(req);
  if (body === null) {
    return NextResponse.json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }
  const { data, error: parseError } = parseWith(adminUserCreateSchema, body);
  if (parseError) return parseError;

  const email = data.email.toLowerCase();
  try {
    const existing = await prisma.admin.findUnique({ where: { email } });
    if (existing) return conflict("An admin with this email already exists.");

    const user = await prisma.admin.create({
      data: {
        name: data.name,
        email,
        passwordHash: await hashPassword(data.password),
        role: data.role,
      },
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    });
    await logActivity(admin.sub, "create", "admin_user", user.id, `${user.email} (${user.role})`);
    return NextResponse.json({ ok: true, user }, { status: 201 });
  } catch (err) {
    return serverError(err, "users.create");
  }
}
