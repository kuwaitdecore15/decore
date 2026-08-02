"use client";

import { ChevronsLeftRight } from "lucide-react";
import Image from "next/image";
import { useCallback, useRef, useState } from "react";

/**
 * Before/after comparison slider — drag the gold handle (or tap/keyboard)
 * to reveal the transformation. Uses clip-path so it works in both
 * directions; position is always measured from the inline-start edge
 * visually left, which reads naturally in both LTR and RTL.
 */
export default function BeforeAfterSlider({
  beforeUrl,
  afterUrl,
  beforeLabel,
  afterLabel,
  alt,
}: {
  beforeUrl: string;
  afterUrl: string;
  beforeLabel: string;
  afterLabel: string;
  alt: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState(50);
  const dragging = useRef(false);

  const update = useCallback((clientX: number) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPos(Math.min(96, Math.max(4, pct)));
  }, []);

  const onPointerDown = (e: React.PointerEvent) => {
    dragging.current = true;
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    update(e.clientX);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (dragging.current) update(e.clientX);
  };
  const stop = () => {
    dragging.current = false;
  };

  return (
    <div
      ref={ref}
      role="slider"
      aria-label={alt}
      aria-valuenow={Math.round(pos)}
      aria-valuemin={0}
      aria-valuemax={100}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") setPos((p) => Math.max(4, p - 4));
        if (e.key === "ArrowRight") setPos((p) => Math.min(96, p + 4));
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={stop}
      onPointerCancel={stop}
      onPointerLeave={stop}
      className="group relative aspect-[16/10] w-full cursor-ew-resize touch-none select-none overflow-hidden rounded-card border border-gold/20 shadow-card outline-none focus-visible:ring-2 focus-visible:ring-gold"
    >
      {/* After (base layer) */}
      <Image src={afterUrl} alt={`${alt} — ${afterLabel}`} fill sizes="(min-width: 1280px) 1200px, 100vw" className="absolute inset-0 h-full w-full object-cover" draggable={false} />
      {/* Before (clipped layer) */}
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        <Image src={beforeUrl} alt={`${alt} — ${beforeLabel}`} fill sizes="(min-width: 1280px) 1200px, 100vw" className="absolute inset-0 h-full w-full object-cover" draggable={false} />
      </div>

      {/* Labels */}
      <span className="absolute start-4 top-4 rounded-full bg-charcoal/75 px-3.5 py-1.5 text-[0.65rem] font-bold uppercase tracking-widest text-ivory backdrop-blur-sm">
        {beforeLabel}
      </span>
      <span className="absolute end-4 top-4 rounded-full bg-gold/90 px-3.5 py-1.5 text-[0.65rem] font-bold uppercase tracking-widest text-charcoal backdrop-blur-sm">
        {afterLabel}
      </span>

      {/* Handle */}
      <div
        aria-hidden
        className="absolute inset-y-0 z-10 w-0.5 bg-gold shadow-[0_0_18px_rgba(201,162,39,0.7)]"
        style={{ left: `${pos}%` }}
      >
        <span className="absolute start-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-gold bg-charcoal text-gold shadow-gold transition-transform duration-300 group-active:scale-95">
          <ChevronsLeftRight className="h-5 w-5" />
        </span>
      </div>
    </div>
  );
}
