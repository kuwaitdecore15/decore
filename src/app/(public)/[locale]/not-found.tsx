import Link from "next/link";
import GoldDivider from "@/components/gold-divider";

/**
 * Localized 404 — rendered inside the [locale] segment, which does not
 * receive route params in Next.js, so both languages are shown together
 * (fitting for a bilingual brand). DirSetter in the layout still applies
 * the current direction.
 */
export default function LocaleNotFound() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-charcoal px-6 py-32 text-center">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(201,162,39,0.14),transparent_60%)]"
      />
      <div className="relative">
        <p className="font-heading text-8xl text-gold md:text-9xl">404</p>
        <GoldDivider tone="dark" className="mt-8" />
        <h1 className="mt-8 font-heading text-3xl text-ivory md:text-4xl">
          This Page Has Been Beautifully Removed
        </h1>
        <p className="mt-3 font-heading text-2xl text-ivory/80 md:text-3xl" dir="rtl">
          هذه الصفحة أُزيلت بأناقة
        </p>
        <p className="mx-auto mt-6 max-w-md text-sm leading-relaxed text-ivory/55">
          The page you&rsquo;re looking for doesn&rsquo;t exist — but our
          portfolio is very much real.
          <span className="mt-1 block" dir="rtl">
            الصفحة التي تبحث عنها غير موجودة — لكن أعمالنا موجودة فعلاً.
          </span>
        </p>
        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link
            href="/en"
            className="rounded-full bg-gold px-8 py-3.5 text-xs font-bold uppercase tracking-widest text-charcoal shadow-gold transition hover:bg-gold-light"
          >
            Back to Home · الرئيسية
          </Link>
          <Link
            href="/en/projects"
            className="rounded-full border border-ivory/30 px-8 py-3.5 text-xs font-bold uppercase tracking-widest text-ivory transition hover:border-gold hover:text-gold"
          >
            View Projects · المشاريع
          </Link>
        </div>
      </div>
    </main>
  );
}
