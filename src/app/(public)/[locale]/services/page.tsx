import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import PageHero from "@/components/page-hero";
import Reveal from "@/components/reveal";
import ServiceCard from "@/components/service-card";
import { isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getSeo, getServices } from "@/lib/data";
import { pageMetadata } from "@/lib/page-metadata";

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const locale: Locale = isLocale(params.locale) ? params.locale : "en";
  const dict = getDictionary(locale);
  const seo = await getSeo("services", locale);
  return pageMetadata({
    locale,
    path: "/services",
    title: seo?.metaTitle ?? dict.services.title,
    description: seo?.metaDesc ?? dict.services.subtitle,
    keywords: seo?.keywords,
  });
}

export default async function ServicesPage({
  params,
}: {
  params: { locale: string };
}) {
  if (!isLocale(params.locale)) notFound();
  const locale: Locale = params.locale;
  const dict = getDictionary(locale);
  const isAr = locale === "ar";
  const services = await getServices();

  return (
    <main>
      <PageHero
        eyebrow={dict.services.eyebrow}
        title={dict.services.title}
        subtitle={dict.services.subtitle}
      />

      <section className="py-20 lg:py-28">
        <div className="container grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((s, i) => (
            <Reveal key={s.slug} delay={(i % 4) * 0.08}>
              <ServiceCard
                href={`/${locale}/services/${s.slug}`}
                imageUrl={s.imageUrl}
                title={isAr ? s.titleAr : s.titleEn}
                description={isAr ? s.descAr : s.descEn}
                index={i}
                readMore={dict.common.readMore}
              />
            </Reveal>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden bg-charcoal py-20">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(201,162,39,0.14),transparent_60%)]"
        />
        <div className="container relative text-center">
          <Reveal>
            <h2 className="font-heading text-3xl text-ivory md:text-4xl">
              {dict.services.ctaTitle}
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-ivory/60">
              {dict.services.ctaSubtitle}
            </p>
            <Link
              href={`/${locale}/quote`}
              className="mt-9 inline-flex items-center gap-3 rounded-full bg-gold px-10 py-4 text-xs font-bold uppercase tracking-widest text-charcoal shadow-gold transition hover:bg-gold-light"
            >
              {dict.nav.quote}
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
          </Reveal>
        </div>
      </section>
    </main>
  );
}
