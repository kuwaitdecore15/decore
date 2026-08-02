import type { Metadata } from "next";
import { notFound } from "next/navigation";

/**
 * Catch-all for unmatched public URLs (e.g. /en/nope, /ar/nope).
 * Throws notFound() so the branded bilingual [locale]/not-found.tsx renders
 * with a real 404 status. This is required because the multi-root-layout
 * route-group structure has no root app/layout.tsx, so a root
 * app/not-found.tsx cannot render — the segment-level catch-all avoids that.
 */

export const metadata: Metadata = {
  title: "Page Not Found",
  robots: { index: false, follow: false },
};

export default function CatchAllPage() {
  notFound();
}
