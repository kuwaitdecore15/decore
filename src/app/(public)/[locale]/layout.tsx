import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { fontVariables } from "@/lib/fonts";
import "../../globals.css";
import Preloader from "@/components/preloader";
import SiteFooter from "@/components/site-footer";
import SiteHeader from "@/components/site-header";
import VisitTracker from "@/components/visit-tracker";
import WhatsappFloat from "@/components/whatsapp-float";
import { isLocale, locales, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getServices, getSettings } from "@/lib/data";

/**
 * Public ROOT layout (route group "(public)") — renders <html lang dir>
 * server-side from the locale segment, so Arabic pages are RTL from the
 * very first paint. Mounts the public chrome: preloader, sticky header,
 * rich footer, WhatsApp float and the silent visit tracker. Settings come
 * from the data layer with a seed fallback, so this renders fully without
 * a database.
 */

export const viewport: Viewport = {
  themeColor: "#1C1C1E",
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const locale: Locale = isLocale(params.locale) ? params.locale : "en";
  const dict = getDictionary(locale);

  return {
    metadataBase: new URL(
      process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
    ),
    title: {
      default: dict.seo.homeTitle,
      template: "%s | Decore Kuwait",
    },
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "any" },
        { url: "/favicon.svg", type: "image/svg+xml" },
      ],
      shortcut: "/favicon.ico",
    },
    description: dict.seo.homeDesc,
    alternates: {
      canonical: `/${locale}`,
      languages: { en: "/en", ar: "/ar" },
    },
    openGraph: {
      siteName: dict.meta.siteName,
      locale: locale === "ar" ? "ar_KW" : "en_US",
      type: "website",
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { locale: string };
}) {
  if (!isLocale(params.locale)) {
    notFound();
  }
  const locale = params.locale;
  const dict = getDictionary(locale);
  const [settings, services] = await Promise.all([getSettings(), getServices()]);

  const footerServices = services.map((s) => ({
    slug: s.slug,
    title: locale === "ar" ? s.titleAr : s.titleEn,
  }));

  return (
    <html
      lang={locale}
      dir={locale === "ar" ? "rtl" : "ltr"}
      className={fontVariables}
    >
      <body>
        <Preloader label={locale === "ar" ? "ديكور" : "Decore"} />
        <VisitTracker />
        <SiteHeader locale={locale} dict={dict} phone={settings.phone ?? ""} />
        {children}
        <SiteFooter
          locale={locale}
          dict={dict}
          settings={settings}
          services={footerServices}
        />
        <WhatsappFloat
          whatsapp={settings.whatsapp ?? ""}
          ariaLabel={dict.whatsapp.ariaLabel}
          tooltip={dict.whatsapp.tooltip}
          greeting={
            locale === "ar"
              ? "مرحباً ديكور الكويت، أود الاستفسار عن خدماتكم."
              : "Hello Decore Kuwait, I'd like to ask about your services."
          }
        />
      </body>
    </html>
  );
}
