"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import {
  deleteFaqAction,
  reorderFaqAction,
  toggleFaqPublishedAction,
  upsertFaqAction,
} from "@/lib/actions/admin";
import { SearchFilterBar } from "@/components/admin/SearchFilterBar";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { StatusBadge } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/Toast";
import type { Faq, Service } from "@/types/database";

interface FaqFormState {
  id?: string;
  service_id: string;
  question_en: string;
  question_hi: string;
  answer_en: string;
  answer_hi: string;
  category: string;
  display_order: number;
  is_published: boolean;
}

const EMPTY: FaqFormState = {
  service_id: "",
  question_en: "",
  question_hi: "",
  answer_en: "",
  answer_hi: "",
  category: "general",
  display_order: 1,
  is_published: true,
};

export function FaqsManager({
  initialFaqs,
  services,
}: {
  initialFaqs: Faq[];
  services: Service[];
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [editing, setEditing] = useState<FaqFormState | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filteredFaqs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialFaqs.filter((faq) => {
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "published" && faq.is_published) ||
        (statusFilter === "draft" && !faq.is_published);
      const matchesSearch =
        !q ||
        faq.question_en.toLowerCase().includes(q) ||
        faq.question_hi.toLowerCase().includes(q) ||
        faq.category.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [initialFaqs, search, statusFilter]);

  const openEdit = (f: Faq) => {
    setError(null);
    setEditing({
      id: f.id,
      service_id: f.service_id || "",
      question_en: f.question_en,
      question_hi: f.question_hi,
      answer_en: f.answer_en,
      answer_hi: f.answer_hi,
      category: f.category,
      display_order: f.display_order,
      is_published: f.is_published,
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError(null);

    const res = await upsertFaqAction({
      ...editing,
      service_id: editing.service_id || null,
      display_order: Number(editing.display_order) || 0,
    });

    setSaving(false);
    if (!res.ok) {
      setError(res.error || "Failed to save FAQ");
      return;
    }

    showToast({ variant: "success", title: "FAQ saved" });
    setEditing(null);
    router.refresh();
  };

  const handleToggle = async (faq: Faq) => {
    const res = await toggleFaqPublishedAction(faq.id, !faq.is_published);
    if (!res.ok) showToast({ variant: "error", title: "Update failed", description: res.error });
    router.refresh();
  };

  const handleReorder = async (id: string, dir: "up" | "down") => {
    const res = await reorderFaqAction(id, dir);
    if (!res.ok) showToast({ variant: "error", title: "Reorder failed", description: res.error });
    router.refresh();
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    setSaving(true);
    const res = await deleteFaqAction(deleteId);
    setSaving(false);
    if (!res.ok) {
      showToast({ variant: "error", title: "Delete failed", description: res.error });
      return;
    }
    showToast({ variant: "success", title: "FAQ deleted" });
    setDeleteId(null);
    router.refresh();
  };

  const inputClass =
    "w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1020] px-3.5 py-2 text-sm";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold">FAQ Management</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Manage English and Hindi FAQs, reorder items, and link to specific services.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setError(null);
            setEditing({ ...EMPTY, display_order: initialFaqs.length + 1 });
          }}
          className="inline-flex items-center gap-2 rounded-xl brand-gradient px-4 py-2.5 text-sm font-semibold text-white"
        >
          <Plus className="h-4 w-4" />
          <span>Add FAQ</span>
        </button>
      </div>

      <SearchFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search FAQs by question or category..."
        activeFilter={statusFilter}
        onFilterChange={setStatusFilter}
        filters={[
          { label: "All", value: "all", count: initialFaqs.length },
          {
            label: "Published",
            value: "published",
            count: initialFaqs.filter((f) => f.is_published).length,
          },
          {
            label: "Draft",
            value: "draft",
            count: initialFaqs.filter((f) => !f.is_published).length,
          },
        ]}
      />

      <div className="space-y-3">
        {filteredFaqs.map((faq, idx) => (
          <div
            key={faq.id}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-semibold text-[#2563EB] dark:text-[#22D3EE] uppercase">
                  {faq.category}
                </span>
                <span className="text-slate-400">#{faq.display_order}</span>
                <StatusBadge status={faq.is_published ? "published" : "draft"} />
              </div>
              <h2 className="font-bold text-sm sm:text-base">{faq.question_en}</h2>
              <p className="text-xs text-slate-500">{faq.question_hi}</p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
              <button
                type="button"
                disabled={idx === 0}
                onClick={() => handleReorder(faq.id, "up")}
                className="rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 disabled:opacity-40"
                title="Move Up"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                disabled={idx === filteredFaqs.length - 1}
                onClick={() => handleReorder(faq.id, "down")}
                className="rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 disabled:opacity-40"
                title="Move Down"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleToggle(faq)}
                className="rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-semibold"
              >
                {faq.is_published ? "Unpublish" : "Publish"}
              </button>
              <button
                type="button"
                onClick={() => openEdit(faq)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-semibold"
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => setDeleteId(faq.id)}
                className="inline-flex items-center rounded-lg border border-red-200 dark:border-red-900 p-1.5 text-xs text-red-600"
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
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">{editing.id ? "Edit FAQ" : "Add FAQ"}</h2>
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
                <label className="mb-1 block text-xs font-semibold">Category</label>
                <input
                  required
                  value={editing.category}
                  onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Linked Service</label>
                <select
                  value={editing.service_id}
                  onChange={(e) => setEditing({ ...editing, service_id: e.target.value })}
                  className={inputClass}
                >
                  <option value="">General FAQ</option>
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title_en}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Order</label>
                <input
                  type="number"
                  value={editing.display_order}
                  onChange={(e) =>
                    setEditing({ ...editing, display_order: Number(e.target.value) })
                  }
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">Question (EN) *</label>
                <input
                  required
                  value={editing.question_en}
                  onChange={(e) => setEditing({ ...editing, question_en: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Question (HI) *</label>
                <input
                  required
                  value={editing.question_hi}
                  onChange={(e) => setEditing({ ...editing, question_hi: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Answer (EN) *</label>
                <textarea
                  required
                  rows={4}
                  value={editing.answer_en}
                  onChange={(e) => setEditing({ ...editing, answer_en: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Answer (HI) *</label>
                <textarea
                  required
                  rows={4}
                  value={editing.answer_hi}
                  onChange={(e) => setEditing({ ...editing, answer_hi: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={editing.is_published}
                onChange={(e) => setEditing({ ...editing, is_published: e.target.checked })}
              />
              <span>Published</span>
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
                <span>Save FAQ</span>
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={confirmDelete}
        title="Delete FAQ"
        message="Are you sure you want to delete this FAQ?"
        confirmLabel="Delete"
        loading={saving}
      />
    </div>
  );
}
