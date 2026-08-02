import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/ui";
import ServiceForm from "@/components/admin/service-form";

export const metadata: Metadata = {
  title: "New Service",
  robots: { index: false, follow: false },
};

export default function NewServicePage() {
  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title="New Service"
        description="Add a service in both English and Arabic — it goes live as soon as it's active."
      />
      <ServiceForm />
    </div>
  );
}
