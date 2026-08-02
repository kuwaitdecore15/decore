import type { Metadata } from "next";
import type { Locale } from "@/i18n/config";

/**
 * Per-page metadata builder — pairs SEO-layer content (getSeo, with seed
 * fallback) with hreflang alternates for both locales. `path` is the
 * locale-less route ("" for home, "/about", "/services/<slug>" …).
 */
export function pageMetadata({
  locale,
  path,
  title,
  description,
  keywords,
}: {
  locale: Locale;
  path: string;
  title: string;
  description: string;
  keywords?: string;
}): Metadata {
  return {
    title,
    description,
    keywords: keywords || undefined,
    alternates: {
      canonical: `/${locale}${path}`,
      languages: {
        en: `/en${path}`,
        ar: `/ar${path}`,
      },
    },
    openGraph: {
      title,
      description,
      locale: locale === "ar" ? "ar_KW" : "en_US",
      type: "website",
      images: [{ url: "/seed/og-default.svg" }],
    },
  };
}
