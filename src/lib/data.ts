import { prisma } from "@/lib/prisma";
import type { Locale } from "@/i18n/config";
import type {
  GalleryCategoryData,
  GalleryItemData,
  HomeSectionKey,
  HomepageContentMap,
  ProjectCategory,
  ProjectData,
  ServiceData,
} from "@/lib/content-types";
import {
  seedGallery,
  seedHomepage,
  seedProjects,
  seedSeo,
  seedServices,
  seedSettings,
} from "@/lib/seed-data";

/**
 * Public data layer — CRITICAL PATTERN:
 * Every fetch tries Prisma first and falls back to the static content in
 * src/lib/seed-data.ts on ANY error (DB not configured, connection down,
 * tables not migrated yet). This lets public pages render fully without a
 * database; admin CRUD bypasses this module and uses prisma directly.
 *
 * All functions return the normalized shapes from content-types.ts, so
 * callers never depend on Prisma row shapes.
 */

export interface GalleryCategoryView extends GalleryCategoryData {
  id: string;
}

export interface LocalizedSeo {
  page: string;
  metaTitle: string;
  metaDesc: string;
  keywords: string;
}

// ── Services ────────────────────────────────────────────────────────────────

export async function getServices(): Promise<ServiceData[]> {
  try {
    const rows = await prisma.service.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    });
    return rows.map((r) => ({
      slug: r.slug,
      titleEn: r.titleEn,
      titleAr: r.titleAr,
      descEn: r.descEn,
      descAr: r.descAr,
      imageUrl: r.imageUrl ?? "",
      sortOrder: r.sortOrder,
    }));
  } catch {
    return seedServices;
  }
}

export async function getServiceBySlug(
  slug: string
): Promise<ServiceData | null> {
  try {
    const r = await prisma.service.findUnique({ where: { slug } });
    if (!r || !r.isActive) return null;
    return {
      slug: r.slug,
      titleEn: r.titleEn,
      titleAr: r.titleAr,
      descEn: r.descEn,
      descAr: r.descAr,
      imageUrl: r.imageUrl ?? "",
      sortOrder: r.sortOrder,
    };
  } catch {
    return seedServices.find((s) => s.slug === slug) ?? null;
  }
}

// ── Projects ────────────────────────────────────────────────────────────────

type ProjectRowWithImages = {
  slug: string;
  titleEn: string;
  titleAr: string;
  descEn: string;
  descAr: string;
  category: ProjectCategory;
  isFeatured: boolean;
  images: {
    imageUrl: string;
    captionEn: string | null;
    captionAr: string | null;
    sortOrder: number;
    isBefore: boolean;
    isAfter: boolean;
  }[];
};

function mapProject(r: ProjectRowWithImages): ProjectData {
  return {
    slug: r.slug,
    titleEn: r.titleEn,
    titleAr: r.titleAr,
    descEn: r.descEn,
    descAr: r.descAr,
    category: r.category,
    isFeatured: r.isFeatured,
    images: r.images.map((img) => ({
      imageUrl: img.imageUrl,
      captionEn: img.captionEn ?? "",
      captionAr: img.captionAr ?? "",
      sortOrder: img.sortOrder,
      isBefore: img.isBefore,
      isAfter: img.isAfter,
    })),
  };
}

const projectInclude = {
  images: { orderBy: { sortOrder: "asc" as const } },
};

export async function getFeaturedProjects(): Promise<ProjectData[]> {
  try {
    const rows = await prisma.project.findMany({
      where: { isFeatured: true },
      include: projectInclude,
      orderBy: { updatedAt: "desc" },
    });
    return rows.map(mapProject);
  } catch {
    return seedProjects.filter((p) => p.isFeatured);
  }
}

export async function getProjects(
  category?: ProjectCategory
): Promise<ProjectData[]> {
  try {
    const rows = await prisma.project.findMany({
      where: category ? { category } : undefined,
      include: projectInclude,
      orderBy: { updatedAt: "desc" },
    });
    return rows.map(mapProject);
  } catch {
    return category
      ? seedProjects.filter((p) => p.category === category)
      : seedProjects;
  }
}

export async function getProjectBySlug(
  slug: string
): Promise<ProjectData | null> {
  try {
    const r = await prisma.project.findUnique({
      where: { slug },
      include: projectInclude,
    });
    return r ? mapProject(r) : null;
  } catch {
    return seedProjects.find((p) => p.slug === slug) ?? null;
  }
}

// ── Gallery ─────────────────────────────────────────────────────────────────

export async function getGalleryCategories(): Promise<GalleryCategoryView[]> {
  try {
    const rows = await prisma.galleryCategory.findMany({
      orderBy: { sortOrder: "asc" },
      include: { items: { orderBy: { createdAt: "desc" } } },
    });
    return rows.map((c) => ({
      id: c.id,
      nameEn: c.nameEn,
      nameAr: c.nameAr,
      sortOrder: c.sortOrder,
      items: c.items.map((i) => ({
        type: i.type,
        url: i.url,
        titleEn: i.titleEn ?? "",
        titleAr: i.titleAr ?? "",
      })),
    }));
  } catch {
    // Synthetic ids keep category filtering functional in fallback mode.
    return seedGallery.map((c, i) => ({ id: `seed-gallery-${i + 1}`, ...c }));
  }
}

export async function getGalleryItems(
  categoryId?: string
): Promise<GalleryItemData[]> {
  try {
    const rows = await prisma.galleryItem.findMany({
      where: categoryId ? { categoryId } : undefined,
      orderBy: { createdAt: "desc" },
    });
    return rows.map((i) => ({
      type: i.type,
      url: i.url,
      titleEn: i.titleEn ?? "",
      titleAr: i.titleAr ?? "",
    }));
  } catch {
    const categories = await getGalleryCategories();
    const source = categoryId
      ? categories.filter((c) => c.id === categoryId)
      : categories;
    return source.flatMap((c) => c.items);
  }
}

// ── Homepage sections ───────────────────────────────────────────────────────

export async function getHomepageContent<K extends HomeSectionKey>(
  section: K
): Promise<HomepageContentMap[K]> {
  try {
    const row = await prisma.homepageContent.findUnique({
      where: { section },
    });
    if (row) return row.content as unknown as HomepageContentMap[K];
    return seedHomepage[section];
  } catch {
    return seedHomepage[section];
  }
}

// ── Settings & SEO ──────────────────────────────────────────────────────────

export async function getSettings(): Promise<Record<string, string>> {
  try {
    const rows = await prisma.websiteSetting.findMany();
    if (rows.length === 0) return seedSettings;
    return Object.fromEntries(rows.map((r) => [r.key, r.value]));
  } catch {
    return seedSettings;
  }
}

export async function getSeo(
  pageKey: string,
  locale: Locale
): Promise<LocalizedSeo | null> {
  try {
    const r = await prisma.seoSetting.findUnique({ where: { page: pageKey } });
    if (!r) return fallbackSeo(pageKey, locale);
    return {
      page: r.page,
      metaTitle: locale === "ar" ? r.metaTitleAr : r.metaTitleEn,
      metaDesc: locale === "ar" ? r.metaDescAr : r.metaDescEn,
      keywords:
        (locale === "ar" ? r.keywordsAr : r.keywordsEn) ?? "",
    };
  } catch {
    return fallbackSeo(pageKey, locale);
  }
}

function fallbackSeo(pageKey: string, locale: Locale): LocalizedSeo | null {
  const s = seedSeo.find((x) => x.page === pageKey);
  if (!s) return null;
  return {
    page: s.page,
    metaTitle: locale === "ar" ? s.metaTitleAr : s.metaTitleEn,
    metaDesc: locale === "ar" ? s.metaDescAr : s.metaDescEn,
    keywords: locale === "ar" ? s.keywordsAr : s.keywordsEn,
  };
}
