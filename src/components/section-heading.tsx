import GoldDivider from "@/components/gold-divider";
import Reveal from "@/components/reveal";

/**
 * Standard section header: uppercase gold eyebrow, serif title, gold divider
 * ornament and an optional intro paragraph. `tone` matches the section
 * background (light = ivory sections, dark = charcoal sections).
 */
export default function SectionHeading({
  eyebrow,
  title,
  intro,
  tone = "light",
  align = "center",
}: {
  eyebrow: string;
  title: string;
  intro?: string;
  tone?: "light" | "dark";
  align?: "center" | "start";
}) {
  const alignCls = align === "center" ? "text-center items-center" : "text-start items-start";
  return (
    <Reveal className={`flex flex-col ${alignCls}`}>
      <p className="text-xs font-semibold uppercase tracking-eyebrow text-gold">
        {eyebrow}
      </p>
      <h2
        className={`mt-4 max-w-3xl font-heading text-3xl leading-tight md:text-5xl ${
          tone === "light" ? "text-charcoal" : "text-ivory"
        }`}
      >
        {title}
      </h2>
      <GoldDivider tone={tone} className="mt-6" />
      {intro ? (
        <p
          className={`mt-6 max-w-2xl text-base leading-relaxed ${
            tone === "light" ? "text-stone2" : "text-ivory/60"
          }`}
        >
          {intro}
        </p>
      ) : null}
    </Reveal>
  );
}
