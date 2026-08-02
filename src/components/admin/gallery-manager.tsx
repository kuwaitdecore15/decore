"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Play, Plus, X } from "lucide-react";
import Image from "next/image";
import type { GalleryCategory, GalleryItem } from "@prisma/client";
import type { AdminRole } from "@/lib/auth";
import UploadField from "@/components/admin/upload-field";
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

export type GalleryCategoryWithItems = GalleryCategory & { items: GalleryItem[] };

type ItemForm = {
  categoryId: string;
  type: "IMAGE" | "VIDEO";
  url: string;
  titleEn: string;
  titleAr: string;
};

const emptyItemForm: ItemForm = {
  categoryId: "",
  type: "IMAGE",
  url: "",
  titleEn: "",
  titleAr: "",
};

/** Modal shell shared by the category and item editors. */
function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        aria-hidden
        className="absolute inset-0 bg-charcoal/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-card bg-white p-6 shadow-card">
        <div className="mb-5 flex items-center justify-between">
          <h3 className="font-heading text-lg text-charcoal">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-2 text-stone2 transition hover:bg-charcoal/5"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export default function GalleryManager({
  categories: initialCategories,
  uncategorized: initialUncategorized,
  role,
}: {
  categories: GalleryCategoryWithItems[];
  uncategorized: GalleryItem[];
  role: AdminRole;
}) {
  const router = useRouter();
  const [categories, setCategories] = useState(initialCategories);
  const [uncategorized, setUncategorized] = useState(initialUncategorized);
  const [filter, setFilter] = useState<string>("all");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Category editor state
  const [catModal, setCatModal] = useState<null | { id?: string }>(null);
  const [catForm, setCatForm] = useState({ nameEn: "", nameAr: "", sortOrder: 0 });
  const [catBusy, setCatBusy] = useState(false);

  // Item editor state
  const [itemModal, setItemModal] = useState<null | { id?: string }>(null);
  const [itemForm, setItemForm] = useState<ItemForm>(emptyItemForm);
  const [itemBusy, setItemBusy] = useState(false);

  function flash(message: string) {
    setNotice(message);
    setError(null);
    setTimeout(() => setNotice(null), 4000);
  }

  function fail(message: string) {
    setError(message);
    setNotice(null);
  }

  // ── Categories ────────────────────────────────────────────────────────────

  function openNewCategory() {
    setCatForm({ nameEn: "", nameAr: "", sortOrder: categories.length });
    setCatModal({});
  }

  function openEditCategory(c: GalleryCategory) {
    setCatForm({ nameEn: c.nameEn, nameAr: c.nameAr, sortOrder: c.sortOrder });
    setCatModal({ id: c.id });
  }

  async function saveCategory(e: FormEvent) {
    e.preventDefault();
    setCatBusy(true);
    try {
      const editing = catModal?.id;
      const res = await fetch(
        editing ? `/api/admin/gallery/categories/${editing}` : "/api/admin/gallery/categories",
        {
          method: editing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(catForm),
        }
      );
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) {
        fail(data?.error ?? "Could not save the category.");
        return;
      }
      setCategories((list) => {
        const row = data.category as GalleryCategory;
        const next = editing
          ? list.map((c) => (c.id === editing ? { ...c, ...row } : c))
          : [...list, { ...row, items: [] }];
        return [...next].sort((a, b) => a.sortOrder - b.sortOrder);
      });
      setCatModal(null);
      flash(editing ? "Category updated." : "Category created.");
      router.refresh();
    } catch {
      fail("Network error — the category was not saved.");
    } finally {
      setCatBusy(false);
    }
  }

  async function deleteCategory(c: GalleryCategory) {
    const res = await fetch(`/api/admin/gallery/categories/${c.id}`, { method: "DELETE" });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.ok) {
      fail(data?.error ?? "Could not delete the category.");
      return;
    }
    const moved = categories.find((x) => x.id === c.id)?.items ?? [];
    setCategories((list) => list.filter((x) => x.id !== c.id));
    setUncategorized((list) => [
      ...moved.map((i) => ({ ...i, categoryId: null })),
      ...list,
    ]);
    if (filter === c.id) setFilter("all");
    flash("Category deleted — its items were kept as uncategorized.");
    router.refresh();
  }

  // ── Items ─────────────────────────────────────────────────────────────────

  function openNewItem() {
    setItemForm({ ...emptyItemForm, categoryId: filter !== "all" && filter !== "none" ? filter : "" });
    setItemModal({});
  }

  function openEditItem(item: GalleryItem) {
    setItemForm({
      categoryId: item.categoryId ?? "",
      type: item.type,
      url: item.url,
      titleEn: item.titleEn ?? "",
      titleAr: item.titleAr ?? "",
    });
    setItemModal({ id: item.id });
  }

  function upsertItemLocal(item: GalleryItem) {
    const without = (list: GalleryItem[]) => list.filter((i) => i.id !== item.id);
    setCategories((cats) =>
      cats.map((c) => ({
        ...c,
        items:
          c.id === item.categoryId
            ? [item, ...without(c.items)]
            : without(c.items),
      }))
    );
    setUncategorized((list) =>
      item.categoryId === null ? [item, ...without(list)] : without(list)
    );
  }

  async function saveItem(e: FormEvent) {
    e.preventDefault();
    setItemBusy(true);
    try {
      const editing = itemModal?.id;
      const res = await fetch(
        editing ? `/api/admin/gallery/items/${editing}` : "/api/admin/gallery/items",
        {
          method: editing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(itemForm),
        }
      );
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) {
        fail(data?.error ?? "Could not save the item.");
        return;
      }
      upsertItemLocal(data.item as GalleryItem);
      setItemModal(null);
      flash(editing ? "Item updated." : "Item added to the gallery.");
      router.refresh();
    } catch {
      fail("Network error — the item was not saved.");
    } finally {
      setItemBusy(false);
    }
  }

  async function deleteItem(item: GalleryItem) {
    const res = await fetch(`/api/admin/gallery/items/${item.id}`, { method: "DELETE" });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.ok) {
      fail(data?.error ?? "Could not delete the item.");
      return;
    }
    setCategories((cats) =>
      cats.map((c) => ({ ...c, items: c.items.filter((i) => i.id !== item.id) }))
    );
    setUncategorized((list) => list.filter((i) => i.id !== item.id));
    flash("Item deleted.");
    router.refresh();
  }

  // ── Derived view ──────────────────────────────────────────────────────────

  const visibleItems: GalleryItem[] =
    filter === "all"
      ? [...categories.flatMap((c) => c.items), ...uncategorized]
      : filter === "none"
        ? uncategorized
        : (categories.find((c) => c.id === filter)?.items ?? []);

  const sorted = [...visibleItems].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const categoryName = (id: string | null) =>
    id ? (categories.find((c) => c.id === id)?.nameEn ?? "—") : "Uncategorized";

  return (
    <div className="space-y-8">
      {error ? <Banner kind="error" message={error} /> : null}
      {notice ? <Banner kind="success" message={notice} /> : null}

      {/* Categories */}
      <Card className="p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-heading text-lg text-charcoal">Categories</h2>
          <button type="button" onClick={openNewCategory} className={btnGhost}>
            <Plus className="h-4 w-4" /> Add category
          </button>
        </div>
        {categories.length === 0 ? (
          <EmptyState
            icon="folder-open"
            title="No categories yet"
            description="Create categories like “False Ceilings” or “TV Walls” to group gallery items as filters on the public page."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[480px] text-left text-sm">
              <thead>
                <tr className="border-b border-charcoal/8 text-[11px] uppercase tracking-wider text-stone2">
                  <th className="px-2 py-2.5 font-bold">Name (EN)</th>
                  <th className="px-2 py-2.5 font-bold">Name (AR)</th>
                  <th className="px-2 py-2.5 font-bold">Order</th>
                  <th className="px-2 py-2.5 font-bold">Items</th>
                  <th className="px-2 py-2.5 text-right font-bold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((c) => (
                  <tr key={c.id} className="border-b border-charcoal/5 transition last:border-0 hover:bg-ivory">
                    <td className="px-2 py-2.5 font-semibold text-charcoal">{c.nameEn}</td>
                    <td className="px-2 py-2.5 text-stone2" dir="rtl">{c.nameAr}</td>
                    <td className="px-2 py-2.5 text-stone2">{c.sortOrder}</td>
                    <td className="px-2 py-2.5">
                      <Badge tone="gold">{c.items.length}</Badge>
                    </td>
                    <td className="px-2 py-2.5">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEditCategory(c)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-charcoal/15 px-3 py-1.5 text-xs font-semibold text-charcoal transition hover:border-gold hover:text-gold-dark"
                        >
                          <Pencil className="h-3.5 w-3.5" /> Edit
                        </button>
                        {role === "SUPER" ? (
                          <DeleteButton onDelete={() => deleteCategory(c)} label="" confirmLabel="Confirm?" />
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

      {/* Items */}
      <Card className="p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-heading text-lg text-charcoal">Items</h2>
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className={`${selectCls} !w-auto`}
              aria-label="Filter by category"
            >
              <option value="all">All categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nameEn}
                </option>
              ))}
              <option value="none">Uncategorized</option>
            </select>
            <button type="button" onClick={openNewItem} className={btnPrimary}>
              <Plus className="h-4 w-4" /> Add item
            </button>
          </div>
        </div>

        {sorted.length === 0 ? (
          <EmptyState
            icon="images"
            title="No gallery items here"
            description="Upload photos or videos of completed ceilings, walls and lighting work — they appear instantly on the public gallery."
          />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {sorted.map((item) => (
              <div
                key={item.id}
                className="group overflow-hidden rounded-xl border border-charcoal/10 bg-white shadow-sm transition hover:shadow-card"
              >
                <div className="relative aspect-[4/3] bg-charcoal/5">
                  {item.type === "VIDEO" ? (
                    <>
                      <video src={item.url} muted playsInline preload="metadata" className="h-full w-full object-cover" />
                      <span className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-charcoal/80 px-2 py-0.5 text-[10px] font-bold text-gold">
                        <Play className="h-3 w-3 fill-gold" /> VIDEO
                      </span>
                    </>
                  ) : (
                    <Image
                      src={item.url}
                      alt={item.titleEn ?? ""}
                      fill
                      unoptimized
                      sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
                <div className="p-3">
                  <p className="truncate text-sm font-semibold text-charcoal">
                    {item.titleEn || "Untitled"}
                  </p>
                  <p className="mt-0.5 text-xs text-stone2">{categoryName(item.categoryId)}</p>
                  <div className="mt-2.5 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditItem(item)}
                      className="inline-flex items-center gap-1 rounded-lg border border-charcoal/15 px-2.5 py-1 text-xs font-semibold text-charcoal transition hover:border-gold hover:text-gold-dark"
                    >
                      <Pencil className="h-3 w-3" /> Edit
                    </button>
                    {role === "SUPER" ? (
                      <DeleteButton onDelete={() => deleteItem(item)} label="" confirmLabel="Confirm?" />
                    ) : null}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Category modal */}
      {catModal ? (
        <Modal title={catModal.id ? "Edit category" : "New category"} onClose={() => setCatModal(null)}>
          <form onSubmit={saveCategory} className="space-y-4">
            <Field label="Name (English)">
              <input
                required
                minLength={2}
                value={catForm.nameEn}
                onChange={(e) => setCatForm((f) => ({ ...f, nameEn: e.target.value }))}
                className={inputCls}
                placeholder="False Ceilings"
              />
            </Field>
            <Field label="Name (Arabic)" dir="rtl">
              <input
                required
                minLength={2}
                value={catForm.nameAr}
                onChange={(e) => setCatForm((f) => ({ ...f, nameAr: e.target.value }))}
                className={inputCls}
                placeholder="أسقف مستعارة"
              />
            </Field>
            <Field label="Sort order">
              <input
                type="number"
                min={0}
                value={catForm.sortOrder}
                onChange={(e) =>
                  setCatForm((f) => ({ ...f, sortOrder: Number.parseInt(e.target.value || "0", 10) }))
                }
                className={inputCls}
              />
            </Field>
            <button type="submit" disabled={catBusy} className={btnPrimary}>
              {catBusy ? <Spinner /> : null}
              {catModal.id ? "Save changes" : "Create category"}
            </button>
          </form>
        </Modal>
      ) : null}

      {/* Item modal */}
      {itemModal ? (
        <Modal title={itemModal.id ? "Edit item" : "New gallery item"} onClose={() => setItemModal(null)}>
          <form onSubmit={saveItem} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Type">
                <select
                  value={itemForm.type}
                  onChange={(e) => setItemForm((f) => ({ ...f, type: e.target.value as "IMAGE" | "VIDEO" }))}
                  className={selectCls}
                >
                  <option value="IMAGE">Image</option>
                  <option value="VIDEO">Video</option>
                </select>
              </Field>
              <Field label="Category">
                <select
                  value={itemForm.categoryId}
                  onChange={(e) => setItemForm((f) => ({ ...f, categoryId: e.target.value }))}
                  className={selectCls}
                >
                  <option value="">Uncategorized</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nameEn}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <Field label={itemForm.type === "VIDEO" ? "Video file or URL" : "Image file or URL"}>
              <UploadField
                kind={itemForm.type === "VIDEO" ? "video" : "image"}
                folder="gallery"
                value={itemForm.url}
                onChange={(url) => setItemForm((f) => ({ ...f, url }))}
              />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Title (English)">
                <input
                  value={itemForm.titleEn}
                  onChange={(e) => setItemForm((f) => ({ ...f, titleEn: e.target.value }))}
                  className={inputCls}
                  placeholder="Salmiya penthouse ceiling"
                />
              </Field>
              <Field label="Title (Arabic)" dir="rtl">
                <input
                  value={itemForm.titleAr}
                  onChange={(e) => setItemForm((f) => ({ ...f, titleAr: e.target.value }))}
                  className={inputCls}
                  placeholder="سقف بنتهاوس السالمية"
                />
              </Field>
            </div>
            <button type="submit" disabled={itemBusy || !itemForm.url.trim()} className={btnPrimary}>
              {itemBusy ? <Spinner /> : null}
              {itemModal.id ? "Save changes" : "Add item"}
            </button>
          </form>
        </Modal>
      ) : null}
    </div>
  );
}
