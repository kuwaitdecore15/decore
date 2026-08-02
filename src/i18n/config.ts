export const locales = ["en", "ar"] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

/** Direction of a locale — Arabic is fully RTL. */
export function dirOf(locale: Locale): "ltr" | "rtl" {
  return locale === "ar" ? "rtl" : "ltr";
}

/** The opposite locale, used by the language switcher label. */
export function otherLocale(locale: Locale): Locale {
  return locale === "en" ? "ar" : "en";
}
