"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Layers, Pencil } from "lucide-react";
import type { Service } from "@prisma/client";
import type { AdminRole } from "@/lib/auth";
import {
  Badge,
  Banner,
  Card,
  DeleteButton,
  EmptyState,
  Toggle,
  btnGhost,
} from "@/components/admin/ui";

/** Services list — thumbnails, active toggle, edit/delete actions. */
export default function ServicesTable({
  services: initial,
  role,
}: {
  services: Service[];
  role: AdminRole;
}) {
  const router = useRouter();
  const [services, setServices] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function toggleActive(service: Service, next: boolean) {
    setBusyId(service.id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/services/${service.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: next }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) {
        setError(data?.error ?? "Could not update the service.");
        return;
      }
      setServices((list) =>
        list.map((s) => (s.id === service.id ? { ...s, isActive: next } : s))
      );
    } catch {
      setError("Network error — the change was not saved.");
    } finally {
      setBusyId(null);
    }
  }

  async function remove(service: Service) {
    const res = await fetch(`/api/admin/services/${service.id}`, { method: "DELETE" });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.ok) {
      setError(data?.error ?? "Could not delete the service.");
      return;
    }
    setServices((list) => list.filter((s) => s.id !== service.id));
    router.refresh();
  }

  if (services.length === 0 && !error) {
    return (
      <Card>
        <EmptyState
          icon="layers"
          title="No services yet"
          description="Add your first service — for example “Gypsum Ceilings” or “TV Walls” — and it will appear on the public services page."
          action={
            <Link href="/admin/services/new" className={btnGhost}>
              Create a service
            </Link>
          }
        />
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {error ? <Banner kind="error" message={error} /> : null}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-charcoal/8 text-[11px] uppercase tracking-wider text-stone2">
                <th className="px-6 py-3 font-bold">Image</th>
                <th className="px-6 py-3 font-bold">Title (EN)</th>
                <th className="px-6 py-3 font-bold">Slug</th>
                <th className="px-6 py-3 font-bold">Order</th>
                <th className="px-6 py-3 font-bold">Active</th>
                <th className="px-6 py-3 text-right font-bold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {services.map((s) => (
                <tr key={s.id} className="border-b border-charcoal/5 transition last:border-0 hover:bg-ivory">
                  <td className="px-6 py-3">
                    {s.imageUrl ? (
                      <Image
                        src={s.imageUrl}
                        alt=""
                        width={64}
                        height={48}
                        unoptimized
                        className="h-12 w-16 rounded-lg border border-charcoal/10 object-cover"
                      />
                    ) : (
                      <span className="flex h-12 w-16 items-center justify-center rounded-lg bg-charcoal/5 text-stone2">
                        <Layers className="h-4 w-4" />
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-3 font-semibold text-charcoal">{s.titleEn}</td>
                  <td className="px-6 py-3">
                    <code className="rounded bg-charcoal/5 px-2 py-0.5 text-xs text-stone2">
                      {s.slug}
                    </code>
                  </td>
                  <td className="px-6 py-3 text-stone2">{s.sortOrder}</td>
                  <td className="px-6 py-3">
                    <div className="flex items-center gap-2">
                      <Toggle
                        checked={s.isActive}
                        disabled={busyId === s.id}
                        onChange={(next) => toggleActive(s, next)}
                        label={`Toggle ${s.titleEn}`}
                      />
                      <Badge tone={s.isActive ? "green" : "gray"}>
                        {s.isActive ? "Live" : "Hidden"}
                      </Badge>
                    </div>
                  </td>
                  <td className="px-6 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/admin/services/${s.id}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-charcoal/15 bg-white px-3 py-2 text-sm font-semibold text-charcoal transition hover:border-gold hover:text-gold-dark"
                      >
                        <Pencil className="h-4 w-4" /> Edit
                      </Link>
                      {role === "SUPER" ? (
                        <DeleteButton onDelete={() => remove(s)} />
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
