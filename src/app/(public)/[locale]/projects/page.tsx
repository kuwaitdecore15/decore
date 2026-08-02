import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BeforeAfterSlider from "@/components/before-after-slider";
import PageHero from "@/components/page-hero";
import ProjectsBrowser from "@/components/projects-browser";
import Reveal from "@/components/reveal";
import SectionHeading from "@/components/section-heading";
import { isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getProjects, getSeo } from "@/lib/data";
import { pageMetadata } from "@/lib/page-metadata";

const CATEGORY_ORDER = ["RESIDENTIAL", "COMMERCIAL", "VILLAS", "OFFICES"] as const;

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const locale: Locale = isLocale(params.locale) ? params.locale : "en";
  const dict = getDictionary(locale);
  const seo = await getSeo("projects", locale);
  return pageMetadata({
    locale,
    path: "/projects",
    title: seo?.metaTitle ?? dict.projects.title,
    description: seo?.metaDesc ?? dict.projects.subtitle,
    keywords: seo?.keywords,
  });
}

export default async function ProjectsPage({
  params,
}: {
  params: { locale: string };
}) {
  if (!isLocale(params.locale)) notFound();
  const locale: Locale = params.locale;
  const dict = getDictionary(locale);
  const isAr = locale === "ar";

  const projects = await getProjects();
  const categoryLabel = (c: string) =>
    dict.categories[c.toLowerCase() as keyof typeof dict.categories] ?? c;

  const cards = projects.map((p) => ({
    slug: p.slug,
    href: `/${locale}/projects/${p.slug}`,
    imageUrl: p.images[3]?.imageUrl ?? p.images[0]?.imageUrl ?? "",
    title: isAr ? p.titleAr : p.titleEn,
    description: isAr ? p.descAr : p.descEn,
    category: p.category,
    categoryLabel: categoryLabel(p.category),
  }));

  const filters = [
    { key: "ALL", label: dict.common.all },
    ...CATEGORY_ORDER.map((c) => ({ key: c, label: categoryLabel(c) })),
  ];

  // Projects that have a real before/after pair → comparison sliders.
  const comparisons = projects
    .map((p) => {
      const before = p.images.find((i) => i.isBefore);
      const after = p.images.find((i) => i.isAfter);
      return before && after
        ? {
            slug: p.slug,
            title: isAr ? p.titleAr : p.titleEn,
            beforeUrl: before.imageUrl,
            afterUrl: after.imageUrl,
          }
        : null;
    })
    .filter((c): c is NonNullable<typeof c> => c !== null)
    .slice(0, 2);

  return (
    <main>
      <PageHero
        eyebrow={dict.projects.eyebrow}
        title={dict.projects.title}
        subtitle={dict.projects.subtitle}
      />

      {/* Filterable portfolio */}
      <section className="py-20 lg:py-28">
        <div className="container">
          <ProjectsBrowser
            projects={cards}
            filters={filters}
            viewLabel={dict.common.viewProject}
            emptyLabel={dict.projects.empty}
          />
        </div>
      </section>

      {/* Before / after */}
      {comparisons.length > 0 ? (
        <section className="bg-ivory-dark/60 py-20 lg:py-28">
          <div className="container">
            <SectionHeading
              eyebrow={dict.projects.beforeAfterEyebrow}
              title={dict.projects.beforeAfterTitle}
              intro={dict.projects.beforeAfterSubtitle}
            />
            <div className="mx-auto mt-14 grid max-w-5xl gap-10 lg:grid-cols-2">
              {comparisons.map((c, i) => (
                <Reveal key={c.slug} delay={i * 0.12}>
                  <h3 className="mb-4 text-center font-heading text-xl text-charcoal">
                    {c.title}
                  </h3>
                  <BeforeAfterSlider
                    beforeUrl={c.beforeUrl}
                    afterUrl={c.afterUrl}
                    beforeLabel={dict.projects.before}
                    afterLabel={dict.projects.after}
                    alt={c.title}
                  />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </main>
  );
}
