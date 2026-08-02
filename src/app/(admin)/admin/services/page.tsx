import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getAdminFromCookie } from "@/lib/auth";
import { btnGold, PageHeader } from "@/components/admin/ui";
import ServicesTable from "@/components/admin/services-table";

export const metadata: Metadata = {
  title: "Services",
  robots: { index: false, follow: false },
};

export default async function AdminServicesPage() {
  const admin = await getAdminFromCookie();
  let services: Awaited<ReturnType<typeof prisma.service.findMany>> = [];
  try {
    services = await prisma.service.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });
  } catch {
    // DB unavailable — the table renders an empty state.
  }

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="Services"
        description="The decoration services shown on the public website."
        action={
          <Link href="/admin/services/new" className={btnGold}>
            <Plus className="h-4 w-4" /> New Service
          </Link>
        }
      />
      <ServicesTable services={services} role={admin?.role ?? "STAFF"} />
    </div>
  );
}
