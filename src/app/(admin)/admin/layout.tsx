import type { Metadata, Viewport } from "next";
import { getAdminFromCookie } from "@/lib/auth";
import { fontVariables } from "@/lib/fonts";
import AdminShell from "@/components/admin/admin-shell";
import "../../globals.css";

/**
 * Admin ROOT layout (route group "(admin)") — renders its own <html> shell
 * (English LTR) and wraps every /admin page in the sidebar chrome.
 * The route guard itself lives in src/middleware.ts (JWT cookie check);
 * /admin/login renders without chrome via AdminShell's pathname check.
 */

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  ),
  title: "Admin | Decore Kuwait",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#1C1C1E",
  width: "device-width",
  initialScale: 1,
};

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await getAdminFromCookie();
  return (
    <html lang="en" dir="ltr" className={fontVariables}>
      <body>
        <AdminShell admin={admin}>{children}</AdminShell>
      </body>
    </html>
  );
}
