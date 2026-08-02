import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  parseWith,
  readJson,
  requireSuperApi,
  serverError,
} from "@/lib/admin-api";
import { logActivity } from "@/lib/activity";
import { seedSeo } from "@/lib/seed-data";
import { seoSchema } from "@/lib/validations";

type Ctx = { params: { page: string } };

/** GET /api/admin/seo/[page] — SUPER only. Single page SEO (DB or seed). */
export async function GET(_req: NextRequest, { params }: Ctx) {
  const { error } = await requireSuperApi();
  if (error) return error;

  try {
    const row = await prisma.seoSetting.findUnique({ where: { page: params.page } });
    if (row) return NextResponse.json({ ok: true, page: row });
  } catch (err) {
    return serverError(err, "seo.get");
  }
  const seed = seedSeo.find((s) => s.page === params.page);
  if (!seed) {
    return NextResponse.json({ ok: false, error: "Unknown page." }, { status: 404 });
  }
  return NextResponse.json({ ok: true, page: { id: null, ...seed } });
}

/** PUT /api/admin/seo/[page] — SUPER only. Upsert meta for one page. */
export async function PUT(req: NextRequest, { params }: Ctx) {
  const { admin, error } = await requireSuperApi();
  if (error) return error;

  const body = await readJson(req);
  if (body === null) {
    return NextResponse.json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }
  const { data, error: parseError } = parseWith(seoSchema.omit({ page: true }), body);
  if (parseError) return parseError;

  try {
    const page = await prisma.seoSetting.upsert({
      where: { page: params.page },
      create: {
        page: params.page,
        metaTitleEn: data.metaTitleEn,
        metaTitleAr: data.metaTitleAr,
        metaDescEn: data.metaDescEn,
        metaDescAr: data.metaDescAr,
        keywordsEn: data.keywordsEn || null,
        keywordsAr: data.keywordsAr || null,
      },
      update: {
        metaTitleEn: data.metaTitleEn,
        metaTitleAr: data.metaTitleAr,
        metaDescEn: data.metaDescEn,
        metaDescAr: data.metaDescAr,
        keywordsEn: data.keywordsEn || null,
        keywordsAr: data.keywordsAr || null,
      },
    });
    await logActivity(admin.sub, "update", "seo", page.id, params.page);
    return NextResponse.json({ ok: true, page });
  } catch (err) {
    return serverError(err, "seo.update");
  }
}
