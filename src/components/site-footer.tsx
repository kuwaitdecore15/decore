import Link from "next/link";
import { Facebook, Instagram, Linkedin, Mail, MapPin, Phone, Twitter, Clock } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import GoldDivider from "@/components/gold-divider";

/**
 * Rich site footer — navigation, services, contact details (from settings),
 * socials and address block on deep charcoal with gold accents.
 */
export default function SiteFooter({
  locale,
  dict,
  settings,
  services,
}: {
  locale: Locale;
  dict: Dictionary;
  settings: Record<string, string>;
  services: { slug: string; title: string }[];
}) {
  const year = new Date().getFullYear();
  const address = locale === "ar" ? settings.address_ar : settings.address_en;
  const hours = locale === "ar" ? settings.hours_ar : settings.hours_en;

  const socials = [
    { href: settings.facebook, icon: Facebook, label: "Facebook" },
    { href: settings.instagram, icon: Instagram, label: "Instagram" },
    { href: settings.twitter, icon: Twitter, label: "X" },
    { href: settings.linkedin, icon: Linkedin, label: "LinkedIn" },
  ].filter((s) => s.href);

  const quickLinks = [
    { href: `/${locale}`, label: dict.nav.home },
    { href: `/${locale}/about`, label: dict.nav.about },
    { href: `/${locale}/services`, label: dict.nav.services },
    { href: `/${locale}/projects`, label: dict.nav.projects },
    { href: `/${locale}/gallery`, label: dict.nav.gallery },
    { href: `/${locale}/contact`, label: dict.nav.contact },
    { href: `/${locale}/quote`, label: dict.nav.quote },
  ];

  return (
    <footer className="bg-arabesque relative bg-charcoal-deep text-ivory/65">
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/70 to-transparent"
      />
      <div className="container grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-4 lg:py-20">
        {/* Brand */}
        <div>
          <div className="flex items-center gap-3">
            <span aria-hidden className="block h-2.5 w-2.5 rotate-45 border border-gold bg-gold/40" />
            <span className="font-heading text-2xl text-ivory">
              {locale === "ar" ? "ديكور الكويت" : "Decore Kuwait"}
            </span>
          </div>
          <p className="mt-5 max-w-xs text-sm leading-relaxed">{dict.footer.tagline}</p>
          <div className="mt-6 flex gap-3">
            {socials.map(({ href, icon: Icon, label }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-ivory/15 text-ivory/60 transition hover:border-gold hover:bg-gold/10 hover:text-gold"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        {/* Quick links */}
        <nav aria-label={dict.footer.quickLinks}>
          <h3 className="text-xs font-semibold uppercase tracking-eyebrow text-gold">
            {dict.footer.quickLinks}
          </h3>
          <ul className="mt-6 space-y-3 text-sm">
            {quickLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="transition hover:text-gold">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Services */}
        <nav aria-label={dict.footer.servicesTitle}>
          <h3 className="text-xs font-semibold uppercase tracking-eyebrow text-gold">
            {dict.footer.servicesTitle}
          </h3>
          <ul className="mt-6 space-y-3 text-sm">
            {services.slice(0, 6).map((s) => (
              <li key={s.slug}>
                <Link
                  href={`/${locale}/services/${s.slug}`}
                  className="transition hover:text-gold"
                >
                  {s.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Contact */}
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-eyebrow text-gold">
            {dict.footer.contactTitle}
          </h3>
          <ul className="mt-6 space-y-4 text-sm">
            <li className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
              <span>{address}</span>
            </li>
            <li className="flex items-center gap-3">
              <Phone className="h-4 w-4 shrink-0 text-gold" />
              <a href={`tel:${settings.phone?.replace(/\s/g, "")}`} className="transition hover:text-gold" dir="ltr">
                {settings.phone}
              </a>
            </li>
            <li className="flex items-center gap-3">
              <Mail className="h-4 w-4 shrink-0 text-gold" />
              <a href={`mailto:${settings.email}`} className="transition hover:text-gold">
                {settings.email}
              </a>
            </li>
            <li className="flex items-center gap-3">
              <Clock className="h-4 w-4 shrink-0 text-gold" />
              <span>{hours}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-ivory/10">
        <div className="container flex flex-col items-center gap-4 py-6 text-xs text-ivory/45 md:flex-row md:justify-between">
          <p>
            © {year} {dict.meta.siteName} — {dict.footer.rights}
          </p>
          <GoldDivider tone="dark" className="opacity-60" />
          <p>{dict.footer.crafted}</p>
        </div>
      </div>
    </footer>
  );
}
