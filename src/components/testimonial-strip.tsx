"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Quote, Star } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import type { Locale } from "@/i18n/config";

/**
 * Testimonial strip — one elegant quote at a time with a soft fade,
 * gold stars, arrows and dots. RTL-aware navigation.
 */

export interface TestimonialView {
  name: string;
  role: string;
  text: string;
  rating: number;
}

export default function TestimonialStrip({
  items,
  locale,
  prevLabel,
  nextLabel,
}: {
  items: TestimonialView[];
  locale: Locale;
  prevLabel: string;
  nextLabel: string;
}) {
  const [index, setIndex] = useState(0);
  const isRtl = locale === "ar";
  const count = items.length;

  const go = useCallback((dir: 1 | -1) => setIndex((i) => (i + dir + count) % count), [count]);

  useEffect(() => {
    if (count < 2) return;
    const t = window.setInterval(() => go(1), 8000);
    return () => window.clearInterval(t);
  }, [go, count, index]);

  if (count === 0) return null;
  const item = items[index];

  return (
    <div className="relative mx-auto max-w-3xl text-center">
      <Quote aria-hidden className="mx-auto h-10 w-10 rotate-180 text-gold/50" />
      <div className="relative mt-6 min-h-[11rem] md:min-h-[9rem]">
        <AnimatePresence mode="wait">
          <motion.figure
            key={index}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } }}
            exit={{ opacity: 0, y: -12, transition: { duration: 0.3 } }}
          >
            <div className="flex justify-center gap-1">
              {Array.from({ length: item.rating }).map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-gold text-gold" />
              ))}
            </div>
            <blockquote className="mt-5 font-heading text-xl leading-relaxed text-charcoal md:text-2xl">
              &ldquo;{item.text}&rdquo;
            </blockquote>
            <figcaption className="mt-6">
              <p className="text-sm font-bold uppercase tracking-widest text-charcoal">{item.name}</p>
              <p className="mt-1 text-xs uppercase tracking-widest text-stone2">{item.role}</p>
            </figcaption>
          </motion.figure>
        </AnimatePresence>
      </div>

      {count > 1 ? (
        <div className="mt-8 flex items-center justify-center gap-6">
          <button
            type="button"
            onClick={() => go(isRtl ? 1 : -1)}
            aria-label={prevLabel}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-charcoal/15 text-charcoal/60 transition hover:border-gold hover:text-gold"
          >
            <ChevronLeft className="h-5 w-5 rtl:rotate-180" />
          </button>
          <div className="flex gap-2.5">
            {items.map((t, i) => (
              <button
                key={`${t.name}-${i}`}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`${i + 1} / ${count}`}
                className={`h-2 rounded-full transition-all duration-400 ${
                  i === index ? "w-7 bg-gold" : "w-2 bg-charcoal/20 hover:bg-charcoal/40"
                }`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => go(isRtl ? -1 : 1)}
            aria-label={nextLabel}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-charcoal/15 text-charcoal/60 transition hover:border-gold hover:text-gold"
          >
            <ChevronRight className="h-5 w-5 rtl:rotate-180" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
