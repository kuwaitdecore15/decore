"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X, Phone } from "lucide-react";
import { otherLocale, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";

/**
 * Sticky site header — transparent over the dark hero, solid charcoal with
 * blur after scrolling. Language switcher swaps the current path between
 * /en and /ar. Mobile opens a slide-in drawer (side adapts to direction).
 */

const NAV_KEYS = ["home", "about", "services", "projects", "gallery", "contact"] as const;

function navHref(locale: Locale, key: (typeof NAV_KEYS)[number]): string {
  return key === "home" ? `/${locale}` : `/${locale}/${key}`;
}

function Wordmark({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  return (
    <Link href={`/${locale}`} className="group flex items-center gap-3">
      <span
        aria-hidden
        className="block h-2.5 w-2.5 rotate-45 border border-gold bg-gold/40 transition group-hover:bg-gold"
      />
      <span className="leading-none">
        <span className="block font-heading text-2xl tracking-wide text-ivory">
          {locale === "ar" ? "ديكور" : "Decore"}
        </span>
        <span className="mt-1 block text-[0.6rem] font-semibold uppercase tracking-eyebrow text-gold">
          {locale === "ar" ? "الكويت" : "Kuwait"}
        </span>
      </span>
      <span className="sr-only">{dict.meta.siteName}</span>
    </Link>
  );
}

export default function SiteHeader({
  locale,
  dict,
  phone,
}: {
  locale: Locale;
  dict: Dictionary;
  phone: string;
}) {
  const pathname = usePathname() || `/${locale}`;
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the drawer on navigation and lock body scroll while open.
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const other = otherLocale(locale);
  const switchedPath = pathname.replace(/^\/(en|ar)(?=\/|$)/, `/${other}`);
  const isActive = (key: (typeof NAV_KEYS)[number]) => {
    const href = navHref(locale, key);
    return key === "home"
      ? pathname === href || pathname === `${href}/`
      : pathname.startsWith(href);
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          scrolled
            ? "border-b border-gold/15 bg-charcoal/95 shadow-lg shadow-black/20 backdrop-blur-md"
            : "border-b border-transparent bg-transparent"
        }`}
      >
        <div className="container flex h-20 items-center justify-between gap-4">
          <Wordmark locale={locale} dict={dict} />

          {/* Desktop nav */}
          <nav className="hidden items-center gap-8 lg:flex" aria-label="Main">
            {NAV_KEYS.map((key) => (
              <Link
                key={key}
                href={navHref(locale, key)}
                className={`relative text-sm font-medium tracking-wide transition-colors after:absolute after:-bottom-2 after:start-0 after:h-px after:bg-gold after:transition-all after:duration-300 ${
                  isActive(key)
                    ? "text-gold after:w-full"
                    : "text-ivory/80 after:w-0 hover:text-ivory hover:after:w-full"
                }`}
              >
                {dict.nav[key]}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-5 lg:flex">
            <a
              href={`tel:${phone.replace(/\s/g, "")}`}
              className="flex items-center gap-2 text-sm text-ivory/70 transition hover:text-gold"
              aria-label={dict.header.callUs}
            >
              <Phone className="h-4 w-4 text-gold" />
              <span dir="ltr">{phone}</span>
            </a>
            <Link
              href={switchedPath}
              className="rounded-full border border-ivory/25 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-ivory/85 transition hover:border-gold hover:text-gold"
              aria-label={dict.header.language}
            >
              {other === "ar" ? "العربية" : "English"}
            </Link>
            <Link
              href={`/${locale}/quote`}
              className="rounded-full bg-gold px-6 py-2.5 text-xs font-bold uppercase tracking-widest text-charcoal shadow-gold transition hover:bg-gold-light"
            >
              {dict.nav.quote}
            </Link>
          </div>

          {/* Mobile toggle */}
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-ivory/25 text-ivory transition hover:border-gold hover:text-gold lg:hidden"
            aria-label={dict.header.openMenu}
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* Mobile drawer */}
      <div
        className={`fixed inset-0 z-[60] lg:hidden ${open ? "" : "pointer-events-none"}`}
        aria-hidden={!open}
      >
        <div
          className={`absolute inset-0 bg-charcoal-deep/70 backdrop-blur-sm transition-opacity duration-400 ${
            open ? "opacity-100" : "opacity-0"
          }`}
          onClick={() => setOpen(false)}
        />
        <aside
          className={`absolute inset-y-0 end-0 flex w-80 max-w-[85vw] flex-col bg-charcoal-deep shadow-2xl transition-transform duration-500 ease-out ${
            open
              ? "translate-x-0"
              : locale === "ar"
                ? "-translate-x-full"
                : "translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between border-b border-ivory/10 px-6 py-5">
            <Wordmark locale={locale} dict={dict} />
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-ivory/20 text-ivory transition hover:border-gold hover:text-gold"
              aria-label={dict.header.closeMenu}
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <nav className="flex flex-col px-6 py-6" aria-label="Mobile">
            {NAV_KEYS.map((key, i) => (
              <Link
                key={key}
                href={navHref(locale, key)}
                style={{ transitionDelay: `${open ? 80 + i * 45 : 0}ms` }}
                className={`border-b border-ivory/5 py-4 font-heading text-xl transition-all duration-500 ${
                  open ? "translate-x-0 opacity-100" : "translate-x-4 opacity-0"
                } ${isActive(key) ? "text-gold" : "text-ivory/85 hover:text-gold"}`}
              >
                {dict.nav[key]}
              </Link>
            ))}
          </nav>
          <div className="mt-auto flex flex-col gap-4 px-6 pb-8">
            <Link
              href={switchedPath}
              className="rounded-full border border-ivory/25 py-3 text-center text-xs font-semibold uppercase tracking-widest text-ivory/85 transition hover:border-gold hover:text-gold"
            >
              {other === "ar" ? "العربية" : "English"}
            </Link>
            <Link
              href={`/${locale}/quote`}
              className="rounded-full bg-gold py-3.5 text-center text-xs font-bold uppercase tracking-widest text-charcoal shadow-gold transition hover:bg-gold-light"
            >
              {dict.nav.quote}
            </Link>
            <a
              href={`tel:${phone.replace(/\s/g, "")}`}
              className="flex items-center justify-center gap-2 text-sm text-ivory/60"
            >
              <Phone className="h-4 w-4 text-gold" />
              <span dir="ltr">{phone}</span>
            </a>
          </div>
        </aside>
      </div>
    </>
  );
}
