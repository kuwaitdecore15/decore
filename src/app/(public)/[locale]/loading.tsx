/**
 * Graceful brand loading state for locale route transitions — charcoal
 * backdrop, gold diamond and an expanding gold line.
 */
export default function LocaleLoading() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center bg-ivory pt-20">
      <span className="block h-3 w-3 rotate-45 border border-gold bg-gold/40" />
      <span className="mt-6 h-px w-28 origin-center animate-gold-line bg-gold" />
      <span className="mt-6 h-2 w-2 animate-pulse rounded-full bg-gold/60" />
    </div>
  );
}
