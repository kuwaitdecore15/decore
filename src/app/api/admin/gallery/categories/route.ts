import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  parseWith,
  readJson,
  requireAdminApi,
  serverError,
} from "@/lib/admin-api";
import { logActivity } from "@/lib/activity";
import { galleryCategorySchema } from "@/lib/validations";

/** GET /api/admin/gallery/categories — categories with item counts. */
export async function GET() {
  const { error } = await requireAdminApi();
  if (error) return error;

  try {
    const categories = await prisma.galleryCategory.findMany({
      orderBy: { sortOrder: "asc" },
      include: { _count: { select: { items: true } } },
    });
    return NextResponse.json({ ok: true, categories });
  } catch (err) {
    return serverError(err, "gallery.categories.list");
  }
}

/** POST /api/admin/gallery/categories — create a category. */
export async function POST(req: NextRequest) {
  const { admin, error } = await requireAdminApi();
  if (error) return error;

  const body = await readJson(req);
  if (body === null) {
    return NextResponse.json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }
  const { data, error: parseError } = parseWith(galleryCategorySchema, body);
  if (parseError) return parseError;

  try {
    const category = await prisma.galleryCategory.create({
      data: { nameEn: data.nameEn, nameAr: data.nameAr, sortOrder: data.sortOrder },
    });
    await logActivity(admin.sub, "create", "gallery_category", category.id, data.nameEn);
    return NextResponse.json({ ok: true, category }, { status: 201 });
  } catch (err) {
    return serverError(err, "gallery.categories.create");
  }
}
