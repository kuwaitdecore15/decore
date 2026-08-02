import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSuperApi, serverError } from "@/lib/admin-api";
import { seedSeo } from "@/lib/seed-data";

/**
 * GET /api/admin/seo — SUPER only. All SEO rows; pages missing from the DB
 * are filled in from the seed defaults so the editor always shows every page.
 */
export async function GET() {
  const { error } = await requireSuperApi();
  if (error) return error;

  try {
    const rows = await prisma.seoSetting.findMany({ orderBy: { page: "asc" } });
    const byPage = new Map(rows.map((r) => [r.page, r]));
    const pages = seedSeo.map((seed) => {
      const row = byPage.get(seed.page);
      byPage.delete(seed.page);
      return row ?? { id: null, ...seed };
    });
    // Any custom pages present in DB but not in the seed list.
    for (const extra of byPage.values()) pages.push(extra);
    return NextResponse.json({ ok: true, pages });
  } catch (err) {
    return serverError(err, "seo.list");
  }
}
