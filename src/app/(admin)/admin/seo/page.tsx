import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getAdminFromCookie } from "@/lib/auth";
import { seedSeo } from "@/lib/seed-data";
import { PageHeader } from "@/components/admin/ui";
import AccessDenied from "@/components/admin/access-denied";
import SeoEditor, { type SeoPageRow } from "@/components/admin/seo-editor";

export const metadata: Metadata = {
  title: "SEO",
  robots: { index: false, follow: false },
};

export default async function AdminSeoPage() {
  const admin = await getAdminFromCookie();
  if (admin?.role !== "SUPER") return <AccessDenied />;

  let pages: SeoPageRow[] = seedSeo.map((s) => ({ id: null, ...s }));
  try {
    const rows = await prisma.seoSetting.findMany({ orderBy: { page: "asc" } });
    const byPage = new Map(rows.map((r) => [r.page, r]));
    pages = seedSeo.map((s) => {
      const row = byPage.get(s.page);
      byPage.delete(s.page);
      return row ?? { id: null, ...s };
    });
    for (const extra of byPage.values()) pages.push(extra);
  } catch {
    // DB unavailable — seed defaults render (saving will surface the error).
  }

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        title="SEO"
        description="Meta titles, descriptions and keywords per page — used for search results and social previews in both languages."
      />
      <SeoEditor pages={pages} />
    </div>
  );
}
