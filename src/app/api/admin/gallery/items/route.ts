import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  parseWith,
  readJson,
  requireAdminApi,
  serverError,
} from "@/lib/admin-api";
import { logActivity } from "@/lib/activity";
import { galleryItemSchema } from "@/lib/validations";

/** GET /api/admin/gallery/items — all items, newest first (?categoryId= filter). */
export async function GET(req: NextRequest) {
  const { error } = await requireAdminApi();
  if (error) return error;

  const categoryId = req.nextUrl.searchParams.get("categoryId");
  try {
    const items = await prisma.galleryItem.findMany({
      where: categoryId ? { categoryId } : undefined,
      orderBy: { createdAt: "desc" },
      include: { category: { select: { id: true, nameEn: true } } },
    });
    return NextResponse.json({ ok: true, items });
  } catch (err) {
    return serverError(err, "gallery.items.list");
  }
}

/** POST /api/admin/gallery/items — create an image/video item. */
export async function POST(req: NextRequest) {
  const { admin, error } = await requireAdminApi();
  if (error) return error;

  const body = await readJson(req);
  if (body === null) {
    return NextResponse.json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }
  const { data, error: parseError } = parseWith(galleryItemSchema, body);
  if (parseError) return parseError;

  try {
    const item = await prisma.galleryItem.create({
      data: {
        categoryId: data.categoryId || null,
        type: data.type,
        url: data.url,
        titleEn: data.titleEn || null,
        titleAr: data.titleAr || null,
      },
    });
    await logActivity(admin.sub, "create", "gallery_item", item.id, data.titleEn || data.url);
    return NextResponse.json({ ok: true, item }, { status: 201 });
  } catch (err) {
    return serverError(err, "gallery.items.create");
  }
}
