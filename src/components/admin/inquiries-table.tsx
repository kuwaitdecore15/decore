"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Inbox, Paperclip, X } from "lucide-react";
import type { AdminRole } from "@/lib/auth";
import {
  Badge,
  Banner,
  Card,
  DeleteButton,
  EmptyState,
  selectCls,
} from "@/components/admin/ui";

export type InquiryRow = {
  id: string;
  type: "CONTACT" | "QUOTE";
  name: string;
  phone: string;
  email: string | null;
  areaSize: string | null;
  message: string;
  attachmentUrl: string | null;
  status: "NEW" | "CONTACTED" | "CLOSED";
  createdAt: string | Date;
  service: { id: string; titleEn: string } | null;
};

const statusTone = { NEW: "amber", CONTACTED: "blue", CLOSED: "green" } as const;

function fmtDate(d: string | Date) {
  return new Date(d).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** Inquiries table with type/status filters, detail modal and status updates. */
export default function InquiriesTable({
  inquiries: initial,
  role,
  filterType,
  filterStatus,
}: {
  inquiries: InquiryRow[];
  role: AdminRole;
  filterType: string;
  filterStatus: string;
}) {
  const router = useRouter();
  const [inquiries, setInquiries] = useState(initial);
  const [selected, setSelected] = useState<InquiryRow | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  function applyFilters(type: string, status: string) {
    const params = new URLSearchParams();
    if (type) params.set("type", type);
    if (status) params.set("status", status);
    router.push(`/admin/inquiries${params.size ? `?${params}` : ""}`);
  }

  async function updateStatus(inquiry: InquiryRow, status: InquiryRow["status"]) {
    setBusyId(inquiry.id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/inquiries/${inquiry.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) {
        setError(data?.error ?? "Could not update the status.");
        return;
      }
      setInquiries((list) =>
        list.map((q) => (q.id === inquiry.id ? { ...q, status } : q))
      );
      setSelected((cur) => (cur?.id === inquiry.id ? { ...cur, status } : cur));
      router.refresh();
    } catch {
      setError("Network error — the status was not saved.");
    } finally {
      setBusyId(null);
    }
  }

  async function remove(inquiry: InquiryRow) {
    const res = await fetch(`/api/admin/inquiries/${inquiry.id}`, { method: "DELETE" });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.ok) {
      setError(data?.error ?? "Could not delete the inquiry.");
      return;
    }
    setInquiries((list) => list.filter((q) => q.id !== inquiry.id));
    setSelected((cur) => (cur?.id === inquiry.id ? null : cur));
    router.refresh();
  }

  return (
    <div className="space-y-4">
      {error ? <Banner kind="error" message={error} /> : null}

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <select
          value={filterType}
          onChange={(e) => applyFilters(e.target.value, filterStatus)}
          className={`${selectCls} !w-auto`}
          aria-label="Filter by type"
        >
          <option value="">All types</option>
          <option value="CONTACT">Contact</option>
          <option value="QUOTE">Quote</option>
        </select>
        <select
          value={filterStatus}
          onChange={(e) => applyFilters(filterType, e.target.value)}
          className={`${selectCls} !w-auto`}
          aria-label="Filter by status"
        >
          <option value="">All statuses</option>
          <option value="NEW">New</option>
          <option value="CONTACTED">Contacted</option>
          <option value="CLOSED">Closed</option>
        </select>
        <span className="text-sm text-stone2">
          {inquiries.length} {inquiries.length === 1 ? "inquiry" : "inquiries"}
        </span>
      </div>

      <Card className="overflow-hidden">
        {inquiries.length === 0 ? (
          <EmptyState
            icon={Inbox}
            title="No inquiries match"
            description="Try widening the filters — or wait for the next contact or quote request from the website."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-charcoal/8 text-[11px] uppercase tracking-wider text-stone2">
                  <th className="px-6 py-3 font-bold">Type</th>
                  <th className="px-6 py-3 font-bold">Name</th>
                  <th className="px-6 py-3 font-bold">Phone</th>
                  <th className="px-6 py-3 font-bold">Service</th>
                  <th className="px-6 py-3 font-bold">Date</th>
                  <th className="px-6 py-3 font-bold">Status</th>
                  <th className="px-6 py-3 text-right font-bold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {inquiries.map((q) => (
                  <tr
                    key={q.id}
                    onClick={() => setSelected(q)}
                    className="cursor-pointer border-b border-charcoal/5 transition last:border-0 hover:bg-ivory"
                  >
                    <td className="px-6 py-3.5">
                      <Badge tone={q.type === "QUOTE" ? "gold" : "gray"}>{q.type}</Badge>
                    </td>
                    <td className="px-6 py-3.5 font-semibold text-charcoal">{q.name}</td>
                    <td className="px-6 py-3.5 text-stone2" dir="ltr">{q.phone}</td>
                    <td className="px-6 py-3.5 text-stone2">{q.service?.titleEn ?? "—"}</td>
                    <td className="px-6 py-3.5 text-stone2">{fmtDate(q.createdAt)}</td>
                    <td className="px-6 py-3.5">
                      <Badge tone={statusTone[q.status]}>{q.status}</Badge>
                    </td>
                    <td className="px-6 py-3.5" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-2">
                        <select
                          value={q.status}
                          disabled={busyId === q.id}
                          onChange={(e) => updateStatus(q, e.target.value as InquiryRow["status"])}
                          className={`${selectCls} !w-auto !py-1.5 text-xs`}
                          aria-label={`Status for ${q.name}`}
                        >
                          <option value="NEW">New</option>
                          <option value="CONTACTED">Contacted</option>
                          <option value="CLOSED">Closed</option>
                        </select>
                        {role === "SUPER" ? (
                          <DeleteButton onDelete={() => remove(q)} label="" confirmLabel="Confirm?" />
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Detail modal */}
      {selected ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            aria-hidden
            className="absolute inset-0 bg-charcoal/60 backdrop-blur-sm"
            onClick={() => setSelected(null)}
          />
          <div className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-card bg-white p-6 shadow-card sm:p-8">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <Badge tone={selected.type === "QUOTE" ? "gold" : "gray"}>{selected.type}</Badge>
                  <Badge tone={statusTone[selected.status]}>{selected.status}</Badge>
                </div>
                <h3 className="mt-3 font-heading text-2xl text-charcoal">{selected.name}</h3>
                <p className="mt-1 text-xs text-stone2">
                  {fmtDate(selected.createdAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close"
                className="rounded-lg p-2 text-stone2 transition hover:bg-charcoal/5"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <dl className="grid gap-4 rounded-xl bg-ivory p-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-[11px] font-bold uppercase tracking-wider text-stone2">Phone</dt>
                <dd className="mt-1 font-semibold text-charcoal" dir="ltr">
                  <a href={`tel:${selected.phone.replace(/\s/g, "")}`} className="hover:text-gold-dark">
                    {selected.phone}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-bold uppercase tracking-wider text-stone2">Email</dt>
                <dd className="mt-1 font-semibold text-charcoal">
                  {selected.email ? (
                    <a href={`mailto:${selected.email}`} className="hover:text-gold-dark">
                      {selected.email}
                    </a>
                  ) : (
                    "—"
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-bold uppercase tracking-wider text-stone2">Service</dt>
                <dd className="mt-1 font-semibold text-charcoal">{selected.service?.titleEn ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-bold uppercase tracking-wider text-stone2">Area size</dt>
                <dd className="mt-1 font-semibold text-charcoal">{selected.areaSize ?? "—"}</dd>
              </div>
            </dl>

            <div className="mt-5">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-stone2">Message</h4>
              <p className="mt-2 whitespace-pre-wrap rounded-xl border border-charcoal/10 bg-white p-4 text-sm leading-relaxed text-charcoal">
                {selected.message}
              </p>
            </div>

            {selected.attachmentUrl ? (
              <a
                href={selected.attachmentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-2 rounded-lg border border-gold/40 bg-gold-faint px-4 py-2 text-sm font-semibold text-gold-dark transition hover:bg-gold/20"
              >
                <Paperclip className="h-4 w-4" /> View attachment
              </a>
            ) : null}

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-charcoal/10 pt-5">
              <select
                value={selected.status}
                disabled={busyId === selected.id}
                onChange={(e) => updateStatus(selected, e.target.value as InquiryRow["status"])}
                className={`${selectCls} !w-auto`}
                aria-label="Update status"
              >
                <option value="NEW">Mark as New</option>
                <option value="CONTACTED">Mark as Contacted</option>
                <option value="CLOSED">Mark as Closed</option>
              </select>
              {role === "SUPER" ? (
                <DeleteButton onDelete={() => remove(selected)} />
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
