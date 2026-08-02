import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  Clock,
  Facebook,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Twitter,
} from "lucide-react";
import ContactForm from "@/components/contact-form";
import PageHero from "@/components/page-hero";
import Reveal from "@/components/reveal";
import SectionHeading from "@/components/section-heading";
import { isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getSeo, getSettings } from "@/lib/data";
import { pageMetadata } from "@/lib/page-metadata";

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const locale: Locale = isLocale(params.locale) ? params.locale : "en";
  const dict = getDictionary(locale);
  const seo = await getSeo("contact", locale);
  return pageMetadata({
    locale,
    path: "/contact",
    title: seo?.metaTitle ?? dict.contact.title,
    description: seo?.metaDesc ?? dict.contact.subtitle,
    keywords: seo?.keywords,
  });
}

export default async function ContactPage({
  params,
}: {
  params: { locale: string };
}) {
  if (!isLocale(params.locale)) notFound();
  const locale: Locale = params.locale;
  const dict = getDictionary(locale);
  const isAr = locale === "ar";
  const t = dict.contact;

  const settings = await getSettings();
  const whatsappNumber = (settings.whatsapp ?? "").replace(/\D/g, "");

  const infoRows = [
    {
      icon: Phone,
      label: t.phoneLabel,
      value: settings.phone,
      href: `tel:${(settings.phone ?? "").replace(/\s/g, "")}`,
      ltr: true,
    },
    {
      icon: MessageCircle,
      label: t.whatsappLabel,
      value: settings.whatsapp,
      href: whatsappNumber ? `https://wa.me/${whatsappNumber}` : undefined,
      ltr: true,
    },
    {
      icon: Mail,
      label: t.emailLabel,
      value: settings.email,
      href: settings.email ? `mailto:${settings.email}` : undefined,
      ltr: true,
    },
    {
      icon: MapPin,
      label: t.addressLabel,
      value: isAr ? settings.address_ar : settings.address_en,
    },
    {
      icon: Clock,
      label: t.hoursLabel,
      value: isAr ? settings.hours_ar : settings.hours_en,
    },
  ].filter((r) => r.value);

  const socials = [
    { href: settings.facebook, icon: Facebook, label: "Facebook" },
    { href: settings.instagram, icon: Instagram, label: "Instagram" },
    { href: settings.twitter, icon: Twitter, label: "X" },
    { href: settings.linkedin, icon: Linkedin, label: "LinkedIn" },
  ].filter((s) => s.href);

  return (
    <main>
      <PageHero eyebrow={t.eyebrow} title={t.title} subtitle={t.subtitle} />

      <section className="py-20 lg:py-28">
        <div className="container grid gap-14 lg:grid-cols-[380px_1fr]">
          {/* Info column */}
          <div>
            <SectionHeading eyebrow={t.eyebrow} title={t.infoTitle} align="start" />
            <div className="mt-10 space-y-6">
              {infoRows.map((row, i) => (
                <Reveal key={row.label} delay={i * 0.07}>
                  <div className="flex items-start gap-4">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-gold/10 text-gold-dark">
                      <row.icon className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-widest text-stone2">
                        {row.label}
                      </p>
                      {row.href ? (
                        <a
                          href={row.href}
                          dir={row.ltr ? "ltr" : undefined}
                          target={row.href.startsWith("http") ? "_blank" : undefined}
                          rel={row.href.startsWith("http") ? "noopener noreferrer" : undefined}
                          className="mt-1 inline-block text-base font-medium text-charcoal transition hover:text-gold-dark"
                        >
                          {row.value}
                        </a>
                      ) : (
                        <p className="mt-1 text-base font-medium leading-relaxed text-charcoal">
                          {row.value}
                        </p>
                      )}
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>

            {socials.length > 0 ? (
              <Reveal delay={0.3}>
                <p className="mt-10 text-xs font-bold uppercase tracking-widest text-stone2">
                  {t.followUs}
                </p>
                <div className="mt-4 flex gap-3">
                  {socials.map(({ href, icon: Icon, label }) => (
                    <a
                      key={label}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      className="flex h-11 w-11 items-center justify-center rounded-full border border-charcoal/15 text-charcoal/60 transition hover:border-gold hover:bg-gold/10 hover:text-gold-dark"
                    >
                      <Icon className="h-4 w-4" />
                    </a>
                  ))}
                </div>
              </Reveal>
            ) : null}
          </div>

          {/* Form column */}
          <Reveal delay={0.15}>
            <div className="rounded-card border border-charcoal/5 bg-white p-7 shadow-card md:p-10">
              <h2 className="font-heading text-2xl text-charcoal">{t.formTitle}</h2>
              <span aria-hidden className="mt-4 block h-px w-16 bg-gold" />
              <div className="mt-8">
                <ContactForm dict={dict} />
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Map */}
      {settings.map_embed ? (
        <section className="bg-ivory-dark/60 py-20 lg:py-24">
          <div className="container">
            <SectionHeading eyebrow={t.mapTitle} title={t.addressLabel} />
            <Reveal className="mt-12">
              <div className="overflow-hidden rounded-card border-4 border-gold/30 shadow-card">
                <iframe
                  src={settings.map_embed}
                  title={t.mapTitle}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                  className="h-[420px] w-full border-0"
                />
              </div>
            </Reveal>
          </div>
        </section>
      ) : null}
    </main>
  );
}
