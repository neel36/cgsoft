"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  FolderKanban,
  Loader2,
  Pencil,
  Plus,
  Star,
  Trash2,
  X,
} from "lucide-react";
import {
  deletePortfolioAction,
  reorderPortfolioAction,
  togglePortfolioFieldAction,
  upsertPortfolioAction,
} from "@/lib/actions/admin";
import { PORTFOLIO_CATEGORIES } from "@/lib/cms/defaults";
import { MediaPickerInput } from "@/components/admin/MediaPickerInput";
import { SearchFilterBar } from "@/components/admin/SearchFilterBar";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Pagination } from "@/components/ui/Pagination";
import { StatusBadge } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/Toast";
import type { PortfolioProject, Service } from "@/types/database";

interface PortfolioFormState {
  id?: string;
  slug: string;
  service_id: string;
  title_en: string;
  title_hi: string;
  summary_en: string;
  summary_hi: string;
  description_en: string;
  description_hi: string;
  client_name: string;
  category_en: string;
  category_hi: string;
  tech_stack_text: string;
  project_url: string;
  cover_image_url: string;
  gallery_urls_text: string;
  completion_date: string;
  is_featured: boolean;
  is_published: boolean;
  display_order: number;
}

const EMPTY: PortfolioFormState = {
  slug: "",
  service_id: "",
  title_en: "",
  title_hi: "",
  summary_en: "",
  summary_hi: "",
  description_en: "",
  description_hi: "",
  client_name: "",
  category_en: PORTFOLIO_CATEGORIES[0].en,
  category_hi: PORTFOLIO_CATEGORIES[0].hi,
  tech_stack_text: "",
  project_url: "",
  cover_image_url: "",
  gallery_urls_text: "",
  completion_date: "",
  is_featured: false,
  is_published: false,
  display_order: 1,
};

export function PortfolioManager({
  initialProjects,
  openCreateModal = false,
  services,
}: {
  initialProjects: PortfolioProject[];
  openCreateModal?: boolean;
  services: Service[];
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [editing, setEditing] = useState<PortfolioFormState | null>(() =>
    openCreateModal ? { ...EMPTY, display_order: initialProjects.length + 1 } : null
  );
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string } | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialProjects.filter((p) => {
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "published" && p.is_published) ||
        (statusFilter === "draft" && !p.is_published) ||
        (statusFilter === "featured" && p.is_featured);
      const matchesCategory =
        categoryFilter === "all" || p.category_en === categoryFilter;
      const matchesSearch =
        !q ||
        p.title_en.toLowerCase().includes(q) ||
        p.summary_en.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q);
      return matchesStatus && matchesCategory && matchesSearch;
    });
  }, [initialProjects, search, statusFilter, categoryFilter]);

  const PAGE_SIZE = 6;
  const totalPages = Math.max(1, Math.ceil(filteredProjects.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visibleProjects = filteredProjects.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const openEdit = (p: PortfolioProject) => {
    setError(null);
    setEditing({
      id: p.id,
      slug: p.slug,
      service_id: p.service_id || "",
      title_en: p.title_en,
      title_hi: p.title_hi,
      summary_en: p.summary_en,
      summary_hi: p.summary_hi,
      description_en: p.description_en,
      description_hi: p.description_hi,
      client_name: p.client_name || "",
      category_en: p.category_en,
      category_hi: p.category_hi,
      tech_stack_text: (p.tech_stack || []).join(", "),
      project_url: p.project_url || "",
      cover_image_url: p.cover_image_url || "",
      gallery_urls_text: (p.gallery_urls || []).join("\n"),
      completion_date: p.completion_date || "",
      is_featured: p.is_featured,
      is_published: p.is_published,
      display_order: p.display_order,
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError(null);

    const res = await upsertPortfolioAction({
      id: editing.id,
      slug: editing.slug,
      service_id: editing.service_id || null,
      title_en: editing.title_en,
      title_hi: editing.title_hi,
      summary_en: editing.summary_en,
      summary_hi: editing.summary_hi,
      description_en: editing.description_en,
      description_hi: editing.description_hi,
      client_name: editing.client_name || null,
      category_en: editing.category_en,
      category_hi: editing.category_hi,
      tech_stack: editing.tech_stack_text
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      project_url: editing.project_url || null,
      cover_image_url: editing.cover_image_url || null,
      gallery_urls: editing.gallery_urls_text
        .split(/\r?\n/)
        .map((u) => u.trim())
        .filter(Boolean),
      completion_date: editing.completion_date || null,
      is_featured: editing.is_featured,
      is_published: editing.is_published,
      display_order: Number(editing.display_order) || 0,
    });

    setSaving(false);
    if (!res.ok) {
      setError(res.error || "Failed to save project");
      return;
    }

    showToast({ variant: "success", title: "Project saved", description: editing.title_en });
    setEditing(null);
    router.refresh();
  };

  const handleToggle = async (
    project: PortfolioProject,
    field: "is_published" | "is_featured",
    value: boolean
  ) => {
    const res = await togglePortfolioFieldAction(project.id, field, value);
    if (!res.ok) showToast({ variant: "error", title: "Update failed", description: res.error });
    router.refresh();
  };

  const handleReorder = async (id: string, dir: "up" | "down") => {
    const res = await reorderPortfolioAction(id, dir);
    if (!res.ok) showToast({ variant: "error", title: "Reorder failed", description: res.error });
    router.refresh();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    const res = await deletePortfolioAction(deleteTarget.id);
    setSaving(false);
    if (!res.ok) {
      showToast({ variant: "error", title: "Delete failed", description: res.error });
      return;
    }
    showToast({ variant: "success", title: "Project deleted" });
    setDeleteTarget(null);
    router.refresh();
  };

  const inputClass =
    "w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1020] px-3.5 py-2 text-sm";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold">Portfolio Management</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Add genuine completed projects. Only published items appear on the public website.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setError(null);
            setEditing({ ...EMPTY, display_order: initialProjects.length + 1 });
          }}
          className="inline-flex items-center gap-2 rounded-xl brand-gradient px-4 py-2.5 text-sm font-semibold text-white"
        >
          <Plus className="h-4 w-4" />
          <span>Add Project</span>
        </button>
      </div>

      <div className="space-y-3">
        <SearchFilterBar
          searchValue={search}
          onSearchChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          searchPlaceholder="Search portfolio projects..."
          activeFilter={statusFilter}
          onFilterChange={(val) => {
            setStatusFilter(val);
            setPage(1);
          }}
          filters={[
            { label: "All", value: "all", count: initialProjects.length },
            {
              label: "Published",
              value: "published",
              count: initialProjects.filter((p) => p.is_published).length,
            },
            {
              label: "Draft",
              value: "draft",
              count: initialProjects.filter((p) => !p.is_published).length,
            },
            {
              label: "Featured",
              value: "featured",
              count: initialProjects.filter((p) => p.is_featured).length,
            },
          ]}
        />
        <select
          aria-label="Filter by portfolio category"
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1020] px-3 py-1.5 text-xs font-medium"
        >
          <option value="all">All 6 Portfolio Categories</option>
          {PORTFOLIO_CATEGORIES.map((cat) => (
            <option key={cat.en} value={cat.en}>
              {cat.en}
            </option>
          ))}
        </select>
      </div>

      {visibleProjects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111936] p-12 text-center space-y-2">
          <FolderKanban className="mx-auto h-10 w-10 text-slate-400" />
          <p className="font-bold">
            {initialProjects.length === 0 ? "No portfolio projects yet" : "No projects match your filter"}
          </p>
          <p className="text-sm text-slate-500">
            Add genuine completed work when ready to showcase on the website.
          </p>
        </div>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {visibleProjects.map((project, idx) => (
            <div
              key={project.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-5 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#2563EB] dark:text-[#22D3EE]">
                    {project.category_en}
                  </span>
                  <StatusBadge status={project.is_published ? "published" : "draft"} />
                </div>
                <h2 className="font-bold">{project.title_en}</h2>
                <p className="text-xs text-slate-500 line-clamp-2">{project.summary_en}</p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => handleReorder(project.id, "up")}
                    className="rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 disabled:opacity-40"
                    title="Move Up"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === visibleProjects.length - 1}
                    onClick={() => handleReorder(project.id, "down")}
                    className="rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 disabled:opacity-40"
                    title="Move Down"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleToggle(project, "is_featured", !project.is_featured)
                    }
                    className="rounded-lg border border-slate-200 dark:border-slate-700 p-1.5"
                    title="Toggle Featured"
                  >
                    <Star
                      className={`h-3.5 w-3.5 ${
                        project.is_featured
                          ? "fill-amber-400 text-amber-400"
                          : "text-slate-400"
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      handleToggle(project, "is_published", !project.is_published)
                    }
                    className="rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-semibold"
                  >
                    {project.is_published ? "Unpublish" : "Publish"}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(project)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-semibold"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setDeleteTarget({ id: project.id, title: project.title_en })
                    }
                    className="inline-flex items-center rounded-lg border border-red-200 dark:border-red-900 p-1.5 text-xs text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
          </div>

          {totalPages > 1 && (
            <Pagination
              page={safePage}
              totalPages={totalPages}
              onPageChange={setPage}
            />
          )}
        </>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <form
            onSubmit={handleSave}
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">
                {editing.id ? "Edit Portfolio Project" : "New Portfolio Project"}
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
                <label className="mb-1 block text-xs font-semibold">Portfolio Category *</label>
                <select
                  value={editing.category_en}
                  onChange={(e) => {
                    const matched = PORTFOLIO_CATEGORIES.find(
                      (c) => c.en === e.target.value
                    );
                    setEditing({
                      ...editing,
                      category_en: e.target.value,
                      category_hi: matched?.hi || editing.category_hi,
                    });
                  }}
                  className={inputClass}
                >
                  {PORTFOLIO_CATEGORIES.map((cat) => (
                    <option key={cat.en} value={cat.en}>
                      {cat.en}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Related Service</label>
                <select
                  value={editing.service_id}
                  onChange={(e) => setEditing({ ...editing, service_id: e.target.value })}
                  className={inputClass}
                >
                  <option value="">None</option>
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title_en}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">Project Name (EN) *</label>
                <input
                  required
                  value={editing.title_en}
                  onChange={(e) => setEditing({ ...editing, title_en: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Project Name (HI) *</label>
                <input
                  required
                  value={editing.title_hi}
                  onChange={(e) => setEditing({ ...editing, title_hi: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Short Description (EN) *</label>
                <textarea
                  required
                  rows={2}
                  value={editing.summary_en}
                  onChange={(e) => setEditing({ ...editing, summary_en: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Short Description (HI) *</label>
                <textarea
                  required
                  rows={2}
                  value={editing.summary_hi}
                  onChange={(e) => setEditing({ ...editing, summary_hi: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Full Description (EN) *</label>
                <textarea
                  required
                  rows={4}
                  value={editing.description_en}
                  onChange={(e) => setEditing({ ...editing, description_en: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Full Description (HI) *</label>
                <textarea
                  required
                  rows={4}
                  value={editing.description_hi}
                  onChange={(e) => setEditing({ ...editing, description_hi: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-4">
              <div>
                <label className="mb-1 block text-xs font-semibold">Technologies Used</label>
                <input
                  value={editing.tech_stack_text}
                  onChange={(e) => setEditing({ ...editing, tech_stack_text: e.target.value })}
                  placeholder="Next.js, Supabase"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Live Project URL</label>
                <input
                  value={editing.project_url}
                  onChange={(e) => setEditing({ ...editing, project_url: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Completion Date</label>
                <input
                  type="date"
                  value={editing.completion_date}
                  onChange={(e) => setEditing({ ...editing, completion_date: e.target.value })}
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
            </div>

            <MediaPickerInput
              label="Featured Image"
              value={editing.cover_image_url}
              onChange={(url) => setEditing({ ...editing, cover_image_url: url })}
              folder="portfolio"
            />

            <div>
              <label className="mb-1 block text-xs font-semibold">
                Additional Project Images (one URL per line)
              </label>
              <textarea
                rows={3}
                value={editing.gallery_urls_text}
                onChange={(e) =>
                  setEditing({ ...editing, gallery_urls_text: e.target.value })
                }
                placeholder="https://..."
                className={inputClass}
              />
            </div>

            <div className="flex flex-wrap gap-6">
              <label className="inline-flex items-center gap-2 text-sm font-medium">
                <input
                  type="checkbox"
                  checked={editing.is_featured}
                  onChange={(e) => setEditing({ ...editing, is_featured: e.target.checked })}
                />
                <span>Featured</span>
              </label>
              <label className="inline-flex items-center gap-2 text-sm font-medium">
                <input
                  type="checkbox"
                  checked={editing.is_published}
                  onChange={(e) => setEditing({ ...editing, is_published: e.target.checked })}
                />
                <span>Published</span>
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
                <span>Save Project</span>
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete Project"
        message={`Delete portfolio project "${deleteTarget?.title || ""}"?`}
        confirmLabel="Delete"
        loading={saving}
      />
    </div>
  );
}
