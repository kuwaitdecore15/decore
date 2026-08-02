import { Playfair_Display, Inter, Amiri, Tajawal } from "next/font/google";

/**
 * Brand typography — loaded once as CSS variables and shared by the two
 * root layouts (public [locale] and admin). See tailwind.config.ts for how
 * the variables map to font-heading / font-body (Arabic swap via [dir=rtl]).
 */

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const amiri = Amiri({
  subsets: ["arabic"],
  weight: ["400", "700"],
  variable: "--font-amiri",
  display: "swap",
});

const tajawal = Tajawal({
  subsets: ["arabic"],
  weight: ["400", "500", "700"],
  variable: "--font-tajawal",
  display: "swap",
});

/** className bundle for the <html> element of every root layout. */
export const fontVariables = `${playfair.variable} ${inter.variable} ${amiri.variable} ${tajawal.variable}`;
