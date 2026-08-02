import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  notFound,
  parseWith,
  readJson,
  requireSuperApi,
  serverError,
} from "@/lib/admin-api";
import { logActivity } from "@/lib/activity";
import { hashPassword } from "@/lib/auth";
import { adminUserUpdateSchema } from "@/lib/validations";

type Ctx = { params: { id: string } };

const userSelect = { id: true, name: true, email: true, role: true, createdAt: true } as const;

/** PATCH /api/admin/users/[id] — SUPER only. Edit name/role and/or reset password. */
export async function PATCH(req: NextRequest, { params }: Ctx) {
  const { admin, error } = await requireSuperApi();
  if (error) return error;

  const body = await readJson(req);
  if (body === null) {
    return NextResponse.json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }
  const { data, error: parseError } = parseWith(adminUserUpdateSchema, body);
  if (parseError) return parseError;

  try {
    // Guard: don't allow demoting the last SUPER admin.
    if (data.role && data.role !== "SUPER") {
      const target = await prisma.admin.findUnique({ where: { id: params.id } });
      if (!target) return notFound("Admin not found.");
      if (target.role === "SUPER") {
        const supers = await prisma.admin.count({ where: { role: "SUPER" } });
        if (supers <= 1) {
          return NextResponse.json(
            { ok: false, error: "You cannot demote the last SUPER admin." },
            { status: 400 }
          );
        }
      }
    }

    const user = await prisma.admin.update({
      where: { id: params.id },
      data: {
        ...(data.name !== undefined ? { name: data.name } : {}),
        ...(data.role !== undefined ? { role: data.role } : {}),
        ...(data.password ? { passwordHash: await hashPassword(data.password) } : {}),
      },
      select: userSelect,
    });
    await logActivity(
      admin.sub,
      "update",
      "admin_user",
      user.id,
      `${user.email}${data.password ? " (password reset)" : ""}`
    );
    return NextResponse.json({ ok: true, user });
  } catch (err) {
    if ((err as { code?: string })?.code === "P2025") return notFound("Admin not found.");
    return serverError(err, "users.update");
  }
}

/** DELETE /api/admin/users/[id] — SUPER only. Cannot delete self or last SUPER. */
export async function DELETE(_req: NextRequest, { params }: Ctx) {
  const { admin, error } = await requireSuperApi();
  if (error) return error;

  if (params.id === admin.sub) {
    return NextResponse.json(
      { ok: false, error: "You cannot delete your own account." },
      { status: 400 }
    );
  }

  try {
    const target = await prisma.admin.findUnique({ where: { id: params.id } });
    if (!target) return notFound("Admin not found.");
    if (target.role === "SUPER") {
      const supers = await prisma.admin.count({ where: { role: "SUPER" } });
      if (supers <= 1) {
        return NextResponse.json(
          { ok: false, error: "You cannot delete the last SUPER admin." },
          { status: 400 }
        );
      }
    }

    await prisma.admin.delete({ where: { id: params.id } });
    await logActivity(admin.sub, "delete", "admin_user", target.id, target.email);
    return NextResponse.json({ ok: true });
  } catch (err) {
    if ((err as { code?: string })?.code === "P2025") return notFound("Admin not found.");
    return serverError(err, "users.delete");
  }
}
