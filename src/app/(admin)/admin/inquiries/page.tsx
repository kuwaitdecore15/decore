import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getAdminFromCookie } from "@/lib/auth";
import { PageHeader } from "@/components/admin/ui";
import InquiriesTable, {
  type InquiryRow,
} from "@/components/admin/inquiries-table";

export const metadata: Metadata = {
  title: "Inquiries",
  robots: { index: false, follow: false },
};

export default async function AdminInquiriesPage({
  searchParams,
}: {
  searchParams: { type?: string; status?: string };
}) {
  const admin = await getAdminFromCookie();

  const type =
    searchParams.type === "CONTACT" || searchParams.type === "QUOTE"
      ? searchParams.type
      : undefined;
  const status =
    searchParams.status === "NEW" ||
    searchParams.status === "CONTACTED" ||
    searchParams.status === "CLOSED"
      ? searchParams.status
      : undefined;

  let inquiries: InquiryRow[] = [];
  try {
    inquiries = await prisma.inquiry.findMany({
      where: {
        ...(type ? { type } : {}),
        ...(status ? { status } : {}),
      },
      include: { service: { select: { id: true, titleEn: true } } },
      orderBy: { createdAt: "desc" },
      take: 500,
    });
  } catch {
    // DB unavailable — empty state renders.
  }

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="Inquiries"
        description="Every contact and quote request submitted through the website."
      />
      <InquiriesTable
        inquiries={inquiries}
        role={admin?.role ?? "STAFF"}
        filterType={type ?? ""}
        filterStatus={status ?? ""}
      />
    </div>
  );
}
