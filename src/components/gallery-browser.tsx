"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import type { Locale } from "@/i18n/config";

/**
 * Gallery browser — category tabs + responsive grid + accessible lightbox
 * (keyboard: Esc close, arrows navigate). Images and videos supported.
 * All data arrives pre-localized.
 */

export interface GalleryItemView {
  type: "IMAGE" | "VIDEO";
  url: string;
  title: string;
}

export interface GalleryCategoryView2 {
  id: string;
  name: string;
  items: GalleryItemView[];
}

export default function GalleryBrowser({
  categories,
  locale,
  allLabel,
  emptyLabel,
  closeLabel,
  videoBadge,
}: {
  categories: GalleryCategoryView2[];
  locale: Locale;
  allLabel: string;
  emptyLabel: string;
  closeLabel: string;
  videoBadge: string;
}) {
  const isRtl = locale === "ar";
  const [activeCat, setActiveCat] = useState("ALL");
  const [lightbox, setLightbox] = useState<number | null>(null);

  const visible: GalleryItemView[] =
    activeCat === "ALL"
      ? categories.flatMap((c) => c.items)
      : categories.find((c) => c.id === activeCat)?.items ?? [];

  const close = useCallback(() => setLightbox(null), []);
  const step = useCallback(
    (dir: 1 | -1) =>
      setLightbox((i) => (i === null ? null : (i + dir + visible.length) % visible.length)),
    [visible.length]
  );

  useEffect(() => {
    if (lightbox === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") step(isRtl ? 1 : -1);
      if (e.key === "ArrowRight") step(isRtl ? -1 : 1);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [lightbox, close, step, isRtl]);

  // Reset lightbox when the filter changes.
  useEffect(() => setLightbox(null), [activeCat]);

  const current = lightbox !== null ? visible[lightbox] : null;

  return (
    <div>
      {/* Category tabs */}
      <div className="flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => setActiveCat("ALL")}
          className={`rounded-full border px-6 py-2.5 text-xs font-bold uppercase tracking-widest transition-all duration-300 ${
            activeCat === "ALL"
              ? "border-gold bg-gold text-charcoal shadow-gold"
              : "border-charcoal/15 text-charcoal/60 hover:border-gold/50 hover:text-gold-dark"
          }`}
        >
          {allLabel}
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setActiveCat(c.id)}
            className={`rounded-full border px-6 py-2.5 text-xs font-bold uppercase tracking-widest transition-all duration-300 ${
              activeCat === c.id
                ? "border-gold bg-gold text-charcoal shadow-gold"
                : "border-charcoal/15 text-charcoal/60 hover:border-gold/50 hover:text-gold-dark"
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      {/* Grid */}
      <motion.div layout className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {visible.map((item, i) => (
            <motion.button
              key={`${item.url}-${i}`}
              layout
              type="button"
              onClick={() => setLightbox(i)}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1, transition: { duration: 0.4 } }}
              exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
              className="group relative aspect-[4/3] overflow-hidden rounded-card border border-charcoal/5 bg-charcoal/5 shadow-card transition-all duration-500 hover:border-gold/40 hover:shadow-card-hover"
            >
              {item.type === "VIDEO" ? (
                <video src={item.url} muted playsInline preload="metadata" className="h-full w-full object-cover" />
              ) : (
                <Image
                  src={item.url}
                  alt={item.title}
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.08]"
                />
              )}
              <div
                aria-hidden
                className="absolute inset-0 bg-gradient-to-t from-charcoal/70 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
              />
              {item.type === "VIDEO" ? (
                <span className="absolute end-4 top-4 flex items-center gap-1.5 rounded-full bg-charcoal/80 px-3 py-1.5 text-[0.65rem] font-bold uppercase tracking-widest text-gold backdrop-blur-sm">
                  <Play className="h-3 w-3 fill-gold" /> {videoBadge}
                </span>
              ) : null}
              {item.title ? (
                <span className="absolute inset-x-0 bottom-0 p-4 text-start font-heading text-lg text-ivory opacity-0 transition-all duration-500 group-hover:opacity-100">
                  {item.title}
                </span>
              ) : null}
            </motion.button>
          ))}
        </AnimatePresence>
      </motion.div>

      {visible.length === 0 ? (
        <p className="mt-16 text-center text-stone2">{emptyLabel}</p>
      ) : null}

      {/* Lightbox */}
      <AnimatePresence>
        {current ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-charcoal-deep/95 p-4 backdrop-blur-md"
            onClick={close}
            role="dialog"
            aria-modal="true"
            aria-label={current.title}
          >
            <button
              type="button"
              onClick={close}
              aria-label={closeLabel}
              className="absolute end-5 top-5 flex h-12 w-12 items-center justify-center rounded-full border border-ivory/25 text-ivory transition hover:border-gold hover:text-gold"
            >
              <X className="h-5 w-5" />
            </button>
            {visible.length > 1 ? (
              <>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); step(isRtl ? 1 : -1); }}
                  className="absolute start-4 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-ivory/25 text-ivory transition hover:border-gold hover:text-gold"
                  aria-label="‹"
                >
                  <ChevronLeft className="h-5 w-5 rtl:rotate-180" />
                </button>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); step(isRtl ? -1 : 1); }}
                  className="absolute end-4 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-ivory/25 text-ivory transition hover:border-gold hover:text-gold"
                  aria-label="›"
                >
                  <ChevronRight className="h-5 w-5 rtl:rotate-180" />
                </button>
              </>
            ) : null}
            <motion.figure
              key={current.url}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              className="max-h-full max-w-5xl"
              onClick={(e) => e.stopPropagation()}
            >
              {current.type === "VIDEO" ? (
                <video src={current.url} controls autoPlay className="max-h-[78vh] w-auto rounded-card" />
              ) : (
                <Image
                  src={current.url}
                  alt={current.title}
                  width={1600}
                  height={1200}
                  className="max-h-[78vh] w-auto rounded-card border border-gold/20 object-contain"
                />
              )}
              {current.title ? (
                <figcaption className="mt-4 text-center font-heading text-lg text-ivory/85">
                  {current.title}
                </figcaption>
              ) : null}
            </motion.figure>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
