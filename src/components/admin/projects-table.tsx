"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Briefcase, Pencil, Star } from "lucide-react";
import type { AdminRole } from "@/lib/auth";
import type { AdminProjectRow } from "@/app/(admin)/admin/projects/page";
import {
  Badge,
  Banner,
  Card,
  DeleteButton,
  EmptyState,
  btnGhost,
} from "@/components/admin/ui";

const categoryTone = {
  RESIDENTIAL: "blue",
  COMMERCIAL: "gold",
  VILLAS: "green",
  OFFICES: "gray",
} as const;

function isVideo(url: string) {
  return /\.(mp4|webm)(\?.*)?$/i.test(url);
}

/** Projects list — thumbnail, category, featured star, edit/delete. */
export default function ProjectsTable({
  projects: initial,
  role,
}: {
  projects: AdminProjectRow[];
  role: AdminRole;
}) {
  const router = useRouter();
  const [projects, setProjects] = useState(initial);
  const [error, setError] = useState<string | null>(null);

  async function toggleFeatured(p: AdminProjectRow) {
    setError(null);
    try {
      const res = await fetch(`/api/admin/projects/${p.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isFeatured: !p.isFeatured }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) {
        setError(data?.error ?? "Could not update the project.");
        return;
      }
      setProjects((list) =>
        list.map((x) => (x.id === p.id ? { ...x, isFeatured: !p.isFeatured } : x))
      );
    } catch {
      setError("Network error — the change was not saved.");
    }
  }

  async function remove(p: AdminProjectRow) {
    const res = await fetch(`/api/admin/projects/${p.id}`, { method: "DELETE" });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.ok) {
      setError(data?.error ?? "Could not delete the project.");
      return;
    }
    setProjects((list) => list.filter((x) => x.id !== p.id));
    router.refresh();
  }

  if (projects.length === 0 && !error) {
    return (
      <Card>
        <EmptyState
          icon="briefcase"
          title="No projects yet"
          description="Showcase your first completed project — a villa majlis, a boutique ceiling — with photos and before/after shots."
          action={
            <Link href="/admin/projects/new" className={btnGhost}>
              Create a project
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
                <th className="px-6 py-3 font-bold">Category</th>
                <th className="px-6 py-3 font-bold">Featured</th>
                <th className="px-6 py-3 text-right font-bold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((p) => {
                const thumb = p.images[0]?.imageUrl;
                return (
                  <tr key={p.id} className="border-b border-charcoal/5 transition last:border-0 hover:bg-ivory">
                    <td className="px-6 py-3">
                      {thumb ? (
                        isVideo(thumb) ? (
                          <video src={thumb} muted className="h-12 w-16 rounded-lg border border-charcoal/10 object-cover" />
                        ) : (
                          <Image
                            src={thumb}
                            alt=""
                            width={64}
                            height={48}
                            unoptimized
                            className="h-12 w-16 rounded-lg border border-charcoal/10 object-cover"
                          />
                        )
                      ) : (
                        <span className="flex h-12 w-16 items-center justify-center rounded-lg bg-charcoal/5 text-stone2">
                          <Briefcase className="h-4 w-4" />
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-3">
                      <p className="font-semibold text-charcoal">{p.titleEn}</p>
                      <code className="text-xs text-stone2">{p.slug}</code>
                    </td>
                    <td className="px-6 py-3">
                      <Badge tone={categoryTone[p.category]}>{p.category}</Badge>
                    </td>
                    <td className="px-6 py-3">
                      <button
                        type="button"
                        onClick={() => toggleFeatured(p)}
                        aria-label={p.isFeatured ? "Remove from featured" : "Mark as featured"}
                        className={`rounded-lg p-2 transition ${
                          p.isFeatured
                            ? "bg-gold-faint text-gold-dark"
                            : "text-charcoal/25 hover:bg-gold-faint hover:text-gold-dark"
                        }`}
                      >
                        <Star className={`h-5 w-5 ${p.isFeatured ? "fill-gold text-gold" : ""}`} />
                      </button>
                    </td>
                    <td className="px-6 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/admin/projects/${p.id}`}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-charcoal/15 bg-white px-3 py-2 text-sm font-semibold text-charcoal transition hover:border-gold hover:text-gold-dark"
                        >
                          <Pencil className="h-4 w-4" /> Edit
                        </Link>
                        {role === "SUPER" ? (
                          <DeleteButton onDelete={() => remove(p)} />
                        ) : null}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
