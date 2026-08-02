import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/ui";
import ProjectForm from "@/components/admin/project-form";

export const metadata: Metadata = {
  title: "New Project",
  robots: { index: false, follow: false },
};

export default function NewProjectPage() {
  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title="New Project"
        description="Add a portfolio project with photos, videos and an optional before/after pair."
      />
      <ProjectForm />
    </div>
  );
}
