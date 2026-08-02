"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Pencil, Plus, UserPlus, Users, X } from "lucide-react";
import {
  Badge,
  Banner,
  Card,
  DeleteButton,
  EmptyState,
  Field,
  Spinner,
  btnGhost,
  btnPrimary,
  inputCls,
  selectCls,
} from "@/components/admin/ui";

export type AdminUserRow = {
  id: string;
  name: string;
  email: string;
  role: "SUPER" | "STAFF";
  createdAt: string | Date;
};

/** Admin user management — create, edit (name/role/password reset), delete. */
export default function UsersManager({
  users: initial,
  currentAdminId,
}: {
  users: AdminUserRow[];
  currentAdminId: string;
}) {
  const router = useRouter();
  const [users, setUsers] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({ name: "", email: "", password: "", role: "STAFF" as "SUPER" | "STAFF" });
  const [editTarget, setEditTarget] = useState<AdminUserRow | null>(null);
  const [editForm, setEditForm] = useState({ name: "", role: "STAFF" as "SUPER" | "STAFF", password: "" });
  const [busy, setBusy] = useState(false);

  function flash(msg: string) {
    setNotice(msg);
    setError(null);
    setTimeout(() => setNotice(null), 4000);
  }
  function fail(msg: string) {
    setError(msg);
    setNotice(null);
  }

  async function createUser(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(createForm),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) {
        fail(data?.error ?? "Could not create the admin.");
        return;
      }
      setUsers((list) => [...list, data.user as AdminUserRow]);
      setCreateOpen(false);
      setCreateForm({ name: "", email: "", password: "", role: "STAFF" });
      flash("Admin account created.");
      router.refresh();
    } catch {
      fail("Network error — the admin was not created.");
    } finally {
      setBusy(false);
    }
  }

  function openEdit(user: AdminUserRow) {
    setEditTarget(user);
    setEditForm({ name: user.name, role: user.role, password: "" });
  }

  async function saveEdit(e: FormEvent) {
    e.preventDefault();
    if (!editTarget) return;
    setBusy(true);
    try {
      const payload: Record<string, string> = {
        name: editForm.name,
        role: editForm.role,
      };
      if (editForm.password.trim()) payload.password = editForm.password;
      const res = await fetch(`/api/admin/users/${editTarget.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) {
        fail(data?.error ?? "Could not update the admin.");
        return;
      }
      setUsers((list) => list.map((u) => (u.id === editTarget.id ? (data.user as AdminUserRow) : u)));
      setEditTarget(null);
      flash("Admin account updated.");
      router.refresh();
    } catch {
      fail("Network error — the admin was not updated.");
    } finally {
      setBusy(false);
    }
  }

  async function deleteUser(user: AdminUserRow) {
    const res = await fetch(`/api/admin/users/${user.id}`, { method: "DELETE" });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.ok) {
      fail(data?.error ?? "Could not delete the admin.");
      return;
    }
    setUsers((list) => list.filter((u) => u.id !== user.id));
    flash("Admin account deleted.");
    router.refresh();
  }

  const modalCls =
    "relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-card bg-white p-6 shadow-card";

  return (
    <div className="space-y-4">
      {error ? <Banner kind="error" message={error} /> : null}
      {notice ? <Banner kind="success" message={notice} /> : null}

      <div className="flex justify-end">
        <button type="button" onClick={() => setCreateOpen(true)} className={btnPrimary}>
          <UserPlus className="h-4 w-4" /> New admin
        </button>
      </div>

      <Card className="overflow-hidden">
        {users.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No admin accounts found"
            description="The database may be unreachable, or no admins have been seeded yet."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-charcoal/8 text-[11px] uppercase tracking-wider text-stone2">
                  <th className="px-6 py-3 font-bold">Name</th>
                  <th className="px-6 py-3 font-bold">Email</th>
                  <th className="px-6 py-3 font-bold">Role</th>
                  <th className="px-6 py-3 font-bold">Joined</th>
                  <th className="px-6 py-3 text-right font-bold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b border-charcoal/5 transition last:border-0 hover:bg-ivory">
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-charcoal font-heading text-sm text-gold">
                          {u.name.charAt(0).toUpperCase()}
                        </span>
                        <span className="font-semibold text-charcoal">
                          {u.name}
                          {u.id === currentAdminId ? (
                            <span className="ml-2 text-xs font-normal text-stone2">(you)</span>
                          ) : null}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-3.5 text-stone2">{u.email}</td>
                    <td className="px-6 py-3.5">
                      <Badge tone={u.role === "SUPER" ? "gold" : "gray"}>{u.role}</Badge>
                    </td>
                    <td className="px-6 py-3.5 text-stone2">
                      {new Date(u.createdAt).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="px-6 py-3.5">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(u)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-charcoal/15 bg-white px-3 py-2 text-sm font-semibold text-charcoal transition hover:border-gold hover:text-gold-dark"
                        >
                          <Pencil className="h-4 w-4" /> Edit
                        </button>
                        {u.id !== currentAdminId ? (
                          <DeleteButton onDelete={() => deleteUser(u)} />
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

      {/* Create modal */}
      {createOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div aria-hidden className="absolute inset-0 bg-charcoal/60 backdrop-blur-sm" onClick={() => setCreateOpen(false)} />
          <div className={modalCls}>
            <div className="mb-5 flex items-center justify-between">
              <h3 className="font-heading text-lg text-charcoal">New admin</h3>
              <button type="button" onClick={() => setCreateOpen(false)} aria-label="Close" className="rounded-lg p-2 text-stone2 hover:bg-charcoal/5">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={createUser} className="space-y-4">
              <Field label="Full name">
                <input required minLength={2} value={createForm.name} onChange={(e) => setCreateForm((f) => ({ ...f, name: e.target.value }))} className={inputCls} placeholder="Sara Al-Mutairi" />
              </Field>
              <Field label="Email">
                <input required type="email" value={createForm.email} onChange={(e) => setCreateForm((f) => ({ ...f, email: e.target.value }))} className={inputCls} placeholder="sara@decorekw.com" />
              </Field>
              <Field label="Password" hint="Min 8 characters, one uppercase letter and one digit.">
                <input required type="password" minLength={8} value={createForm.password} onChange={(e) => setCreateForm((f) => ({ ...f, password: e.target.value }))} className={inputCls} />
              </Field>
              <Field label="Role">
                <select value={createForm.role} onChange={(e) => setCreateForm((f) => ({ ...f, role: e.target.value as "SUPER" | "STAFF" }))} className={selectCls}>
                  <option value="STAFF">STAFF — manage content &amp; inquiries</option>
                  <option value="SUPER">SUPER — full access</option>
                </select>
              </Field>
              <button type="submit" disabled={busy} className={btnPrimary}>
                {busy ? <Spinner /> : <Plus className="h-4 w-4" />}
                Create admin
              </button>
            </form>
          </div>
        </div>
      ) : null}

      {/* Edit modal */}
      {editTarget ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div aria-hidden className="absolute inset-0 bg-charcoal/60 backdrop-blur-sm" onClick={() => setEditTarget(null)} />
          <div className={modalCls}>
            <div className="mb-5 flex items-center justify-between">
              <h3 className="font-heading text-lg text-charcoal">Edit: {editTarget.name}</h3>
              <button type="button" onClick={() => setEditTarget(null)} aria-label="Close" className="rounded-lg p-2 text-stone2 hover:bg-charcoal/5">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={saveEdit} className="space-y-4">
              <Field label="Full name">
                <input required minLength={2} value={editForm.name} onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))} className={inputCls} />
              </Field>
              <Field label="Role">
                <select value={editForm.role} onChange={(e) => setEditForm((f) => ({ ...f, role: e.target.value as "SUPER" | "STAFF" }))} className={selectCls}>
                  <option value="STAFF">STAFF — manage content &amp; inquiries</option>
                  <option value="SUPER">SUPER — full access</option>
                </select>
              </Field>
              <Field label="Reset password" hint="Leave empty to keep the current password.">
                <div className="flex items-center gap-2">
                  <KeyRound className="h-4 w-4 shrink-0 text-stone2" />
                  <input type="password" minLength={8} value={editForm.password} onChange={(e) => setEditForm((f) => ({ ...f, password: e.target.value }))} className={inputCls} placeholder="New password (optional)" />
                </div>
              </Field>
              <button type="submit" disabled={busy} className={btnPrimary}>
                {busy ? <Spinner /> : null}
                Save changes
              </button>
            </form>
          </div>
        </div>
      ) : null}

      <p className="text-xs text-stone2">
        Guardrails: you cannot delete your own account, and the last SUPER admin cannot be deleted or demoted.
      </p>
    </div>
  );
}
