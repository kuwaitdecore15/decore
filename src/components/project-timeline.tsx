import Image from "next/image";
import Reveal from "@/components/reveal";

/**
 * Step-by-step project journey — alternating image/text steps connected by a
 * gold spine. Server component; animations via the Reveal client wrapper.
 * RTL-safe: alternation uses grid order, never physical directions.
 */

export interface TimelineStep {
  imageUrl: string;
  caption: string;
}

/** Project media may include video URLs (mp4/webm) alongside images. */
function isVideoUrl(url: string): boolean {
  return /\.(mp4|webm)(\?.*)?$/i.test(url);
}

export default function ProjectTimeline({
  steps,
  stepLabel,
}: {
  steps: TimelineStep[];
  stepLabel: string;
}) {
  return (
    <div className="relative">
      {/* gold spine */}
      <div
        aria-hidden
        className="absolute inset-y-0 start-5 w-px bg-gradient-to-b from-gold/10 via-gold/50 to-gold/10 md:start-1/2"
      />
      <ol className="space-y-16 md:space-y-24">
        {steps.map((step, i) => {
          const even = i % 2 === 0;
          return (
            <li key={`${step.imageUrl}-${i}`} className="relative">
              {/* node */}
              <span
                aria-hidden
                className="absolute start-5 top-8 z-10 flex h-11 w-11 -translate-x-1/2 items-center justify-center rounded-full border border-gold bg-charcoal font-heading text-sm text-gold shadow-gold md:start-1/2 rtl:translate-x-1/2"
              >
                {i + 1}
              </span>
              <div className="ms-14 md:ms-0 md:grid md:grid-cols-2 md:items-center md:gap-16">
                <Reveal className={even ? "" : "md:order-2"}>
                  <div className="overflow-hidden rounded-card border border-charcoal/5 shadow-card">
                    {isVideoUrl(step.imageUrl) ? (
                      <video
                        src={step.imageUrl}
                        controls
                        playsInline
                        preload="metadata"
                        className="aspect-[4/3] w-full object-cover"
                      />
                    ) : (
                      <Image
                        src={step.imageUrl}
                        alt={step.caption}
                        width={1200}
                        height={900}
                        sizes="(min-width: 768px) 50vw, 100vw"
                        className="aspect-[4/3] w-full object-cover"
                      />
                    )}
                  </div>
                </Reveal>
                <Reveal
                  delay={0.15}
                  className={`mt-6 md:mt-0 ${even ? "" : "md:order-1 md:text-end"}`}
                >
                  <p className="text-xs font-semibold uppercase tracking-eyebrow text-gold">
                    {stepLabel} {i + 1}
                  </p>
                  <p className="mt-3 font-heading text-2xl leading-snug text-charcoal">
                    {step.caption}
                  </p>
                  <span
                    aria-hidden
                    className={`mt-5 block h-px w-16 bg-gold/60 ${even ? "" : "md:ms-auto"}`}
                  />
                </Reveal>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
