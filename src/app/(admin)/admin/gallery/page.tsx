import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getAdminFromCookie } from "@/lib/auth";
import { PageHeader } from "@/components/admin/ui";
import GalleryManager, {
  type GalleryCategoryWithItems,
} from "@/components/admin/gallery-manager";

export const metadata: Metadata = {
  title: "Gallery",
  robots: { index: false, follow: false },
};

export default async function AdminGalleryPage() {
  const admin = await getAdminFromCookie();

  let categories: GalleryCategoryWithItems[] = [];
  let uncategorized: GalleryCategoryWithItems["items"] = [];
  try {
    categories = await prisma.galleryCategory.findMany({
      orderBy: { sortOrder: "asc" },
      include: { items: { orderBy: { createdAt: "desc" } } },
    });
    uncategorized = await prisma.galleryItem.findMany({
      where: { categoryId: null },
      orderBy: { createdAt: "desc" },
    });
  } catch {
    // DB unavailable — empty states render.
  }

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="Gallery"
        description="Photo and video gallery — organize items into categories shown as filters on the public gallery page."
      />
      <GalleryManager
        categories={categories}
        uncategorized={uncategorized}
        role={admin?.role ?? "STAFF"}
      />
    </div>
  );
}
