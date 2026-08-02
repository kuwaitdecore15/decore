import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  notFound,
  parseWith,
  readJson,
  requireAdminApi,
  requireSuperApi,
  serverError,
} from "@/lib/admin-api";
import { logActivity } from "@/lib/activity";
import { galleryCategorySchema } from "@/lib/validations";

type Ctx = { params: { id: string } };

/** PATCH /api/admin/gallery/categories/[id] — partial update (any admin). */
export async function PATCH(req: NextRequest, { params }: Ctx) {
  const { admin, error } = await requireAdminApi();
  if (error) return error;

  const body = await readJson(req);
  if (body === null) {
    return NextResponse.json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }
  const { data, error: parseError } = parseWith(galleryCategorySchema.partial(), body);
  if (parseError) return parseError;

  try {
    const category = await prisma.galleryCategory.update({
      where: { id: params.id },
      data: {
        ...(data.nameEn !== undefined ? { nameEn: data.nameEn } : {}),
        ...(data.nameAr !== undefined ? { nameAr: data.nameAr } : {}),
        ...(data.sortOrder !== undefined ? { sortOrder: data.sortOrder } : {}),
      },
    });
    await logActivity(admin.sub, "update", "gallery_category", category.id, category.nameEn);
    return NextResponse.json({ ok: true, category });
  } catch (err) {
    if ((err as { code?: string })?.code === "P2025") return notFound("Category not found.");
    return serverError(err, "gallery.categories.update");
  }
}

/** DELETE /api/admin/gallery/categories/[id] — SUPER only. Items are kept (SetNull). */
export async function DELETE(_req: NextRequest, { params }: Ctx) {
  const { admin, error } = await requireSuperApi();
  if (error) return error;

  try {
    const category = await prisma.galleryCategory.delete({ where: { id: params.id } });
    await logActivity(admin.sub, "delete", "gallery_category", category.id, category.nameEn);
    return NextResponse.json({ ok: true });
  } catch (err) {
    if ((err as { code?: string })?.code === "P2025") return notFound("Category not found.");
    return serverError(err, "gallery.categories.delete");
  }
}
