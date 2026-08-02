import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getAdminFromCookie } from "@/lib/auth";
import { PageHeader } from "@/components/admin/ui";
import AccessDenied from "@/components/admin/access-denied";
import UsersManager, { type AdminUserRow } from "@/components/admin/users-manager";

export const metadata: Metadata = {
  title: "Admin Users",
  robots: { index: false, follow: false },
};

export default async function AdminUsersPage() {
  const admin = await getAdminFromCookie();
  if (admin?.role !== "SUPER") return <AccessDenied />;

  let users: AdminUserRow[] = [];
  try {
    users = await prisma.admin.findMany({
      select: { id: true, name: true, email: true, role: true, createdAt: true },
      orderBy: { createdAt: "asc" },
    });
  } catch {
    // DB unavailable — empty state renders.
  }

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        title="Admin Users"
        description="Who can sign in to this panel. SUPER admins manage everything; STAFF manage content and inquiries."
      />
      <UsersManager users={users} currentAdminId={admin?.sub ?? ""} />
    </div>
  );
}
