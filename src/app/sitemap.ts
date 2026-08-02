import type { MetadataRoute } from "next";
import { locales } from "@/i18n/config";
import { getProjects, getServices } from "@/lib/data";

/**
 * Static + content sitemap covering both locales. Data layer falls back to
 * seed content when the DB is unavailable, so the sitemap always renders.
 */

const STATIC_PATHS = [
  "",
  "/about",
  "/services",
  "/projects",
  "/gallery",
  "/contact",
  "/quote",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = (
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  ).replace(/\/$/, "");

  const entries: MetadataRoute.Sitemap = [];

  for (const locale of locales) {
    for (const path of STATIC_PATHS) {
      entries.push({
        url: `${base}/${locale}${path}`,
        lastModified: new Date(),
        changeFrequency: path === "" ? "weekly" : "monthly",
        priority: path === "" ? 1 : 0.8,
      });
    }
  }

  // Content pages (services & project details) from DB or seed fallback.
  const [services, projects] = await Promise.all([getServices(), getProjects()]);
  for (const locale of locales) {
    for (const s of services) {
      entries.push({
        url: `${base}/${locale}/services/${s.slug}`,
        changeFrequency: "monthly",
        priority: 0.7,
      });
    }
    for (const p of projects) {
      entries.push({
        url: `${base}/${locale}/projects/${p.slug}`,
        changeFrequency: "monthly",
        priority: 0.7,
      });
    }
  }

  return entries;
}
