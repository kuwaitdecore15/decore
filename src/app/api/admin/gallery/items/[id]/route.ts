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
import { galleryItemSchema } from "@/lib/validations";

type Ctx = { params: { id: string } };

/** PATCH /api/admin/gallery/items/[id] — partial update (any admin). */
export async function PATCH(req: NextRequest, { params }: Ctx) {
  const { admin, error } = await requireAdminApi();
  if (error) return error;

  const body = await readJson(req);
  if (body === null) {
    return NextResponse.json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }
  const { data, error: parseError } = parseWith(galleryItemSchema.partial(), body);
  if (parseError) return parseError;

  try {
    const item = await prisma.galleryItem.update({
      where: { id: params.id },
      data: {
        ...(data.categoryId !== undefined ? { categoryId: data.categoryId || null } : {}),
        ...(data.type !== undefined ? { type: data.type } : {}),
        ...(data.url !== undefined ? { url: data.url } : {}),
        ...(data.titleEn !== undefined ? { titleEn: data.titleEn || null } : {}),
        ...(data.titleAr !== undefined ? { titleAr: data.titleAr || null } : {}),
      },
    });
    await logActivity(admin.sub, "update", "gallery_item", item.id, item.titleEn || item.url);
    return NextResponse.json({ ok: true, item });
  } catch (err) {
    if ((err as { code?: string })?.code === "P2025") return notFound("Gallery item not found.");
    return serverError(err, "gallery.items.update");
  }
}

/** DELETE /api/admin/gallery/items/[id] — SUPER only. */
export async function DELETE(_req: NextRequest, { params }: Ctx) {
  const { admin, error } = await requireSuperApi();
  if (error) return error;

  try {
    const item = await prisma.galleryItem.delete({ where: { id: params.id } });
    await logActivity(admin.sub, "delete", "gallery_item", item.id, item.titleEn || item.url);
    return NextResponse.json({ ok: true });
  } catch (err) {
    if ((err as { code?: string })?.code === "P2025") return notFound("Gallery item not found.");
    return serverError(err, "gallery.items.delete");
  }
}
