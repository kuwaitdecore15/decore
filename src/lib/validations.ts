import { z } from "zod";

/**
 * Zod schemas — single source of truth for form/API validation.
 * Public form schemas include a honeypot field ("company") that must stay
 * empty; bots that fill it are silently rejected by the API layer.
 */

const phoneRegex = /^\+?[0-9\s\-()]{7,20}$/;

// Honeypot: present in the form, hidden from humans, must remain empty.
const honeypot = z.string().max(0).optional().or(z.literal("").optional());

// ── Public forms ────────────────────────────────────────────────────────────

export const contactFormSchema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().regex(phoneRegex),
  email: z.string().trim().email().optional().or(z.literal("")),
  message: z.string().trim().min(5).max(2000),
  company: honeypot,
});
export type ContactFormInput = z.infer<typeof contactFormSchema>;

export const quoteFormSchema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().regex(phoneRegex),
  email: z.string().trim().email().optional().or(z.literal("")),
  serviceId: z.string().trim().min(1).optional().or(z.literal("")),
  areaSize: z.string().trim().max(20).optional().or(z.literal("")),
  message: z.string().trim().min(5).max(2000),
  company: honeypot,
});
export type QuoteFormInput = z.infer<typeof quoteFormSchema>;

// ── Admin auth ──────────────────────────────────────────────────────────────

export const adminLoginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(8).max(100),
});
export type AdminLoginInput = z.infer<typeof adminLoginSchema>;

export const adminUserCreateSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email(),
  password: z
    .string()
    .min(8)
    .max(100)
    .regex(/[A-Z]/, "Password needs an uppercase letter")
    .regex(/[0-9]/, "Password needs a digit"),
  role: z.enum(["SUPER", "STAFF"]).default("STAFF"),
});
export type AdminUserCreateInput = z.infer<typeof adminUserCreateSchema>;

// ── Admin CRUD ──────────────────────────────────────────────────────────────

const slugSchema = z
  .string()
  .trim()
  .min(2)
  .max(120)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase-kebab-case");

export const serviceSchema = z.object({
  slug: slugSchema,
  titleEn: z.string().trim().min(2).max(200),
  titleAr: z.string().trim().min(2).max(200),
  descEn: z.string().trim().min(10).max(2000),
  descAr: z.string().trim().min(10).max(2000),
  imageUrl: z.string().trim().max(500).optional().or(z.literal("")),
  sortOrder: z.coerce.number().int().min(0).default(0),
  isActive: z.coerce.boolean().default(true),
});
export type ServiceInput = z.infer<typeof serviceSchema>;

export const projectImageSchema = z.object({
  imageUrl: z.string().trim().min(1).max(500),
  captionEn: z.string().trim().max(300).optional().or(z.literal("")),
  captionAr: z.string().trim().max(300).optional().or(z.literal("")),
  sortOrder: z.coerce.number().int().min(0).default(0),
  isBefore: z.coerce.boolean().default(false),
  isAfter: z.coerce.boolean().default(false),
});
export type ProjectImageInput = z.infer<typeof projectImageSchema>;

export const projectSchema = z.object({
  slug: slugSchema,
  titleEn: z.string().trim().min(2).max(200),
  titleAr: z.string().trim().min(2).max(200),
  descEn: z.string().trim().min(10).max(3000),
  descAr: z.string().trim().min(10).max(3000),
  category: z.enum(["RESIDENTIAL", "COMMERCIAL", "VILLAS", "OFFICES"]),
  isFeatured: z.coerce.boolean().default(false),
  images: z.array(projectImageSchema).default([]),
});
export type ProjectInput = z.infer<typeof projectSchema>;

export const galleryItemSchema = z.object({
  categoryId: z.string().trim().min(1).optional().or(z.literal("")),
  type: z.enum(["IMAGE", "VIDEO"]).default("IMAGE"),
  url: z.string().trim().min(1).max(500),
  titleEn: z.string().trim().max(200).optional().or(z.literal("")),
  titleAr: z.string().trim().max(200).optional().or(z.literal("")),
});
export type GalleryItemInput = z.infer<typeof galleryItemSchema>;

export const galleryCategorySchema = z.object({
  nameEn: z.string().trim().min(2).max(100),
  nameAr: z.string().trim().min(2).max(100),
  sortOrder: z.coerce.number().int().min(0).default(0),
});
export type GalleryCategoryInput = z.infer<typeof galleryCategorySchema>;

export const settingSchema = z.object({
  key: z.string().trim().min(1).max(100),
  value: z.string().max(2000),
});
export type SettingInput = z.infer<typeof settingSchema>;

export const seoSchema = z.object({
  page: z.string().trim().min(1).max(50),
  metaTitleEn: z.string().trim().min(2).max(200),
  metaTitleAr: z.string().trim().min(2).max(200),
  metaDescEn: z.string().trim().min(10).max(500),
  metaDescAr: z.string().trim().min(10).max(500),
  keywordsEn: z.string().trim().max(500).optional().or(z.literal("")),
  keywordsAr: z.string().trim().max(500).optional().or(z.literal("")),
});
export type SeoInput = z.infer<typeof seoSchema>;

/** Homepage section payload is validated loosely — shape lives in content-types.ts */
export const homepageSectionSchema = z.object({
  section: z.enum(["hero", "about", "why_choose_us", "stats", "testimonials", "banner"]),
  content: z.record(z.unknown()),
});
export type HomepageSectionInput = z.infer<typeof homepageSectionSchema>;

// ── Admin-only extras (Stage 3) ─────────────────────────────────────────────

/** Partial update of an admin account — password reset is optional. */
export const adminUserUpdateSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  role: z.enum(["SUPER", "STAFF"]).optional(),
  password: z
    .string()
    .min(8)
    .max(100)
    .regex(/[A-Z]/, "Password needs an uppercase letter")
    .regex(/[0-9]/, "Password needs a digit")
    .optional()
    .or(z.literal("")),
});
export type AdminUserUpdateInput = z.infer<typeof adminUserUpdateSchema>;

/** Inquiry status transitions from the admin panel. */
export const inquiryStatusSchema = z.object({
  status: z.enum(["NEW", "CONTACTED", "CLOSED"]),
});
export type InquiryStatusInput = z.infer<typeof inquiryStatusSchema>;

/** Settings payload: a flat key→value map (keys are whitelisted in the route). */
export const settingsMapSchema = z.record(
  z.string().trim().min(1).max(100),
  z.string().max(2000)
);
export type SettingsMapInput = z.infer<typeof settingsMapSchema>;
