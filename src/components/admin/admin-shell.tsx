"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Briefcase,
  Home,
  Images,
  Inbox,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  ScrollText,
  Search,
  Settings,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import type { AdminTokenPayload } from "@/lib/auth";

/**
 * Admin chrome — dark charcoal sidebar + topbar with gold accents.
 * The /admin/login route renders WITHOUT this shell (no sidebar/topbar).
 * SUPER-only links are hidden from STAFF (defense in depth — APIs re-check).
 */

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  superOnly?: boolean;
}

const NAV: NavItem[] = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/services", label: "Services", icon: Layers },
  { href: "/admin/projects", label: "Projects", icon: Briefcase },
  { href: "/admin/gallery", label: "Gallery", icon: Images },
  { href: "/admin/inquiries", label: "Inquiries", icon: Inbox },
  { href: "/admin/homepage", label: "Homepage", icon: Home },
  { href: "/admin/seo", label: "SEO", icon: Search, superOnly: true },
  { href: "/admin/settings", label: "Settings", icon: Settings, superOnly: true },
  { href: "/admin/users", label: "Users", icon: Users, superOnly: true },
  { href: "/admin/logs", label: "Activity Logs", icon: ScrollText, superOnly: true },
];

function isActive(pathname: string, href: string): boolean {
  if (href === "/admin") return pathname === "/admin";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function AdminShell({
  admin,
  children,
}: {
  admin: AdminTokenPayload | null;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  // Login page renders bare — no admin chrome.
  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  const items = NAV.filter((i) => !i.superOnly || admin?.role === "SUPER");

  async function logout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.push("/admin/login");
      router.refresh();
    }
  }

  const sidebar = (
    <div className="flex h-full flex-col bg-charcoal-deep text-ivory">
      <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
        <Link href="/admin" className="block" onClick={() => setOpen(false)}>
          <span className="text-[10px] font-bold uppercase tracking-eyebrow text-gold">
            Decore Kuwait
          </span>
          <span className="mt-1 block font-heading text-xl leading-none text-ivory">
            Admin Panel
          </span>
        </Link>
        <button
          type="button"
          aria-label="Close menu"
          onClick={() => setOpen(false)}
          className="rounded-lg p-2 text-ivory/70 transition hover:bg-white/10 lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
        {items.map((item) => {
          const active = isActive(pathname, item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={`group flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition ${
                active
                  ? "bg-gold text-charcoal shadow-gold"
                  : "text-ivory/70 hover:bg-white/5 hover:text-gold-light"
              }`}
            >
              <Icon className={`h-4.5 w-4.5 h-5 w-5 shrink-0 ${active ? "" : "text-gold/70 group-hover:text-gold-light"}`} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 px-6 py-4">
        <p className="text-[11px] leading-relaxed text-ivory/40">
          Gypsum decoration CMS — content changes go live immediately.
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-ivory-dark">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">{sidebar}</aside>

      {/* Mobile sidebar overlay */}
      {open ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            aria-hidden
            className="absolute inset-0 bg-charcoal/60 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85vw] shadow-2xl">
            {sidebar}
          </aside>
        </div>
      ) : null}

      <div className="lg:pl-64">
        {/* Topbar */}
        <header className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-charcoal/10 bg-ivory/95 px-4 py-3 backdrop-blur sm:px-6">
          <button
            type="button"
            aria-label="Open menu"
            onClick={() => setOpen(true)}
            className="rounded-lg border border-charcoal/10 bg-white p-2 text-charcoal transition hover:border-gold lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="hidden text-sm text-stone2 sm:block">
            Manage Decore Kuwait content &amp; inquiries
          </div>

          <div className="flex items-center gap-3">
            {admin ? (
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-charcoal font-heading text-sm text-gold">
                  {(admin.name || admin.email || "A").charAt(0).toUpperCase()}
                </span>
                <div className="hidden leading-tight sm:block">
                  <p className="text-sm font-semibold text-charcoal">{admin.name}</p>
                  <span
                    className={`inline-block rounded-full px-2 py-px text-[10px] font-bold uppercase tracking-wider ${
                      admin.role === "SUPER"
                        ? "bg-gold-faint text-gold-dark"
                        : "bg-charcoal/8 text-stone2"
                    }`}
                  >
                    {admin.role}
                  </span>
                </div>
              </div>
            ) : null}
            <button
              type="button"
              onClick={logout}
              disabled={loggingOut}
              className="inline-flex items-center gap-2 rounded-lg border border-charcoal/15 bg-white px-3.5 py-2 text-sm font-semibold text-charcoal transition hover:border-red-300 hover:text-red-600 disabled:opacity-50"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">{loggingOut ? "Signing out…" : "Logout"}</span>
            </button>
          </div>
        </header>

        <main className="px-4 py-6 sm:px-6 lg:px-10 lg:py-10">{children}</main>
      </div>
    </div>
  );
}
