import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/admin/ui";
import ServiceForm from "@/components/admin/service-form";

export const metadata: Metadata = {
  title: "Edit Service",
  robots: { index: false, follow: false },
};

export default async function EditServicePage({
  params,
}: {
  params: { id: string };
}) {
  let service = null;
  try {
    service = await prisma.service.findUnique({ where: { id: params.id } });
  } catch {
    // DB unavailable — treat as not found.
  }
  if (!service) notFound();

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title={`Edit: ${service.titleEn}`}
        description="Update the bilingual content, image and visibility of this service."
      />
      <ServiceForm service={service} />
    </div>
  );
}
