import type { Metadata } from "next";
import { Suspense } from "react";
import LoginForm from "@/components/admin/login-form";

export const metadata: Metadata = {
  title: "Admin Login",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-charcoal-deep px-4 py-12">
      {/* Gold ambient accents */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute -top-32 left-1/2 h-72 w-[42rem] -translate-x-1/2 rounded-full bg-gold/10 blur-3xl" />
        <div className="absolute bottom-0 right-0 h-56 w-96 rounded-full bg-gold/5 blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        <div className="rounded-card border border-white/10 bg-charcoal p-8 shadow-card sm:p-10">
          <p className="text-[11px] font-bold uppercase tracking-eyebrow text-gold">
            Decore Kuwait
          </p>
          <h1 className="mt-3 font-heading text-3xl text-ivory">Admin Login</h1>
          <p className="mt-2 text-sm text-ivory/50">
            Sign in to manage content, inquiries and settings.
          </p>
          <Suspense fallback={null}>
            <LoginForm />
          </Suspense>
        </div>
        <p className="mt-6 text-center text-xs text-ivory/30">
          Authorized staff only — all sign-ins are recorded.
        </p>
      </div>
    </main>
  );
}
