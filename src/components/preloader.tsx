"use client";

import { useEffect, useState } from "react";

/**
 * Elegant preloader — brand wordmark over charcoal with an expanding gold
 * line; fades out shortly after mount (and never blocks longer than ~2s).
 */
export default function Preloader({ label }: { label: string }) {
  const [phase, setPhase] = useState<"show" | "fade" | "gone">("show");

  useEffect(() => {
    const fade = window.setTimeout(() => setPhase("fade"), 1100);
    const gone = window.setTimeout(() => setPhase("gone"), 1750);
    return () => {
      window.clearTimeout(fade);
      window.clearTimeout(gone);
    };
  }, []);

  if (phase === "gone") return null;

  return (
    <div
      aria-hidden
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-charcoal-deep transition-opacity duration-700 ${
        phase === "fade" ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <span className="block h-3 w-3 rotate-45 border border-gold bg-gold/40" />
      <p className="mt-6 font-heading text-4xl tracking-wide text-ivory md:text-5xl">
        {label}
      </p>
      <p className="mt-2 text-[0.65rem] font-semibold uppercase tracking-eyebrow text-gold">
        Kuwait
      </p>
      <span className="mt-8 h-px w-32 origin-center animate-gold-line bg-gold" />
    </div>
  );
}
