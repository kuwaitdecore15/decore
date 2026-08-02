/**
 * Shared content shapes used by:
 *  - the Prisma seed script (prisma/seed.ts)
 *  - the runtime fallback layer (src/lib/data.ts) when the DB is unreachable
 *  - public pages and admin forms
 */

export type ProjectCategory = "RESIDENTIAL" | "COMMERCIAL" | "VILLAS" | "OFFICES";
export type GalleryItemType = "IMAGE" | "VIDEO";

export interface ServiceData {
  slug: string;
  titleEn: string;
  titleAr: string;
  descEn: string;
  descAr: string;
  imageUrl: string;
  sortOrder: number;
}

export interface ProjectImageData {
  imageUrl: string;
  captionEn: string;
  captionAr: string;
  sortOrder: number;
  isBefore?: boolean;
  isAfter?: boolean;
}

export interface ProjectData {
  slug: string;
  titleEn: string;
  titleAr: string;
  descEn: string;
  descAr: string;
  category: ProjectCategory;
  isFeatured: boolean;
  images: ProjectImageData[];
}

export interface GalleryItemData {
  type: GalleryItemType;
  url: string;
  titleEn: string;
  titleAr: string;
}

export interface GalleryCategoryData {
  nameEn: string;
  nameAr: string;
  sortOrder: number;
  items: GalleryItemData[];
}

export interface HeroSlide {
  imageUrl: string;
  titleEn: string;
  titleAr: string;
  subtitleEn: string;
  subtitleAr: string;
}

export interface HomeAboutContent {
  imageUrl: string;
  titleEn: string;
  titleAr: string;
  textEn: string;
  textAr: string;
  pointsEn: string[];
  pointsAr: string[];
}

export interface WhyChooseUsItem {
  icon: "Award" | "Ruler" | "Clock" | "ShieldCheck" | "Sparkles" | "Users";
  titleEn: string;
  titleAr: string;
  descEn: string;
  descAr: string;
}

export interface StatItem {
  value: number;
  suffix: string;
  labelEn: string;
  labelAr: string;
}

export interface TestimonialItem {
  nameEn: string;
  nameAr: string;
  roleEn: string;
  roleAr: string;
  textEn: string;
  textAr: string;
  rating: number;
}

/** §4.6 promotional banner — gold-on-charcoal CTA strip on the homepage. */
export interface HomeBannerContent {
  imageUrl: string;
  eyebrowEn: string;
  eyebrowAr: string;
  titleEn: string;
  titleAr: string;
  textEn: string;
  textAr: string;
  ctaLabelEn: string;
  ctaLabelAr: string;
  ctaLink: string;
}

export interface HomepageContentMap {
  hero: { slides: HeroSlide[] };
  about: HomeAboutContent;
  why_choose_us: { items: WhyChooseUsItem[] };
  stats: { items: StatItem[] };
  testimonials: { items: TestimonialItem[] };
  banner: HomeBannerContent;
}

export type HomeSectionKey = keyof HomepageContentMap;

export interface SeoData {
  page: string;
  metaTitleEn: string;
  metaTitleAr: string;
  metaDescEn: string;
  metaDescAr: string;
  keywordsEn: string;
  keywordsAr: string;
}
