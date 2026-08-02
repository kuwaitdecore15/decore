import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  notFound,
  parseWith,
  prismaError,
  readJson,
  requireAdminApi,
  requireSuperApi,
  serverError,
} from "@/lib/admin-api";
import { logActivity } from "@/lib/activity";
import { serviceSchema } from "@/lib/validations";

type Ctx = { params: { id: string } };

/** PATCH /api/admin/services/[id] — partial update (any admin). */
export async function PATCH(req: NextRequest, { params }: Ctx) {
  const { admin, error } = await requireAdminApi();
  if (error) return error;

  const body = await readJson(req);
  if (body === null) {
    return NextResponse.json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }
  const { data, error: parseError } = parseWith(serviceSchema.partial(), body);
  if (parseError) return parseError;

  try {
    const service = await prisma.service.update({
      where: { id: params.id },
      data: {
        ...(data.slug !== undefined ? { slug: data.slug } : {}),
        ...(data.titleEn !== undefined ? { titleEn: data.titleEn } : {}),
        ...(data.titleAr !== undefined ? { titleAr: data.titleAr } : {}),
        ...(data.descEn !== undefined ? { descEn: data.descEn } : {}),
        ...(data.descAr !== undefined ? { descAr: data.descAr } : {}),
        ...(data.imageUrl !== undefined ? { imageUrl: data.imageUrl || null } : {}),
        ...(data.sortOrder !== undefined ? { sortOrder: data.sortOrder } : {}),
        ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
      },
    });
    await logActivity(admin.sub, "update", "service", service.id, service.titleEn);
    return NextResponse.json({ ok: true, service });
  } catch (err) {
    const handled = prismaError(err, "service");
    if (handled) return handled;
    return serverError(err, "services.update");
  }
}

/** DELETE /api/admin/services/[id] — SUPER only. */
export async function DELETE(_req: NextRequest, { params }: Ctx) {
  const { admin, error } = await requireSuperApi();
  if (error) return error;

  try {
    const service = await prisma.service.delete({ where: { id: params.id } });
    await logActivity(admin.sub, "delete", "service", service.id, service.titleEn);
    return NextResponse.json({ ok: true });
  } catch (err) {
    const handled = prismaError(err, "service");
    if (handled) return handled;
    if ((err as { code?: string })?.code === "P2025") return notFound();
    return serverError(err, "services.delete");
  }
}
