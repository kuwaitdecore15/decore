import type { Metadata } from "next";
import { notFound } from "next/navigation";
import GalleryBrowser from "@/components/gallery-browser";
import PageHero from "@/components/page-hero";
import { isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getGalleryCategories, getSeo } from "@/lib/data";
import { pageMetadata } from "@/lib/page-metadata";

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const locale: Locale = isLocale(params.locale) ? params.locale : "en";
  const dict = getDictionary(locale);
  const seo = await getSeo("gallery", locale);
  return pageMetadata({
    locale,
    path: "/gallery",
    title: seo?.metaTitle ?? dict.gallery.title,
    description: seo?.metaDesc ?? dict.gallery.subtitle,
    keywords: seo?.keywords,
  });
}

export default async function GalleryPage({
  params,
}: {
  params: { locale: string };
}) {
  if (!isLocale(params.locale)) notFound();
  const locale: Locale = params.locale;
  const dict = getDictionary(locale);
  const isAr = locale === "ar";

  const categories = await getGalleryCategories();
  const views = categories.map((c) => ({
    id: c.id,
    name: isAr ? c.nameAr : c.nameEn,
    items: c.items.map((i) => ({
      type: i.type,
      url: i.url,
      title: isAr ? i.titleAr : i.titleEn,
    })),
  }));

  return (
    <main>
      <PageHero
        eyebrow={dict.gallery.eyebrow}
        title={dict.gallery.title}
        subtitle={dict.gallery.subtitle}
      />
      <section className="py-20 lg:py-28">
        <div className="container">
          <GalleryBrowser
            categories={views}
            locale={locale}
            allLabel={dict.common.all}
            emptyLabel={dict.gallery.empty}
            closeLabel={dict.common.close}
            videoBadge={dict.gallery.videoBadge}
          />
        </div>
      </section>
    </main>
  );
}
