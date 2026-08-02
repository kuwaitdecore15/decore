import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PageHero from "@/components/page-hero";
import QuoteForm from "@/components/quote-form";
import Reveal from "@/components/reveal";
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
  const seo = await getSeo("quote", locale);
  return pageMetadata({
    locale,
    path: "/quote",
    title: seo?.metaTitle ?? dict.quote.title,
    description: seo?.metaDesc ?? dict.quote.subtitle,
    keywords: seo?.keywords,
  });
}

export default async function QuotePage({
  params,
}: {
  params: { locale: string };
}) {
  if (!isLocale(params.locale)) notFound();
  const locale: Locale = params.locale;
  const dict = getDictionary(locale);
  const isAr = locale === "ar";

  const services = await getServices();
  const options = services.map((s) => ({
    slug: s.slug,
    title: isAr ? s.titleAr : s.titleEn,
  }));

  return (
    <main>
      <PageHero
        eyebrow={dict.quote.eyebrow}
        title={dict.quote.title}
        subtitle={dict.quote.subtitle}
      />
      <section className="py-20 lg:py-28">
        <div className="container">
          <Reveal>
            <div className="mx-auto max-w-3xl rounded-card border border-charcoal/5 bg-white p-7 shadow-card md:p-12">
              <h2 className="font-heading text-2xl text-charcoal">
                {dict.quote.formTitle}
              </h2>
              <span aria-hidden className="mt-4 block h-px w-16 bg-gold" />
              <div className="mt-8">
                <QuoteForm dict={dict} services={options} />
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  );
}
