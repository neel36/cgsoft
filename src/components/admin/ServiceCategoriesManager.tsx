"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  Loader2,
  Pencil,
  Plus,
  Star,
  Trash2,
  X,
} from "lucide-react";
import {
  deleteServiceCategoryAction,
  reorderServiceCategoryAction,
  toggleServiceCategoryStatusAction,
  upsertServiceCategoryAction,
} from "@/lib/actions/admin";
import { ALLOWED_ICON_NAMES, DynamicIcon } from "@/components/shared/DynamicIcon";
import { SearchFilterBar } from "@/components/admin/SearchFilterBar";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { StatusBadge } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/Toast";
import type { ServiceCategory } from "@/types/database";

interface CategoryFormState {
  id?: string;
  slug: string;
  name_en: string;
  name_hi: string;
  description_en: string;
  description_hi: string;
  icon_name: string;
  is_primary_focus: boolean;
  is_featured: boolean;
  display_order: number;
  status: "draft" | "published" | "archived";
}

const EMPTY: CategoryFormState = {
  slug: "",
  name_en: "",
  name_hi: "",
  description_en: "",
  description_hi: "",
  icon_name: "Sparkles",
  is_primary_focus: false,
  is_featured: false,
  display_order: 1,
  status: "published",
};

export function ServiceCategoriesManager({
  initialCategories,
}: {
  initialCategories: ServiceCategory[];
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [editing, setEditing] = useState<CategoryFormState | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filteredCategories = useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialCategories.filter((cat) => {
      const matchesStatus = statusFilter === "all" || cat.status === statusFilter;
      const matchesSearch =
        !q ||
        cat.name_en.toLowerCase().includes(q) ||
        cat.name_hi.toLowerCase().includes(q) ||
        cat.slug.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [initialCategories, search, statusFilter]);

  const openEdit = (cat: ServiceCategory) => {
    setError(null);
    setEditing({
      id: cat.id,
      slug: cat.slug,
      name_en: cat.name_en,
      name_hi: cat.name_hi,
      description_en: cat.description_en || "",
      description_hi: cat.description_hi || "",
      icon_name: cat.icon_name,
      is_primary_focus: cat.is_primary_focus,
      is_featured: cat.is_featured,
      display_order: cat.display_order,
      status: cat.status,
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError(null);

    const res = await upsertServiceCategoryAction(editing);
    setSaving(false);
    if (!res.ok) {
      setError(res.error || "Failed to save category");
      return;
    }

    showToast({ variant: "success", title: "Category saved" });
    setEditing(null);
    router.refresh();
  };

  const handleReorder = async (id: string, dir: "up" | "down") => {
    const res = await reorderServiceCategoryAction(id, dir);
    if (!res.ok) showToast({ variant: "error", title: "Reorder failed", description: res.error });
    router.refresh();
  };

  const handleToggleStatus = async (cat: ServiceCategory) => {
    const next = cat.status === "published" ? "draft" : "published";
    const res = await toggleServiceCategoryStatusAction(cat.id, "status", next);
    if (!res.ok) showToast({ variant: "error", title: "Update failed", description: res.error });
    router.refresh();
  };

  const handleToggleFeatured = async (cat: ServiceCategory) => {
    const res = await toggleServiceCategoryStatusAction(cat.id, "is_featured", !cat.is_featured);
    if (!res.ok) showToast({ variant: "error", title: "Update failed", description: res.error });
    router.refresh();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    const res = await deleteServiceCategoryAction(deleteTarget.id);
    setSaving(false);
    if (!res.ok) {
      showToast({ variant: "error", title: "Delete failed", description: res.error });
      return;
    }
    showToast({ variant: "success", title: "Category deleted" });
    setDeleteTarget(null);
    router.refresh();
  };

  const inputClass =
    "w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1020] px-3.5 py-2 text-sm";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold">Service Categories</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Create, edit, reorder, publish/unpublish, and feature CGSOFT SOLUTIONS service categories.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setError(null);
            setEditing({ ...EMPTY, display_order: initialCategories.length + 1 });
          }}
          className="inline-flex items-center gap-2 rounded-xl brand-gradient px-4 py-2.5 text-sm font-semibold text-white"
        >
          <Plus className="h-4 w-4" />
          <span>Add Category</span>
        </button>
      </div>

      <SearchFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search categories by name or slug..."
        activeFilter={statusFilter}
        onFilterChange={setStatusFilter}
        filters={[
          { label: "All", value: "all", count: initialCategories.length },
          {
            label: "Published",
            value: "published",
            count: initialCategories.filter((c) => c.status === "published").length,
          },
          {
            label: "Draft",
            value: "draft",
            count: initialCategories.filter((c) => c.status === "draft").length,
          },
        ]}
      />

      <div className="space-y-3">
        {filteredCategories.map((cat, idx) => (
          <div
            key={cat.id}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl brand-gradient text-white">
                <DynamicIcon name={cat.icon_name} className="h-5 w-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-bold">{cat.name_en}</h2>
                  <StatusBadge status={cat.status} />
                  {cat.is_primary_focus && (
                    <span className="rounded-full bg-blue-50 dark:bg-cyan-500/10 px-2 py-0.5 text-[10px] font-semibold text-[#2563EB] dark:text-[#22D3EE]">
                      Primary Focus
                    </span>
                  )}
                  {cat.is_featured && (
                    <span className="rounded-full bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                      Featured
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500">{cat.name_hi} • /{cat.slug}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                disabled={idx === 0}
                onClick={() => handleReorder(cat.id, "up")}
                className="rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 disabled:opacity-40"
                title="Move Up"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                disabled={idx === filteredCategories.length - 1}
                onClick={() => handleReorder(cat.id, "down")}
                className="rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 disabled:opacity-40"
                title="Move Down"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleToggleFeatured(cat)}
                className="rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-semibold inline-flex items-center gap-1"
                title="Toggle Featured"
              >
                <Star className={`h-3.5 w-3.5 ${cat.is_featured ? "fill-amber-400 text-amber-400" : ""}`} />
                <span>Featured</span>
              </button>
              <button
                type="button"
                onClick={() => handleToggleStatus(cat)}
                className="rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-semibold"
              >
                {cat.status === "published" ? "Unpublish" : "Publish"}
              </button>
              <button
                type="button"
                onClick={() => openEdit(cat)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-semibold"
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget({ id: cat.id, name: cat.name_en })}
                className="rounded-lg border border-red-200 dark:border-red-900 p-1.5 text-red-600"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <form
            onSubmit={handleSave}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">
                {editing.id ? "Edit Service Category" : "New Service Category"}
              </h2>
              <button type="button" onClick={() => setEditing(null)}>
                <X className="h-5 w-5" />
              </button>
            </div>

            {error && (
              <div className="rounded-xl border border-red-300 bg-red-50 px-4 py-2.5 text-xs text-red-600">
                {error}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold">Slug *</label>
                <input
                  required
                  value={editing.slug}
                  onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Icon</label>
                <select
                  value={editing.icon_name}
                  onChange={(e) => setEditing({ ...editing, icon_name: e.target.value })}
                  className={inputClass}
                >
                  {ALLOWED_ICON_NAMES.map((icon) => (
                    <option key={icon} value={icon}>
                      {icon}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Status</label>
                <select
                  value={editing.status}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      status: e.target.value as "draft" | "published" | "archived",
                    })
                  }
                  className={inputClass}
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">Name (EN) *</label>
                <input
                  required
                  value={editing.name_en}
                  onChange={(e) => setEditing({ ...editing, name_en: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Name (HI) *</label>
                <input
                  required
                  value={editing.name_hi}
                  onChange={(e) => setEditing({ ...editing, name_hi: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Description (EN)</label>
                <textarea
                  rows={2}
                  value={editing.description_en}
                  onChange={(e) =>
                    setEditing({ ...editing, description_en: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Description (HI)</label>
                <textarea
                  rows={2}
                  value={editing.description_hi}
                  onChange={(e) =>
                    setEditing({ ...editing, description_hi: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-6">
              <label className="inline-flex items-center gap-2 text-sm font-medium">
                <input
                  type="checkbox"
                  checked={editing.is_primary_focus}
                  onChange={(e) =>
                    setEditing({ ...editing, is_primary_focus: e.target.checked })
                  }
                />
                <span>Primary Business Focus</span>
              </label>
              <label className="inline-flex items-center gap-2 text-sm font-medium">
                <input
                  type="checkbox"
                  checked={editing.is_featured}
                  onChange={(e) =>
                    setEditing({ ...editing, is_featured: e.target.checked })
                  }
                />
                <span>Featured</span>
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl brand-gradient px-5 py-2 text-sm font-semibold text-white"
              >
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>Save Category</span>
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete Category"
        message={`Delete service category "${deleteTarget?.name || ""}"?`}
        confirmLabel="Delete"
        loading={saving}
      />
    </div>
  );
}
