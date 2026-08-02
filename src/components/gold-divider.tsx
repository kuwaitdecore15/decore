/**
 * Thin gold divider with a centered diamond ornament — the brand's signature
 * separator. `tone` adapts it to ivory (light) or charcoal (dark) sections.
 */
export default function GoldDivider({
  tone = "light",
  className = "",
}: {
  tone?: "light" | "dark";
  className?: string;
}) {
  const line = tone === "light" ? "bg-gold/60" : "bg-gold/70";
  return (
    <div
      aria-hidden
      className={`flex items-center justify-center gap-3 ${className}`}
    >
      <span className={`h-px w-12 ${line}`} />
      <span className="block h-2 w-2 rotate-45 border border-gold bg-gold/30" />
      <span className={`h-px w-12 ${line}`} />
    </div>
  );
}
