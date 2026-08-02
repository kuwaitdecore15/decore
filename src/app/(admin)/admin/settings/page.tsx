import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getAdminFromCookie } from "@/lib/auth";
import { seedSettings } from "@/lib/seed-data";
import { SETTING_KEYS } from "@/lib/settings-keys";
import { PageHeader } from "@/components/admin/ui";
import AccessDenied from "@/components/admin/access-denied";
import SettingsForm from "@/components/admin/settings-form";

export const metadata: Metadata = {
  title: "Settings",
  robots: { index: false, follow: false },
};

export default async function AdminSettingsPage() {
  const admin = await getAdminFromCookie();
  if (admin?.role !== "SUPER") return <AccessDenied />;

  let settings: Record<string, string> = { ...seedSettings };
  try {
    const rows = await prisma.websiteSetting.findMany();
    settings = { ...seedSettings, ...Object.fromEntries(rows.map((r) => [r.key, r.value])) };
  } catch {
    // DB unavailable — seed defaults render; saving will surface the error.
  }
  for (const key of SETTING_KEYS) settings[key] = settings[key] ?? "";

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title="Site Settings"
        description="Contact details, social links, working hours and branding used across the public website."
      />
      <SettingsForm settings={settings} />
    </div>
  );
}
