import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  Award,
  Clock,
  Mail,
  MapPin,
  Phone,
  Ruler,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import AnimatedCounter from "@/components/animated-counter";
import ContactForm from "@/components/contact-form";
import GoldDivider from "@/components/gold-divider";
import HeroSlider from "@/components/hero-slider";
import ProjectCard from "@/components/project-card";
import Reveal from "@/components/reveal";
import SectionHeading from "@/components/section-heading";
import ServiceCard from "@/components/service-card";
import TestimonialStrip from "@/components/testimonial-strip";
import { isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import {
  getFeaturedProjects,
  getHomepageContent,
  getProjects,
  getSeo,
  getServices,
  getSettings,
} from "@/lib/data";
import { pageMetadata } from "@/lib/page-metadata";

const WHY_ICONS = { Award, Ruler, Clock, ShieldCheck, Sparkles, Users } as const;

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const locale: Locale = isLocale(params.locale) ? params.locale : "en";
  const dict = getDictionary(locale);
  const seo = await getSeo("home", locale);
  return pageMetadata({
    locale,
    path: "",
    title: seo?.metaTitle ?? dict.seo.homeTitle,
    description: seo?.metaDesc ?? dict.seo.homeDesc,
    keywords: seo?.keywords,
  });
}

export default async function HomePage({
  params,
}: {
  params: { locale: string };
}) {
  if (!isLocale(params.locale)) notFound();
  const locale: Locale = params.locale;
  const dict = getDictionary(locale);
  const isAr = locale === "ar";

  const [hero, about, why, stats, testimonials, banner, services, featured, latest, settings] =
    await Promise.all([
      getHomepageContent("hero"),
      getHomepageContent("about"),
      getHomepageContent("why_choose_us"),
      getHomepageContent("stats"),
      getHomepageContent("testimonials"),
      getHomepageContent("banner"),
      getServices(),
      getFeaturedProjects(),
      getProjects(),
      getSettings(),
    ]);

  const categoryLabel = (c: string) =>
    dict.categories[c.toLowerCase() as keyof typeof dict.categories] ?? c;

  const heroSlides = hero.slides.map((s) => ({
    imageUrl: s.imageUrl,
    title: isAr ? s.titleAr : s.titleEn,
    subtitle: isAr ? s.subtitleAr : s.subtitleEn,
  }));

  const featuredCards = featured.slice(0, 3);
  const latestCards = latest.slice(0, 6);

  return (
    <main>
      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <HeroSlider
        slides={heroSlides}
        locale={locale}
        eyebrow={dict.home.heroEyebrow}
        quoteCta={dict.home.heroQuoteCta}
        projectsCta={dict.home.heroProjectsCta}
        prevLabel={dict.common.previous}
        nextLabel={dict.common.next}
      />

      {/* ── Company intro ────────────────────────────────────────────── */}
      <section className="py-20 lg:py-28">
        <div className="container grid items-center gap-14 lg:grid-cols-2">
          <Reveal>
            <div className="relative">
              <div
                aria-hidden
                className="absolute -bottom-5 -end-5 h-full w-full rounded-card border border-gold/40"
              />
              <div className="relative overflow-hidden rounded-card shadow-card">
                <Image
                  src={about.imageUrl}
                  alt={isAr ? about.titleAr : about.titleEn}
                  width={1200}
                  height={900}
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
              <div className="absolute -top-6 start-6 rounded-card bg-charcoal px-6 py-4 shadow-card">
                <p className="font-heading text-3xl text-gold">15+</p>
                <p className="text-[0.6rem] font-bold uppercase tracking-widest text-ivory/70">
                  {dict.home.statsYears}
                </p>
              </div>
            </div>
          </Reveal>
          <div>
            <Reveal>
              <p className="text-xs font-semibold uppercase tracking-eyebrow text-gold">
                {dict.home.introEyebrow}
              </p>
              <h2 className="mt-4 font-heading text-3xl leading-tight text-charcoal md:text-5xl">
                {isAr ? about.titleAr : about.titleEn}
              </h2>
              <GoldDivider className="mt-6 justify-start" />
              <p className="mt-6 leading-relaxed text-stone2">
                {isAr ? about.textAr : about.textEn}
              </p>
            </Reveal>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2">
              {(isAr ? about.pointsAr : about.pointsEn).map((point, i) => (
                <Reveal key={point} delay={0.1 + i * 0.08}>
                  <li className="flex items-center gap-3 text-sm font-medium text-charcoal">
                    <span aria-hidden className="block h-2 w-2 shrink-0 rotate-45 bg-gold" />
                    {point}
                  </li>
                </Reveal>
              ))}
            </ul>
            <Reveal delay={0.4}>
              <Link
                href={`/${locale}/about`}
                className="mt-10 inline-flex items-center gap-3 rounded-full border border-charcoal/20 px-8 py-3.5 text-xs font-bold uppercase tracking-widest text-charcoal transition hover:border-gold hover:bg-gold hover:text-charcoal"
              >
                {dict.home.introCta}
                <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ── Featured designs ─────────────────────────────────────────── */}
      {featuredCards.length > 0 ? (
        <section className="bg-ivory-dark/60 py-20 lg:py-28">
          <div className="container">
            <SectionHeading
              eyebrow={dict.home.featuredEyebrow}
              title={dict.home.featuredTitle}
              intro={dict.home.featuredSubtitle}
            />
            <div className="mt-14 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {featuredCards.map((p, i) => (
                <Reveal key={p.slug} delay={i * 0.12}>
                  <ProjectCard
                    href={`/${locale}/projects/${p.slug}`}
                    imageUrl={p.images[3]?.imageUrl ?? p.images[0]?.imageUrl ?? ""}
                    title={isAr ? p.titleAr : p.titleEn}
                    description={isAr ? p.descAr : p.descEn}
                    categoryLabel={categoryLabel(p.category)}
                    viewLabel={dict.common.viewProject}
                  />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* ── Why choose us ────────────────────────────────────────────── */}
      <section className="bg-arabesque relative overflow-hidden bg-charcoal py-20 lg:py-28">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-40 end-0 h-96 w-96 rounded-full bg-gold/10 blur-3xl"
        />
        <div className="container relative">
          <SectionHeading
            eyebrow={dict.home.whyEyebrow}
            title={dict.home.whyTitle}
            intro={dict.home.whySubtitle}
            tone="dark"
          />
          <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {why.items.map((item, i) => {
              const Icon = WHY_ICONS[item.icon] ?? Award;
              return (
                <Reveal key={item.titleEn} delay={i * 0.1}>
                  <div className="group h-full rounded-card border border-ivory/10 bg-charcoal-light/60 p-7 transition-all duration-500 hover:-translate-y-1.5 hover:border-gold/50 hover:shadow-card-hover">
                    <span className="flex h-14 w-14 items-center justify-center rounded-full border border-gold/40 bg-gold/10 text-gold transition group-hover:bg-gold group-hover:text-charcoal">
                      <Icon className="h-6 w-6" />
                    </span>
                    <h3 className="mt-6 font-heading text-xl text-ivory">
                      {isAr ? item.titleAr : item.titleEn}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-ivory/55">
                      {isAr ? item.descAr : item.descEn}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Services overview ────────────────────────────────────────── */}
      <section className="py-20 lg:py-28">
        <div className="container">
          <SectionHeading
            eyebrow={dict.home.servicesEyebrow}
            title={dict.home.servicesTitle}
            intro={dict.home.servicesSubtitle}
          />
          <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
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
        </div>
      </section>

      {/* ── Stats counters ───────────────────────────────────────────── */}
      <section className="bg-arabesque relative overflow-hidden bg-charcoal py-16 lg:py-20">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(201,162,39,0.12),transparent_65%)]"
        />
        <div className="container relative">
          <Reveal className="text-center">
            <p className="text-xs font-semibold uppercase tracking-eyebrow text-gold">
              {dict.home.statsEyebrow}
            </p>
            <h2 className="mt-3 font-heading text-3xl text-ivory md:text-4xl">
              {dict.home.statsTitle}
            </h2>
          </Reveal>
          <div className="mt-12 grid grid-cols-2 gap-10 lg:grid-cols-4">
            {stats.items.map((s, i) => (
              <Reveal key={s.labelEn} delay={i * 0.1} className="text-center">
                <p className="font-heading text-5xl text-gold md:text-6xl">
                  <AnimatedCounter value={s.value} suffix={s.suffix} />
                </p>
                <p className="mt-3 text-xs font-bold uppercase tracking-widest text-ivory/60">
                  {isAr ? s.labelAr : s.labelEn}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── Promotional banner (§4.6) ────────────────────────────────── */}
      {(isAr ? banner.titleAr : banner.titleEn) ? (
        <section className="relative overflow-hidden border-y border-gold/20 bg-charcoal">
          {banner.imageUrl ? (
            <Image
              src={banner.imageUrl}
              alt=""
              fill
              sizes="100vw"
              className="object-cover opacity-25"
            />
          ) : null}
          <div
            aria-hidden
            className="absolute inset-0 bg-gradient-to-r from-charcoal via-charcoal/75 to-charcoal/45 rtl:bg-gradient-to-l"
          />
          <div aria-hidden className="bg-arabesque pointer-events-none absolute inset-0" />
          <div className="container relative flex flex-col items-start gap-8 py-16 lg:flex-row lg:items-center lg:justify-between lg:py-20">
            <Reveal className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-eyebrow text-gold">
                {isAr ? banner.eyebrowAr : banner.eyebrowEn}
              </p>
              <h2 className="mt-4 font-heading text-3xl leading-tight text-ivory md:text-4xl">
                {isAr ? banner.titleAr : banner.titleEn}
              </h2>
              <GoldDivider tone="dark" className="mt-6 justify-start" />
              <p className="mt-5 leading-relaxed text-ivory/65">
                {isAr ? banner.textAr : banner.textEn}
              </p>
            </Reveal>
            <Reveal delay={0.15}>
              <Link
                href={`/${locale}${banner.ctaLink || "/quote"}`}
                className="inline-flex shrink-0 items-center gap-3 rounded-full bg-gold px-9 py-4 text-xs font-bold uppercase tracking-widest text-charcoal shadow-gold transition hover:bg-gold-light"
              >
                {isAr ? banner.ctaLabelAr : banner.ctaLabelEn}
                <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </Link>
            </Reveal>
          </div>
        </section>
      ) : null}

      {/* ── Latest projects ──────────────────────────────────────────── */}
      <section className="py-20 lg:py-28">
        <div className="container">
          <SectionHeading
            eyebrow={dict.home.projectsEyebrow}
            title={dict.home.projectsTitle}
            intro={dict.home.projectsSubtitle}
          />
          <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {latestCards.map((p, i) => (
              <Reveal key={p.slug} delay={(i % 3) * 0.1}>
                <ProjectCard
                  href={`/${locale}/projects/${p.slug}`}
                  imageUrl={p.images[3]?.imageUrl ?? p.images[0]?.imageUrl ?? ""}
                  title={isAr ? p.titleAr : p.titleEn}
                  description={isAr ? p.descAr : p.descEn}
                  categoryLabel={categoryLabel(p.category)}
                  viewLabel={dict.common.viewProject}
                />
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-12 text-center">
            <Link
              href={`/${locale}/projects`}
              className="inline-flex items-center gap-3 rounded-full border border-charcoal/20 px-9 py-4 text-xs font-bold uppercase tracking-widest text-charcoal transition hover:border-gold hover:bg-gold hover:text-charcoal"
            >
              {dict.common.viewAll}
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* ── Testimonials ─────────────────────────────────────────────── */}
      {testimonials.items.length > 0 ? (
        <section className="bg-ivory-dark/60 py-20 lg:py-28">
          <div className="container">
            <SectionHeading
              eyebrow={dict.home.testimonialsEyebrow}
              title={dict.home.testimonialsTitle}
            />
            <div className="mt-14">
              <TestimonialStrip
                items={testimonials.items.map((t) => ({
                  name: isAr ? t.nameAr : t.nameEn,
                  role: isAr ? t.roleAr : t.roleEn,
                  text: isAr ? t.textAr : t.textEn,
                  rating: t.rating,
                }))}
                locale={locale}
                prevLabel={dict.common.previous}
                nextLabel={dict.common.next}
              />
            </div>
          </div>
        </section>
      ) : null}

      {/* ── Contact section ──────────────────────────────────────────── */}
      <section className="bg-arabesque relative overflow-hidden bg-charcoal py-20 lg:py-28">
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-40 start-0 h-96 w-96 rounded-full bg-gold/10 blur-3xl"
        />
        <div className="container relative grid gap-14 lg:grid-cols-2">
          <div>
            <SectionHeading
              eyebrow={dict.home.contactEyebrow}
              title={dict.home.contactTitle}
              intro={dict.home.contactSubtitle}
              tone="dark"
              align="start"
            />
            <div className="mt-10 space-y-6">
              {[
                { icon: Phone, label: dict.contact.phoneLabel, value: settings.phone, href: `tel:${settings.phone?.replace(/\s/g, "")}`, ltr: true },
                { icon: Mail, label: dict.contact.emailLabel, value: settings.email, href: `mailto:${settings.email}`, ltr: true },
                { icon: MapPin, label: dict.contact.addressLabel, value: isAr ? settings.address_ar : settings.address_en },
              ].map((row) => (
                <Reveal key={row.label}>
                  <div className="flex items-start gap-4">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-gold/10 text-gold">
                      <row.icon className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-widest text-ivory/50">
                        {row.label}
                      </p>
                      {row.href ? (
                        <a
                          href={row.href}
                          dir={row.ltr ? "ltr" : undefined}
                          className="mt-1 block text-lg text-ivory transition hover:text-gold"
                        >
                          {row.value}
                        </a>
                      ) : (
                        <p className="mt-1 text-lg text-ivory">{row.value}</p>
                      )}
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
          <Reveal delay={0.15}>
            <div className="rounded-card bg-ivory p-7 shadow-card md:p-9">
              <ContactForm dict={dict} />
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  );
}
