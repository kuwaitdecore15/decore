import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/admin/ui";
import ProjectForm, {
  type ProjectFormProject,
} from "@/components/admin/project-form";

export const metadata: Metadata = {
  title: "Edit Project",
  robots: { index: false, follow: false },
};

export default async function EditProjectPage({
  params,
}: {
  params: { id: string };
}) {
  let project: ProjectFormProject | null = null;
  try {
    const row = await prisma.project.findUnique({
      where: { id: params.id },
      include: { images: { orderBy: { sortOrder: "asc" } } },
    });
    if (row) {
      project = {
        id: row.id,
        slug: row.slug,
        titleEn: row.titleEn,
        titleAr: row.titleAr,
        descEn: row.descEn,
        descAr: row.descAr,
        category: row.category,
        isFeatured: row.isFeatured,
        images: row.images.map((img) => ({
          imageUrl: img.imageUrl,
          captionEn: img.captionEn ?? "",
          captionAr: img.captionAr ?? "",
          sortOrder: img.sortOrder,
          isBefore: img.isBefore,
          isAfter: img.isAfter,
        })),
      };
    }
  } catch {
    // DB unavailable — notFound below.
  }
  if (!project) notFound();

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title={`Edit: ${project.titleEn}`}
        description="Update bilingual content, category, featured flag and the media list."
      />
      <ProjectForm project={project} />
    </div>
  );
}
