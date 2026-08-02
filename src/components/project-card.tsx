import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

/**
 * Project card — cover image with hover zoom, floating gold category tag,
 * serif title and view affordance. Server/client agnostic (no hooks).
 */
export default function ProjectCard({
  href,
  imageUrl,
  title,
  description,
  categoryLabel,
  viewLabel,
}: {
  href: string;
  imageUrl: string;
  title: string;
  description?: string;
  categoryLabel: string;
  viewLabel: string;
}) {
  return (
    <Link
      href={href}
      className="group relative flex flex-col overflow-hidden rounded-card border border-charcoal/5 bg-white shadow-card transition-all duration-500 hover:-translate-y-1.5 hover:border-gold/40 hover:shadow-card-hover"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-charcoal/5">
        <Image
          src={imageUrl}
          alt={title}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-charcoal/60 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        />
        <span className="absolute start-4 top-4 rounded-full bg-charcoal/80 px-3.5 py-1.5 text-[0.65rem] font-bold uppercase tracking-widest text-gold backdrop-blur-sm">
          {categoryLabel}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-heading text-xl text-charcoal transition-colors group-hover:text-gold-dark">
          {title}
        </h3>
        {description ? (
          <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-stone2">
            {description}
          </p>
        ) : null}
        <span className="mt-4 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gold opacity-0 transition-all duration-300 group-hover:opacity-100">
          {viewLabel}
          <ArrowRight className="h-4 w-4 rtl:rotate-180" />
        </span>
      </div>
    </Link>
  );
}
