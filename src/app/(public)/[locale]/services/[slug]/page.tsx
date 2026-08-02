import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import GoldDivider from "@/components/gold-divider";
import Reveal from "@/components/reveal";
import SectionHeading from "@/components/section-heading";
import { isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getGalleryItems, getSeo, getServiceBySlug, getServices } from "@/lib/data";
import { pageMetadata } from "@/lib/page-metadata";

// Dynamic rendering: root layout reads the x-locale header (set by
// middleware) to emit correct <html lang dir> — RTL Arabic on first paint.
export const dynamic = "force-dynamic";

/**
 * Service detail — hero banner, rich description, design gallery and a
 * quote CTA. Pre-rendered for every service slug (seed fallback included).
 */


export async function generateMetadata({
  params,
}: {
  params: { locale: string; slug: string };
}): Promise<Metadata> {
  const locale: Locale = isLocale(params.locale) ? params.locale : "en";
  const dict = getDictionary(locale);
  const service = await getServiceBySlug(params.slug);
  if (!service) {
    return pageMetadata({
      locale,
      path: "/services",
      title: dict.services.title,
      description: dict.services.subtitle,
    });
  }
  const title = locale === "ar" ? service.titleAr : service.titleEn;
  const desc = locale === "ar" ? service.descAr : service.descEn;
  return pageMetadata({
    locale,
    path: `/services/${service.slug}`,
    title,
    description: desc.slice(0, 160),
  });
}

export default async function ServiceDetailPage({
  params,
}: {
  params: { locale: string; slug: string };
}) {
  if (!isLocale(params.locale)) notFound();
  const locale: Locale = params.locale;
  const dict = getDictionary(locale);
  const isAr = locale === "ar";

  const service = await getServiceBySlug(params.slug);
  if (!service) notFound();

  const [galleryItems, allServices] = await Promise.all([
    getGalleryItems(),
    getServices(),
  ]);
  const gallery = galleryItems.filter((g) => g.type === "IMAGE").slice(0, 6);
  const others = allServices.filter((s) => s.slug !== service.slug).slice(0, 4);

  const title = isAr ? service.titleAr : service.titleEn;
  const desc = isAr ? service.descAr : service.descEn;

  return (
    <main>
      {/* Hero banner */}
      <section className="relative flex min-h-[70vh] items-end overflow-hidden bg-charcoal">
        <Image
          src={service.imageUrl}
          alt={title}
          fill
          sizes="100vw"
          className="absolute inset-0 h-full w-full object-cover opacity-60"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/50 to-charcoal/30"
        />
        <div className="container relative pb-16 pt-40">
          <Reveal>
            <Link
              href={`/${locale}/services`}
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gold transition hover:text-gold-light"
            >
              <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
              {dict.services.backToServices}
            </Link>
            <h1 className="mt-6 max-w-3xl font-heading text-4xl leading-tight text-ivory md:text-6xl">
              {title}
            </h1>
            <GoldDivider tone="dark" className="mt-6 justify-start" />
          </Reveal>
        </div>
      </section>

      {/* Description */}
      <section className="py-20 lg:py-24">
        <div className="container grid gap-12 lg:grid-cols-[1fr_320px]">
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-eyebrow text-gold">
              {dict.services.eyebrow}
            </p>
            <p className="mt-6 font-heading text-2xl leading-relaxed text-charcoal md:text-3xl md:leading-relaxed">
              {desc}
            </p>
          </Reveal>
          <Reveal delay={0.15}>
            <div className="rounded-card border border-gold/25 bg-gold/5 p-7">
              <h2 className="font-heading text-xl text-charcoal">
                {dict.services.detailCtaTitle}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-stone2">
                {dict.services.detailCtaSubtitle}
              </p>
              <Link
                href={`/${locale}/quote`}
                className="mt-6 inline-flex items-center gap-3 rounded-full bg-gold px-7 py-3.5 text-xs font-bold uppercase tracking-widest text-charcoal shadow-gold transition hover:bg-gold-light"
              >
                {dict.nav.quote}
                <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Design gallery */}
      {gallery.length > 0 ? (
        <section className="bg-ivory-dark/60 py-20 lg:py-24">
          <div className="container">
            <SectionHeading
              eyebrow={dict.gallery.eyebrow}
              title={dict.services.detailGalleryTitle}
            />
            <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {gallery.map((g, i) => (
                <Reveal key={`${g.url}-${i}`} delay={(i % 3) * 0.08}>
                  <div className="group overflow-hidden rounded-card border border-charcoal/5 shadow-card transition-all duration-500 hover:border-gold/40 hover:shadow-card-hover">
                    <Image
                      src={g.url}
                      alt={isAr ? g.titleAr : g.titleEn}
                      width={800}
                      height={600}
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-[1.07]"
                    />
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Other services */}
      {others.length > 0 ? (
        <section className="py-20 lg:py-24">
          <div className="container">
            <SectionHeading
              eyebrow={dict.services.eyebrow}
              title={dict.services.otherServices}
            />
            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {others.map((s, i) => (
                <Reveal key={s.slug} delay={i * 0.07}>
                  <Link
                    href={`/${locale}/services/${s.slug}`}
                    className="group flex items-center justify-between gap-3 rounded-card border border-charcoal/10 bg-white px-6 py-5 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-gold/50 hover:shadow-card-hover"
                  >
                    <span className="font-heading text-lg text-charcoal transition group-hover:text-gold-dark">
                      {isAr ? s.titleAr : s.titleEn}
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-gold transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </main>
  );
}
