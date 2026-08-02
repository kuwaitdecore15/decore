import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Gem, Hourglass, Lightbulb, ShieldCheck } from "lucide-react";
import AnimatedCounter from "@/components/animated-counter";
import GoldDivider from "@/components/gold-divider";
import PageHero from "@/components/page-hero";
import Reveal from "@/components/reveal";
import SectionHeading from "@/components/section-heading";
import { isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getHomepageContent, getSeo } from "@/lib/data";
import { pageMetadata } from "@/lib/page-metadata";

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const locale: Locale = isLocale(params.locale) ? params.locale : "en";
  const dict = getDictionary(locale);
  const seo = await getSeo("about", locale);
  return pageMetadata({
    locale,
    path: "/about",
    title: seo?.metaTitle ?? dict.about.title,
    description: seo?.metaDesc ?? dict.about.subtitle,
    keywords: seo?.keywords,
  });
}

export default async function AboutPage({
  params,
}: {
  params: { locale: string };
}) {
  if (!isLocale(params.locale)) notFound();
  const locale: Locale = params.locale;
  const dict = getDictionary(locale);
  const isAr = locale === "ar";
  const t = dict.about;

  const stats = await getHomepageContent("stats");

  const values = [
    { icon: Gem, title: t.value1Title, desc: t.value1Desc },
    { icon: Lightbulb, title: t.value2Title, desc: t.value2Desc },
    { icon: Hourglass, title: t.value3Title, desc: t.value3Desc },
    { icon: ShieldCheck, title: t.value4Title, desc: t.value4Desc },
  ];

  const milestones = [
    { year: t.milestone1Year, title: t.milestone1Title, desc: t.milestone1Desc },
    { year: t.milestone2Year, title: t.milestone2Title, desc: t.milestone2Desc },
    { year: t.milestone3Year, title: t.milestone3Title, desc: t.milestone3Desc },
    { year: t.milestone4Year, title: t.milestone4Title, desc: t.milestone4Desc },
  ];

  const team = [
    { img: "/seed/team-1.svg", name: t.team1Name, role: t.team1Role },
    { img: "/seed/team-2.svg", name: t.team2Name, role: t.team2Role },
    { img: "/seed/team-3.svg", name: t.team3Name, role: t.team3Role },
    { img: "/seed/team-4.svg", name: t.team4Name, role: t.team4Role },
  ];

  return (
    <main>
      <PageHero eyebrow={t.eyebrow} title={t.title} subtitle={t.subtitle} />

      {/* Story */}
      <section className="py-20 lg:py-28">
        <div className="container grid items-center gap-14 lg:grid-cols-2">
          <div>
            <Reveal>
              <p className="text-xs font-semibold uppercase tracking-eyebrow text-gold">
                {t.storyEyebrow}
              </p>
              <h2 className="mt-4 font-heading text-3xl leading-tight text-charcoal md:text-4xl">
                {t.storyTitle}
              </h2>
              <GoldDivider className="mt-6 justify-start" />
              <p className="mt-6 leading-relaxed text-stone2">{t.storyP1}</p>
              <p className="mt-4 leading-relaxed text-stone2">{t.storyP2}</p>
            </Reveal>
          </div>
          <Reveal delay={0.15}>
            <div className="relative">
              <div
                aria-hidden
                className="absolute -bottom-5 -start-5 h-full w-full rounded-card border border-gold/40"
              />
              <div className="relative overflow-hidden rounded-card shadow-card">
                <Image
                  src="/seed/about-atelier.svg"
                  alt={t.storyTitle}
                  width={1200}
                  height={900}
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Values */}
      <section className="relative overflow-hidden bg-charcoal py-20 lg:py-28">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-40 start-0 h-96 w-96 rounded-full bg-gold/10 blur-3xl"
        />
        <div className="container relative">
          <SectionHeading eyebrow={t.valuesEyebrow} title={t.valuesTitle} tone="dark" />
          <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((v, i) => (
              <Reveal key={v.title} delay={i * 0.1}>
                <div className="group h-full rounded-card border border-ivory/10 bg-charcoal-light/60 p-7 transition-all duration-500 hover:-translate-y-1.5 hover:border-gold/50">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full border border-gold/40 bg-gold/10 text-gold transition group-hover:bg-gold group-hover:text-charcoal">
                    <v.icon className="h-6 w-6" />
                  </span>
                  <h3 className="mt-6 font-heading text-xl text-ivory">{v.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-ivory/55">{v.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-b border-gold/20 bg-ivory-dark/60 py-14">
        <div className="container grid grid-cols-2 gap-10 lg:grid-cols-4">
          {stats.items.map((s, i) => (
            <Reveal key={s.labelEn} delay={i * 0.1} className="text-center">
              <p className="font-heading text-4xl text-gold-dark md:text-5xl">
                <AnimatedCounter value={s.value} suffix={s.suffix} />
              </p>
              <p className="mt-2 text-xs font-bold uppercase tracking-widest text-stone2">
                {isAr ? s.labelAr : s.labelEn}
              </p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Team */}
      <section className="py-20 lg:py-28">
        <div className="container">
          <SectionHeading eyebrow={t.teamEyebrow} title={t.teamTitle} intro={t.teamSubtitle} />
          <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {team.map((m, i) => (
              <Reveal key={m.name} delay={i * 0.1}>
                <div className="group text-center">
                  <div className="relative mx-auto aspect-[4/5] overflow-hidden rounded-card border border-charcoal/5 shadow-card transition-all duration-500 group-hover:border-gold/40 group-hover:shadow-card-hover">
                    <Image
                      src={m.img}
                      alt={m.name}
                      fill
                      sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.06]"
                    />
                    <div
                      aria-hidden
                      className="absolute inset-x-0 bottom-0 h-1 scale-x-0 bg-gold transition-transform duration-500 group-hover:scale-x-100"
                    />
                  </div>
                  <h3 className="mt-5 font-heading text-xl text-charcoal">{m.name}</h3>
                  <p className="mt-1 text-xs font-bold uppercase tracking-widest text-gold-dark">
                    {m.role}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="bg-ivory-dark/60 py-20 lg:py-28">
        <div className="container">
          <SectionHeading eyebrow={t.timelineEyebrow} title={t.timelineTitle} />
          <div className="relative mx-auto mt-16 max-w-4xl">
            <div
              aria-hidden
              className="absolute inset-y-0 start-4 w-px bg-gradient-to-b from-gold/10 via-gold/50 to-gold/10 md:start-1/2"
            />
            <ol className="space-y-12">
              {milestones.map((m, i) => (
                <li key={m.year} className="relative">
                  <span
                    aria-hidden
                    className="absolute start-4 top-1 z-10 block h-4 w-4 -translate-x-1/2 rotate-45 border-2 border-gold bg-ivory md:start-1/2 rtl:translate-x-1/2"
                  />
                  <Reveal
                    delay={0.05 * i}
                    className={`ms-12 md:ms-0 md:w-1/2 ${
                      i % 2 === 0
                        ? "md:pe-14 md:text-end"
                        : "md:ms-auto md:ps-14 md:text-start"
                    }`}
                  >
                    <p className="font-heading text-3xl text-gold-dark">{m.year}</p>
                    <h3 className="mt-2 font-heading text-xl text-charcoal">{m.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-stone2">{m.desc}</p>
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>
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
            <h2 className="font-heading text-3xl text-ivory md:text-5xl">{t.ctaTitle}</h2>
            <p className="mx-auto mt-5 max-w-xl text-ivory/60">{t.ctaSubtitle}</p>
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
