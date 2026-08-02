"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import type { Locale } from "@/i18n/config";

/**
 * Full-screen hero slider — Ken Burns imagery, gold gradient overlay,
 * word-by-word headline animation, dual CTAs, arrows + progress dots.
 * Fully RTL aware (arrows mirror, sliding direction follows the locale).
 */

export interface HeroSlideView {
  imageUrl: string;
  title: string;
  subtitle: string;
}

const AUTOPLAY_MS = 7000;

export default function HeroSlider({
  slides,
  locale,
  eyebrow,
  quoteCta,
  projectsCta,
  prevLabel,
  nextLabel,
}: {
  slides: HeroSlideView[];
  locale: Locale;
  eyebrow: string;
  quoteCta: string;
  projectsCta: string;
  prevLabel: string;
  nextLabel: string;
}) {
  const [index, setIndex] = useState(0);
  const isRtl = locale === "ar";
  const count = slides.length;

  const go = useCallback(
    (dir: 1 | -1) => setIndex((i) => (i + dir + count) % count),
    [count]
  );

  useEffect(() => {
    if (count < 2) return;
    const t = window.setInterval(() => go(1), AUTOPLAY_MS);
    return () => window.clearInterval(t);
  }, [go, count, index]);

  if (count === 0) return null;
  const slide = slides[index];

  return (
    <section className="relative flex min-h-[100svh] items-center overflow-hidden bg-charcoal">
      {/* Slides */}
      {slides.map((s, i) => (
        <div
          key={s.imageUrl}
          aria-hidden={i !== index}
          className={`absolute inset-0 transition-opacity duration-[1400ms] ease-out ${
            i === index ? "opacity-100" : "opacity-0"
          }`}
        >
          <Image
            key={`${s.imageUrl}-${i === index}`}
            src={s.imageUrl}
            alt=""
            fill
            sizes="100vw"
            priority={i === 0}
            className={`h-full w-full object-cover brightness-[0.85] ${i === index ? "animate-kenburns" : ""}`}
          />
        </div>
      ))}

      {/* Gold-tinted gradient overlays */}
      <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-charcoal/85 via-charcoal/55 to-charcoal/90" />
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(201,162,39,0.14),transparent_60%)]" />
      {/* Signature arabesque texture */}
      <div aria-hidden className="bg-arabesque pointer-events-none absolute inset-0" />

      {/* Content */}
      <div className="container relative z-10 pb-28 pt-36 text-center">
        <AnimatePresence mode="wait">
          <motion.div key={index} initial="hidden" animate="visible" exit="exit">
            <motion.p
              variants={{ hidden: { opacity: 0, y: 18 }, visible: { opacity: 1, y: 0, transition: { duration: 0.7 } }, exit: { opacity: 0 } }}
              className="text-xs font-semibold uppercase tracking-eyebrow text-gold"
            >
              {eyebrow}
            </motion.p>

            <h1 className="mx-auto mt-6 max-w-4xl font-heading text-4xl leading-[1.15] text-ivory sm:text-5xl md:text-7xl">
              {slide.title.split(" ").map((word, wi) => (
                <motion.span
                  key={`${index}-${wi}`}
                  className="inline-block"
                  variants={{
                    hidden: { opacity: 0, y: 26, filter: "blur(6px)" },
                    visible: {
                      opacity: 1,
                      y: 0,
                      filter: "blur(0px)",
                      transition: { duration: 0.65, delay: 0.25 + wi * 0.09, ease: [0.22, 1, 0.36, 1] },
                    },
                    exit: { opacity: 0, transition: { duration: 0.25 } },
                  }}
                >
                  {word}
                  {wi < slide.title.split(" ").length - 1 ? "\u00A0" : ""}
                </motion.span>
              ))}
            </h1>

            <motion.p
              variants={{ hidden: { opacity: 0, y: 18 }, visible: { opacity: 1, y: 0, transition: { duration: 0.7, delay: 0.7 } }, exit: { opacity: 0 } }}
              className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-ivory/70 md:text-lg"
            >
              {slide.subtitle}
            </motion.p>

            <motion.div
              variants={{ hidden: { opacity: 0, y: 18 }, visible: { opacity: 1, y: 0, transition: { duration: 0.7, delay: 0.9 } }, exit: { opacity: 0 } }}
              className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row"
            >
              <Link
                href={`/${locale}/quote`}
                className="w-full rounded-full bg-gold px-9 py-4 text-xs font-bold uppercase tracking-widest text-charcoal shadow-gold transition hover:bg-gold-light sm:w-auto"
              >
                {quoteCta}
              </Link>
              <Link
                href={`/${locale}/projects`}
                className="w-full rounded-full border border-ivory/35 px-9 py-4 text-xs font-bold uppercase tracking-widest text-ivory backdrop-blur-sm transition hover:border-gold hover:text-gold sm:w-auto"
              >
                {projectsCta}
              </Link>
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Controls */}
      {count > 1 ? (
        <>
          <div className="absolute bottom-10 start-1/2 z-10 flex -translate-x-1/2 items-center gap-3 rtl:translate-x-1/2">
            {slides.map((s, i) => (
              <button
                key={s.imageUrl}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`${i + 1} / ${count}`}
                className="group relative h-6 w-10"
              >
                <span
                  className={`absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 rounded-full transition-all duration-500 ${
                    i === index ? "bg-gold" : "bg-ivory/30 group-hover:bg-ivory/60"
                  }`}
                />
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => go(isRtl ? 1 : -1)}
            aria-label={prevLabel}
            className="absolute start-4 top-1/2 z-10 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-ivory/25 text-ivory/80 backdrop-blur-sm transition hover:border-gold hover:text-gold md:flex"
          >
            <ChevronLeft className="h-5 w-5 rtl:rotate-180" />
          </button>
          <button
            type="button"
            onClick={() => go(isRtl ? -1 : 1)}
            aria-label={nextLabel}
            className="absolute end-4 top-1/2 z-10 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-ivory/25 text-ivory/80 backdrop-blur-sm transition hover:border-gold hover:text-gold md:flex"
          >
            <ChevronRight className="h-5 w-5 rtl:rotate-180" />
          </button>
        </>
      ) : null}

      {/* Bottom fade into the next section */}
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-ivory to-transparent" />
    </section>
  );
}
