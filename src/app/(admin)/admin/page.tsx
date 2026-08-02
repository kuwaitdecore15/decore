import type { Metadata } from "next";
import Link from "next/link";
import {
  Briefcase,
  Eye,
  Images,
  Inbox,
  Layers,
  type LucideIcon,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getVisitorCount } from "@/lib/visits";
import { Badge, Card, EmptyState } from "@/components/admin/ui";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};

async function safeCount(fn: () => Promise<number>): Promise<number> {
  try {
    return await fn();
  } catch {
    return 0;
  }
}

type LatestInquiry = {
  id: string;
  type: "CONTACT" | "QUOTE";
  name: string;
  phone: string;
  status: "NEW" | "CONTACTED" | "CLOSED";
  createdAt: Date;
  service: { titleEn: string } | null;
};

async function safeLatest(): Promise<LatestInquiry[]> {
  try {
    return await prisma.inquiry.findMany({
      select: {
        id: true,
        type: true,
        name: true,
        phone: true,
        status: true,
        createdAt: true,
        service: { select: { titleEn: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 8,
    });
  } catch {
    return [];
  }
}

const statusTone = { NEW: "amber", CONTACTED: "blue", CLOSED: "green" } as const;

export default async function AdminDashboardPage() {
  const [projects, services, galleryItems, inquiries, newInquiries, visitors, latest] =
    await Promise.all([
      safeCount(() => prisma.project.count()),
      safeCount(() => prisma.service.count()),
      safeCount(() => prisma.galleryItem.count()),
      safeCount(() => prisma.inquiry.count()),
      safeCount(() => prisma.inquiry.count({ where: { status: "NEW" } })),
      getVisitorCount(),
      safeLatest(),
    ]);

  const stats: { label: string; value: number; icon: LucideIcon; href: string; note?: string }[] = [
    { label: "Projects", value: projects, icon: Briefcase, href: "/admin/projects" },
    { label: "Services", value: services, icon: Layers, href: "/admin/services" },
    { label: "Gallery Items", value: galleryItems, icon: Images, href: "/admin/gallery" },
    {
      label: "Inquiries",
      value: inquiries,
      icon: Inbox,
      href: "/admin/inquiries",
      note: newInquiries > 0 ? `${newInquiries} new` : undefined,
    },
    { label: "Website Visitors", value: visitors, icon: Eye, href: "/admin" },
  ];

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-8">
        <h1 className="font-heading text-2xl text-charcoal lg:text-3xl">Dashboard</h1>
        <p className="mt-1.5 text-sm text-stone2">
          A quick look at your content and incoming inquiries.
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <Link key={s.label} href={s.href} className="group">
              <Card className="relative h-full p-5 transition group-hover:-translate-y-0.5 group-hover:border-gold/40 group-hover:shadow-card-hover">
                {s.note ? (
                  <span className="absolute right-4 top-4 rounded-full bg-red-500 px-2 py-0.5 text-[10px] font-bold text-white">
                    {s.note}
                  </span>
                ) : null}
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-gold-faint">
                  <Icon className="h-5 w-5 text-gold-dark" />
                </span>
                <p className="mt-4 font-heading text-3xl text-charcoal">
                  {s.value.toLocaleString()}
                </p>
                <p className="mt-1 text-xs font-bold uppercase tracking-wider text-stone2">
                  {s.label}
                </p>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* Latest inquiries */}
      <Card className="mt-8 overflow-hidden">
        <div className="flex items-center justify-between border-b border-charcoal/8 px-6 py-4">
          <h2 className="font-heading text-lg text-charcoal">Latest Inquiries</h2>
          <Link
            href="/admin/inquiries"
            className="text-sm font-semibold text-gold-dark transition hover:text-gold"
          >
            View all →
          </Link>
        </div>
        {latest.length === 0 ? (
          <EmptyState
            icon="inbox"
            title="No inquiries yet"
            description="When visitors send a contact or quote request from the website, it will appear here."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-charcoal/8 text-[11px] uppercase tracking-wider text-stone2">
                  <th className="px-6 py-3 font-bold">Type</th>
                  <th className="px-6 py-3 font-bold">Name</th>
                  <th className="px-6 py-3 font-bold">Phone</th>
                  <th className="px-6 py-3 font-bold">Service</th>
                  <th className="px-6 py-3 font-bold">Date</th>
                  <th className="px-6 py-3 font-bold">Status</th>
                </tr>
              </thead>
              <tbody>
                {latest.map((q) => (
                  <tr key={q.id} className="border-b border-charcoal/5 transition last:border-0 hover:bg-ivory">
                    <td className="px-6 py-3.5">
                      <Badge tone={q.type === "QUOTE" ? "gold" : "gray"}>{q.type}</Badge>
                    </td>
                    <td className="px-6 py-3.5 font-semibold text-charcoal">{q.name}</td>
                    <td className="px-6 py-3.5 text-stone2" dir="ltr">{q.phone}</td>
                    <td className="px-6 py-3.5 text-stone2">{q.service?.titleEn ?? "—"}</td>
                    <td className="px-6 py-3.5 text-stone2">
                      {new Date(q.createdAt).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="px-6 py-3.5">
                      <Badge tone={statusTone[q.status]}>{q.status}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
