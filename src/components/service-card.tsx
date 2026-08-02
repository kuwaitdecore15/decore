import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

/**
 * Service card — image with soft zoom on hover, gold index numeral, serif
 * title and a "read more" affordance. Server/client agnostic (no hooks).
 */
export default function ServiceCard({
  href,
  imageUrl,
  title,
  description,
  index,
  readMore,
}: {
  href: string;
  imageUrl: string;
  title: string;
  description: string;
  index?: number;
  readMore: string;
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
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.08]"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-charcoal/45 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        />
        {typeof index === "number" ? (
          <span className="absolute end-4 top-4 font-heading text-3xl text-ivory/90 drop-shadow-md">
            {String(index + 1).padStart(2, "0")}
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <span aria-hidden className="h-px w-10 bg-gold transition-all duration-500 group-hover:w-16" />
        <h3 className="mt-4 font-heading text-xl text-charcoal transition-colors group-hover:text-gold-dark">
          {title}
        </h3>
        <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-stone2">
          {description}
        </p>
        <span className="mt-5 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gold">
          {readMore}
          <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
        </span>
      </div>
    </Link>
  );
}
