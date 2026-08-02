import Link from "next/link";

/**
 * Admin-area 404 — minimal, on-brand.
 */
export default function AdminNotFound() {
  return (
    <main className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
      <p className="font-heading text-6xl text-gold">404</p>
      <p className="mt-4 text-stone2">This admin page does not exist.</p>
      <Link
        href="/admin"
        className="mt-8 rounded-full bg-gold px-6 py-3 text-sm font-semibold text-charcoal transition hover:bg-gold-light"
      >
        Back to dashboard
      </Link>
    </main>
  );
}
