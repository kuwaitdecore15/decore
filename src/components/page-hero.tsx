import Reveal from "@/components/reveal";

/**
 * Dark charcoal band that tops every inner page — sits under the transparent
 * header and gives it an elegant backdrop.
 */
export default function PageHero({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <section className="relative overflow-hidden bg-charcoal pb-16 pt-36 md:pb-24 md:pt-44">
      {/* decorative gold glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 start-1/2 h-72 w-[42rem] -translate-x-1/2 rounded-full bg-gold/10 blur-3xl rtl:translate-x-1/2"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-gold/60 to-transparent"
      />
      <div className="container relative text-center">
        <Reveal>
          <p className="text-xs font-semibold uppercase tracking-eyebrow text-gold">
            {eyebrow}
          </p>
          <h1 className="mx-auto mt-4 max-w-4xl font-heading text-4xl leading-tight text-ivory md:text-6xl">
            {title}
          </h1>
          {subtitle ? (
            <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-ivory/60">
              {subtitle}
            </p>
          ) : null}
        </Reveal>
      </div>
    </section>
  );
}
