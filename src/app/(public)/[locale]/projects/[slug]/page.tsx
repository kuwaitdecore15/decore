import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import PageHero from "@/components/page-hero";
import ProjectTimeline from "@/components/project-timeline";
import Reveal from "@/components/reveal";
import SectionHeading from "@/components/section-heading";
import { isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getProjectBySlug, getProjects, getSeo } from "@/lib/data";
import { pageMetadata } from "@/lib/page-metadata";

// Dynamic rendering: root layout reads the x-locale header (set by
// middleware) to emit correct <html lang dir> — RTL Arabic on first paint.
export const dynamic = "force-dynamic";

/**
 * Project detail — step-by-step journey timeline from first survey to final
 * reveal, plus prev/next project navigation and a quote CTA.
 */


export async function generateMetadata({
  params,
}: {
  params: { locale: string; slug: string };
}): Promise<Metadata> {
  const locale: Locale = isLocale(params.locale) ? params.locale : "en";
  const dict = getDictionary(locale);
  const project = await getProjectBySlug(params.slug);
  if (!project) {
    const seo = await getSeo("projects", locale);
    return pageMetadata({
      locale,
      path: "/projects",
      title: seo?.metaTitle ?? dict.projects.title,
      description: seo?.metaDesc ?? dict.projects.subtitle,
    });
  }
  const title = locale === "ar" ? project.titleAr : project.titleEn;
  const desc = locale === "ar" ? project.descAr : project.descEn;
  return pageMetadata({
    locale,
    path: `/projects/${project.slug}`,
    title,
    description: desc.slice(0, 160),
  });
}

export default async function ProjectDetailPage({
  params,
}: {
  params: { locale: string; slug: string };
}) {
  if (!isLocale(params.locale)) notFound();
  const locale: Locale = params.locale;
  const dict = getDictionary(locale);
  const isAr = locale === "ar";

  const [project, all] = await Promise.all([
    getProjectBySlug(params.slug),
    getProjects(),
  ]);
  if (!project) notFound();

  const idx = all.findIndex((p) => p.slug === project.slug);
  const prev = idx > 0 ? all[idx - 1] : null;
  const next = idx >= 0 && idx < all.length - 1 ? all[idx + 1] : null;

  const title = isAr ? project.titleAr : project.titleEn;
  const desc = isAr ? project.descAr : project.descEn;
  const categoryLabel =
    dict.categories[project.category.toLowerCase() as keyof typeof dict.categories] ??
    project.category;

  const steps = [...project.images]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((img) => ({
      imageUrl: img.imageUrl,
      caption: isAr ? img.captionAr : img.captionEn,
    }));

  const navCard = (p: typeof prev, label: string, align: "start" | "end") =>
    p ? (
      <Link
        href={`/${locale}/projects/${p.slug}`}
        className={`group flex flex-col gap-2 rounded-card border border-charcoal/10 bg-white p-6 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-gold/50 hover:shadow-card-hover ${
          align === "end" ? "items-end text-end" : "items-start text-start"
        }`}
      >
        <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gold">
          {align === "start" ? (
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
          ) : null}
          {label}
          {align === "end" ? (
            <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          ) : null}
        </span>
        <span className="font-heading text-lg text-charcoal transition group-hover:text-gold-dark">
          {isAr ? p.titleAr : p.titleEn}
        </span>
      </Link>
    ) : (
      <span />
    );

  return (
    <main>
      <PageHero eyebrow={categoryLabel} title={title} subtitle={desc} />

      {/* Journey timeline */}
      <section className="py-20 lg:py-28">
        <div className="container">
          <SectionHeading
            eyebrow={dict.projects.eyebrow}
            title={dict.projects.timelineTitle}
            intro={dict.projects.timelineSubtitle}
          />
          <div className="mt-16">
            <ProjectTimeline steps={steps} stepLabel={dict.common.step} />
          </div>
        </div>
      </section>

      {/* Prev / next */}
      <section className="border-t border-gold/20 bg-ivory-dark/60 py-14">
        <div className="container grid gap-6 sm:grid-cols-2">
          <Reveal>{navCard(prev, dict.projects.prevProject, "start")}</Reveal>
          <Reveal delay={0.1}>{navCard(next, dict.projects.nextProject, "end")}</Reveal>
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
              {dict.projects.ctaTitle}
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-ivory/60">
              {dict.projects.ctaSubtitle}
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
