import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ChevronRight, ScrollText } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getAdminFromCookie } from "@/lib/auth";
import { Badge, Card, EmptyState, PageHeader } from "@/components/admin/ui";
import AccessDenied from "@/components/admin/access-denied";

export const metadata: Metadata = {
  title: "Activity Logs",
  robots: { index: false, follow: false },
};

const PAGE_SIZE = 20;

const actionTone: Record<string, "gold" | "green" | "red" | "blue" | "gray"> = {
  create: "green",
  update: "blue",
  delete: "red",
  login: "gold",
  logout: "gray",
  status_change: "gold",
};

export default async function AdminLogsPage({
  searchParams,
}: {
  searchParams: { page?: string };
}) {
  const admin = await getAdminFromCookie();
  if (admin?.role !== "SUPER") return <AccessDenied />;

  const pageParam = Number.parseInt(searchParams.page ?? "1", 10);
  const page = Number.isFinite(pageParam) && pageParam > 0 ? pageParam : 1;

  let logs: {
    id: string;
    action: string;
    entity: string;
    entityId: string | null;
    detail: string | null;
    createdAt: Date;
    admin: { name: string; email: string };
  }[] = [];
  let total = 0;
  try {
    [total, logs] = await Promise.all([
      prisma.adminActivityLog.count(),
      prisma.adminActivityLog.findMany({
        include: { admin: { select: { name: true, email: true } } },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * PAGE_SIZE,
        take: PAGE_SIZE,
      }),
    ]);
  } catch {
    // DB unavailable — empty state renders.
  }
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="Activity Logs"
        description="Every admin action — sign-ins, content changes and deletions — newest first."
      />

      <Card className="overflow-hidden">
        {logs.length === 0 ? (
          <EmptyState
            icon={ScrollText}
            title="No activity recorded yet"
            description="Admin actions will appear here as the team signs in and edits content."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-charcoal/8 text-[11px] uppercase tracking-wider text-stone2">
                  <th className="px-6 py-3 font-bold">Admin</th>
                  <th className="px-6 py-3 font-bold">Action</th>
                  <th className="px-6 py-3 font-bold">Entity</th>
                  <th className="px-6 py-3 font-bold">Detail</th>
                  <th className="px-6 py-3 font-bold">Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id} className="border-b border-charcoal/5 transition last:border-0 hover:bg-ivory">
                    <td className="px-6 py-3">
                      <p className="font-semibold text-charcoal">{log.admin.name}</p>
                      <p className="text-xs text-stone2">{log.admin.email}</p>
                    </td>
                    <td className="px-6 py-3">
                      <Badge tone={actionTone[log.action] ?? "gray"}>{log.action}</Badge>
                    </td>
                    <td className="px-6 py-3">
                      <code className="rounded bg-charcoal/5 px-2 py-0.5 text-xs text-stone2">
                        {log.entity}
                        {log.entityId ? `#${log.entityId.slice(-6)}` : ""}
                      </code>
                    </td>
                    <td className="max-w-[280px] truncate px-6 py-3 text-stone2">
                      {log.detail ?? "—"}
                    </td>
                    <td className="px-6 py-3 text-stone2">
                      {new Date(log.createdAt).toLocaleString("en-GB", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Pagination */}
      {pages > 1 ? (
        <div className="mt-5 flex items-center justify-between">
          <p className="text-sm text-stone2">
            Page {page} of {pages} · {total} entries
          </p>
          <div className="flex gap-2">
            {page > 1 ? (
              <Link
                href={`/admin/logs?page=${page - 1}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-charcoal/15 bg-white px-3.5 py-2 text-sm font-semibold text-charcoal transition hover:border-gold hover:text-gold-dark"
              >
                <ChevronLeft className="h-4 w-4" /> Newer
              </Link>
            ) : null}
            {page < pages ? (
              <Link
                href={`/admin/logs?page=${page + 1}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-charcoal/15 bg-white px-3.5 py-2 text-sm font-semibold text-charcoal transition hover:border-gold hover:text-gold-dark"
              >
                Older <ChevronRight className="h-4 w-4" />
              </Link>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
