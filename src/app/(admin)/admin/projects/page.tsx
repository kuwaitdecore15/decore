import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getAdminFromCookie } from "@/lib/auth";
import { btnGold, PageHeader } from "@/components/admin/ui";
import ProjectsTable from "@/components/admin/projects-table";

export const metadata: Metadata = {
  title: "Projects",
  robots: { index: false, follow: false },
};

export type AdminProjectRow = {
  id: string;
  slug: string;
  titleEn: string;
  category: "RESIDENTIAL" | "COMMERCIAL" | "VILLAS" | "OFFICES";
  isFeatured: boolean;
  images: { id: string; imageUrl: string }[];
};

export default async function AdminProjectsPage() {
  const admin = await getAdminFromCookie();
  let projects: AdminProjectRow[] = [];
  try {
    projects = await prisma.project.findMany({
      select: {
        id: true,
        slug: true,
        titleEn: true,
        category: true,
        isFeatured: true,
        images: {
          select: { id: true, imageUrl: true },
          orderBy: { sortOrder: "asc" },
          take: 1,
        },
      },
      orderBy: { updatedAt: "desc" },
    });
  } catch {
    // DB unavailable — empty state renders.
  }

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="Projects"
        description="Portfolio projects shown on the public website."
        action={
          <Link href="/admin/projects/new" className={btnGold}>
            <Plus className="h-4 w-4" /> New Project
          </Link>
        }
      />
      <ProjectsTable projects={projects} role={admin?.role ?? "STAFF"} />
    </div>
  );
}
