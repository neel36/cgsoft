"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  Loader2,
  MessageSquareQuote,
  Pencil,
  Plus,
  Star,
  Trash2,
  X,
} from "lucide-react";
import {
  deleteTestimonialAction,
  reorderTestimonialAction,
  toggleTestimonialPublishedAction,
  upsertTestimonialAction,
} from "@/lib/actions/admin";
import { MediaPickerInput } from "@/components/admin/MediaPickerInput";
import { SearchFilterBar } from "@/components/admin/SearchFilterBar";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { StatusBadge } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/Toast";
import type { Service, Testimonial } from "@/types/database";

interface TestimonialFormState {
  id?: string;
  client_name: string;
  client_role_en: string;
  client_role_hi: string;
  company_name: string;
  quote_en: string;
  quote_hi: string;
  rating: number;
  avatar_url: string;
  service_id: string;
  is_published: boolean;
  display_order: number;
}

const EMPTY: TestimonialFormState = {
  client_name: "",
  client_role_en: "",
  client_role_hi: "",
  company_name: "",
  quote_en: "",
  quote_hi: "",
  rating: 5,
  avatar_url: "",
  service_id: "",
  is_published: false,
  display_order: 1,
};

export function TestimonialsManager({
  initialTestimonials,
  services,
}: {
  initialTestimonials: Testimonial[];
  services: Service[];
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [editing, setEditing] = useState<TestimonialFormState | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filteredTestimonials = useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialTestimonials.filter((item) => {
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "published" && item.is_published) ||
        (statusFilter === "draft" && !item.is_published);
      const matchesSearch =
        !q ||
        item.client_name.toLowerCase().includes(q) ||
        (item.company_name || "").toLowerCase().includes(q) ||
        item.quote_en.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [initialTestimonials, search, statusFilter]);

  const openEdit = (t: Testimonial) => {
    setError(null);
    setEditing({
      id: t.id,
      client_name: t.client_name,
      client_role_en: t.client_role_en || "",
      client_role_hi: t.client_role_hi || "",
      company_name: t.company_name || "",
      quote_en: t.quote_en,
      quote_hi: t.quote_hi || "",
      rating: t.rating,
      avatar_url: t.avatar_url || "",
      service_id: t.service_id || "",
      is_published: t.is_published,
      display_order: t.display_order,
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError(null);

    const res = await upsertTestimonialAction({
      id: editing.id,
      client_name: editing.client_name,
      client_role_en: editing.client_role_en || null,
      client_role_hi: editing.client_role_hi || null,
      company_name: editing.company_name || null,
      quote_en: editing.quote_en,
      quote_hi: editing.quote_hi || null,
      rating: Number(editing.rating) || 5,
      avatar_url: editing.avatar_url || null,
      service_id: editing.service_id || null,
      is_published: editing.is_published,
      display_order: Number(editing.display_order) || 0,
    });

    setSaving(false);
    if (!res.ok) {
      setError(res.error || "Failed to save testimonial");
      return;
    }

    showToast({ variant: "success", title: "Testimonial saved" });
    setEditing(null);
    router.refresh();
  };

  const handleToggle = async (t: Testimonial) => {
    const res = await toggleTestimonialPublishedAction(t.id, !t.is_published);
    if (!res.ok) showToast({ variant: "error", title: "Update failed", description: res.error });
    router.refresh();
  };

  const handleReorder = async (id: string, dir: "up" | "down") => {
    const res = await reorderTestimonialAction(id, dir);
    if (!res.ok) showToast({ variant: "error", title: "Reorder failed", description: res.error });
    router.refresh();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    const res = await deleteTestimonialAction(deleteTarget.id);
    setSaving(false);
    if (!res.ok) {
      showToast({ variant: "error", title: "Delete failed", description: res.error });
      return;
    }
    showToast({ variant: "success", title: "Testimonial deleted" });
    setDeleteTarget(null);
    router.refresh();
  };

  const inputClass =
    "w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1020] px-3.5 py-2 text-sm";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold">Testimonials Management</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Only add genuine client feedback. The testimonials section stays hidden on the website until at least one testimonial is published.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setError(null);
            setEditing({ ...EMPTY, display_order: initialTestimonials.length + 1 });
          }}
          className="inline-flex items-center gap-2 rounded-xl brand-gradient px-4 py-2.5 text-sm font-semibold text-white"
        >
          <Plus className="h-4 w-4" />
          <span>Add Testimonial</span>
        </button>
      </div>

      <SearchFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search testimonials by client, company, or quote..."
        activeFilter={statusFilter}
        onFilterChange={setStatusFilter}
        filters={[
          { label: "All", value: "all", count: initialTestimonials.length },
          {
            label: "Published",
            value: "published",
            count: initialTestimonials.filter((t) => t.is_published).length,
          },
          {
            label: "Draft",
            value: "draft",
            count: initialTestimonials.filter((t) => !t.is_published).length,
          },
        ]}
      />

      {filteredTestimonials.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111936] p-12 text-center space-y-2">
          <MessageSquareQuote className="mx-auto h-10 w-10 text-slate-400" />
          <p className="font-bold">
            {initialTestimonials.length === 0
              ? "No testimonials added yet"
              : "No testimonials match your filter"}
          </p>
          <p className="text-sm text-slate-500">
            The public website hides the testimonials section until genuine feedback is published.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredTestimonials.map((item, idx) => (
            <div
              key={item.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex gap-1 text-amber-400">
                  {Array.from({ length: item.rating }).map((_, rIdx) => (
                    <Star key={rIdx} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <StatusBadge status={item.is_published ? "published" : "draft"} />
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-200">“{item.quote_en}”</p>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="text-xs">
                  <p className="font-bold">{item.client_name}</p>
                  <p className="text-slate-500">{item.company_name || item.client_role_en}</p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => handleReorder(item.id, "up")}
                    className="rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 disabled:opacity-40"
                    title="Move Up"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === filteredTestimonials.length - 1}
                    onClick={() => handleReorder(item.id, "down")}
                    className="rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 disabled:opacity-40"
                    title="Move Down"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggle(item)}
                    className="rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-semibold"
                  >
                    {item.is_published ? "Unpublish" : "Publish"}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-semibold"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget({ id: item.id, name: item.client_name })}
                    className="inline-flex items-center rounded-lg border border-red-200 dark:border-red-900 p-1.5 text-xs text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <form
            onSubmit={handleSave}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">
                {editing.id ? "Edit Testimonial" : "New Testimonial"}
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

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">Client Name *</label>
                <input
                  required
                  value={editing.client_name}
                  onChange={(e) => setEditing({ ...editing, client_name: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Company Name</label>
                <input
                  value={editing.company_name}
                  onChange={(e) => setEditing({ ...editing, company_name: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Designation (EN)</label>
                <input
                  value={editing.client_role_en}
                  onChange={(e) => setEditing({ ...editing, client_role_en: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Designation (HI)</label>
                <input
                  value={editing.client_role_hi}
                  onChange={(e) => setEditing({ ...editing, client_role_hi: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold">Rating (1-5)</label>
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={editing.rating}
                  onChange={(e) => setEditing({ ...editing, rating: Number(e.target.value) })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Display Order</label>
                <input
                  type="number"
                  value={editing.display_order}
                  onChange={(e) =>
                    setEditing({ ...editing, display_order: Number(e.target.value) })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Service</label>
                <select
                  value={editing.service_id}
                  onChange={(e) => setEditing({ ...editing, service_id: e.target.value })}
                  className={inputClass}
                >
                  <option value="">General</option>
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title_en}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">Review (EN) *</label>
              <textarea
                required
                rows={3}
                value={editing.quote_en}
                onChange={(e) => setEditing({ ...editing, quote_en: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Review (HI)</label>
              <textarea
                rows={3}
                value={editing.quote_hi}
                onChange={(e) => setEditing({ ...editing, quote_hi: e.target.value })}
                className={inputClass}
              />
            </div>

            <MediaPickerInput
              label="Profile Image (Optional)"
              value={editing.avatar_url}
              onChange={(url) => setEditing({ ...editing, avatar_url: url })}
              folder="testimonials"
            />

            <label className="inline-flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={editing.is_published}
                onChange={(e) => setEditing({ ...editing, is_published: e.target.checked })}
              />
              <span>Publish Testimonial</span>
            </label>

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
                <span>Save Testimonial</span>
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete Testimonial"
        message={`Delete testimonial from "${deleteTarget?.name || ""}"?`}
        confirmLabel="Delete"
        loading={saving}
      />
    </div>
  );
}
