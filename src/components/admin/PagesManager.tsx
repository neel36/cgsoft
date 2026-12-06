"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ExternalLink,
  FileStack,
  Loader2,
  Lock,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import {
  deleteCmsPageAction,
  toggleCmsPageStatusAction,
  upsertCmsPageAction,
} from "@/lib/actions/admin";
import { isProtectedSystemPage } from "@/lib/auth/rbac";
import { MediaPickerInput } from "@/components/admin/MediaPickerInput";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { SearchFilterBar } from "@/components/admin/SearchFilterBar";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { StatusBadge } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/Toast";
import type { CmsPage } from "@/types/database";

const EMPTY_PAGE: CmsPage = {
  id: "",
  slug: "",
  page_key: "",
  title_en: "",
  title_hi: "",
  subtitle_en: "",
  subtitle_hi: "",
  content_en: "## Heading\n\nWrite page content here.",
  content_hi: "## शीर्षक\n\nयहाँ पृष्ठ की सामग्री लिखें।",
  featured_image_url: "",
  seo_title_en: "",
  seo_title_hi: "",
  seo_description_en: "",
  seo_description_hi: "",
  seo_keywords: "",
  status: "draft",
  is_system: false,
  display_order: 20,
  created_at: "",
  updated_at: "",
};

export function PagesManager({ initialPages }: { initialPages: CmsPage[] }) {
  const router = useRouter();
  const { showToast } = useToast();
  const [editing, setEditing] = useState<CmsPage | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CmsPage | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialPages.filter((page) => {
      const isSys = page.is_system || isProtectedSystemPage(page.page_key);
      const matchesFilter =
        filter === "all" ||
        (filter === "system" ? isSys : page.status === filter);
      const matchesSearch =
        !q ||
        page.title_en.toLowerCase().includes(q) ||
        page.slug.toLowerCase().includes(q) ||
        page.page_key.toLowerCase().includes(q);
      return matchesFilter && matchesSearch;
    });
  }, [initialPages, search, filter]);

  const handleSave = async (
    e: React.FormEvent,
    overrideStatus?: "draft" | "published"
  ) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError(null);

    const normalizedSlug = editing.slug.trim().toLowerCase();
    const isUuid =
      editing.id &&
      !editing.id.startsWith("legal-") &&
      /^[0-9a-f-]{36}$/i.test(editing.id);

    const res = await upsertCmsPageAction({
      id: isUuid ? editing.id : undefined,
      slug: normalizedSlug,
      page_key: (editing.page_key || normalizedSlug).trim().toLowerCase(),
      title_en: editing.title_en,
      title_hi: editing.title_hi,
      subtitle_en: editing.subtitle_en || "",
      subtitle_hi: editing.subtitle_hi || "",
      content_en: editing.content_en || "",
      content_hi: editing.content_hi || "",
      featured_image_url: editing.featured_image_url || null,
      seo_title_en: editing.seo_title_en || null,
      seo_title_hi: editing.seo_title_hi || null,
      seo_description_en: editing.seo_description_en || null,
      seo_description_hi: editing.seo_description_hi || null,
      seo_keywords: editing.seo_keywords || null,
      status: overrideStatus ?? editing.status,
      display_order: editing.display_order,
    });

    setSaving(false);
    if (!res.ok) {
      setError(res.error || "Failed to save page");
      return;
    }

    showToast({
      variant: "success",
      title: "Page saved",
      description: `/${normalizedSlug} (${overrideStatus ?? editing.status})`,
    });
    setEditing(null);
    router.refresh();
  };

  const handleQuickToggleStatus = async (page: CmsPage) => {
    const nextStatus = page.status === "published" ? "draft" : "published";
    const res = await toggleCmsPageStatusAction(page.id, nextStatus);
    if (!res.ok) {
      showToast({
        variant: "error",
        title: "Status update blocked",
        description: res.error,
      });
      return;
    }
    showToast({
      variant: "success",
      title: `Page ${nextStatus}`,
      description: `/${page.slug}`,
    });
    router.refresh();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    const res = await deleteCmsPageAction(deleteTarget.id);
    setSaving(false);
    if (!res.ok) {
      showToast({ variant: "error", title: "Delete blocked", description: res.error });
      return;
    }
    showToast({ variant: "success", title: "Custom page deleted" });
    setDeleteTarget(null);
    router.refresh();
  };

  const inputClass =
    "w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1020] px-3.5 py-2 text-sm";

  const isEditingProtected = Boolean(
    editing && (editing.is_system || isProtectedSystemPage(editing.page_key))
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold">Pages & Legal Content Management</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Create custom pages, manage legal templates, upload featured images, configure SEO, and publish/unpublish safely. Protected system routes cannot be deleted or slug-renamed.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/admin/seo"
            className="rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Global SEO
          </Link>
          <button
            type="button"
            onClick={() => {
              setError(null);
              setEditing({
                ...EMPTY_PAGE,
                display_order: initialPages.length + 1,
              });
            }}
            className="inline-flex items-center gap-2 rounded-xl brand-gradient px-4 py-2.5 text-sm font-semibold text-white"
          >
            <Plus className="h-4 w-4" />
            <span>Create Page</span>
          </button>
        </div>
      </div>

      <SearchFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search pages by title or slug..."
        activeFilter={filter}
        onFilterChange={setFilter}
        filters={[
          { label: "All", value: "all", count: initialPages.length },
          {
            label: "Published",
            value: "published",
            count: initialPages.filter((p) => p.status === "published").length,
          },
          {
            label: "Draft",
            value: "draft",
            count: initialPages.filter((p) => p.status === "draft").length,
          },
          {
            label: "System",
            value: "system",
            count: initialPages.filter(
              (p) => p.is_system || isProtectedSystemPage(p.page_key)
            ).length,
          },
        ]}
      />

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111936] p-12 text-center space-y-2">
          <FileStack className="mx-auto h-10 w-10 text-slate-400" />
          <p className="font-bold">No pages match your filter</p>
          <p className="text-sm text-slate-500">
            Clear your search filter or create a new custom page.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((page) => {
            const isSystem =
              page.is_system || isProtectedSystemPage(page.page_key);
            const hasDbUuid =
              Boolean(page.id) &&
              !page.id.startsWith("legal-") &&
              /^[0-9a-f-]{36}$/i.test(page.id);

            return (
              <div
                key={page.page_key}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] dark:text-[#22D3EE]">
                      <FileStack className="h-3.5 w-3.5" />/{page.slug}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {isSystem && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                          <Lock className="h-2.5 w-2.5" />
                          Protected
                        </span>
                      )}
                      <StatusBadge status={page.status} />
                    </div>
                  </div>
                  <h2 className="font-bold text-base">{page.title_en}</h2>
                  <p className="text-xs text-slate-500">{page.title_hi}</p>
                  {page.subtitle_en && (
                    <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                      {page.subtitle_en}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800 pt-3">
                  <Link
                    href={page.slug === "home" ? "/" : `/${page.slug}`}
                    target="_blank"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-[#2563EB]"
                  >
                    <span>Open Live</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>

                  <div className="flex items-center gap-2">
                    {hasDbUuid && !isSystem && (
                      <button
                        type="button"
                        onClick={() => handleQuickToggleStatus(page)}
                        className="rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-semibold"
                      >
                        {page.status === "published" ? "Unpublish" : "Publish"}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setError(null);
                        setEditing(page);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl brand-gradient px-3.5 py-1.5 text-xs font-semibold text-white"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>Edit</span>
                    </button>

                    {hasDbUuid && !isSystem && (
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(page)}
                        className="rounded-lg border border-red-200 dark:border-red-900 p-1.5 text-red-600"
                        title="Delete custom page"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <form
            onSubmit={(e) => handleSave(e)}
            className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">
                {editing.id
                  ? `Edit Page: /${editing.slug}`
                  : "Create Custom Page"}
              </h2>
              <button type="button" onClick={() => setEditing(null)}>
                <X className="h-5 w-5" />
              </button>
            </div>

            {isEditingProtected && (
              <div className="rounded-xl border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 px-4 py-2.5 text-xs text-amber-800 dark:text-amber-200 flex items-center gap-2">
                <Lock className="h-4 w-4 shrink-0" />
                <span>
                  Protected system route: URL slug is locked so public routes remain safe.
                </span>
              </div>
            )}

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
                  disabled={isEditingProtected}
                  value={editing.slug}
                  onChange={(e) => {
                    const slug = e.target.value;
                    setEditing({
                      ...editing,
                      slug,
                      page_key: editing.id ? editing.page_key : slug,
                    });
                  }}
                  placeholder="e.g. ai-consulting-chhattisgarh"
                  className={`${inputClass} disabled:opacity-60`}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Status</label>
                <select
                  value={editing.status}
                  disabled={isEditingProtected}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      status: e.target.value as "draft" | "published" | "archived",
                    })
                  }
                  className={`${inputClass} disabled:opacity-60`}
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Display Order</label>
                <input
                  type="number"
                  min={0}
                  value={editing.display_order}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      display_order: Number(e.target.value) || 0,
                    })
                  }
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">Title (EN) *</label>
                <input
                  required
                  value={editing.title_en}
                  onChange={(e) => setEditing({ ...editing, title_en: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Title (HI) *</label>
                <input
                  required
                  value={editing.title_hi}
                  onChange={(e) => setEditing({ ...editing, title_hi: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Subtitle (EN)</label>
                <input
                  value={editing.subtitle_en || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, subtitle_en: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Subtitle (HI)</label>
                <input
                  value={editing.subtitle_hi || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, subtitle_hi: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
            </div>

            <MediaPickerInput
              label="Featured Image (Optional)"
              value={editing.featured_image_url || ""}
              onChange={(url) => setEditing({ ...editing, featured_image_url: url })}
              folder="pages"
            />

            <RichTextEditor
              label="Page Body (EN) *"
              value={editing.content_en || ""}
              onChange={(val) => setEditing({ ...editing, content_en: val })}
              rows={9}
            />

            <RichTextEditor
              label="Page Body (HI) *"
              value={editing.content_hi || ""}
              onChange={(val) => setEditing({ ...editing, content_hi: val })}
              rows={9}
            />

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                SEO Metadata
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">SEO Title (EN)</label>
                  <input
                    value={editing.seo_title_en || ""}
                    onChange={(e) =>
                      setEditing({ ...editing, seo_title_en: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">SEO Title (HI)</label>
                  <input
                    value={editing.seo_title_hi || ""}
                    onChange={(e) =>
                      setEditing({ ...editing, seo_title_hi: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">SEO Description (EN)</label>
                  <textarea
                    rows={2}
                    value={editing.seo_description_en || ""}
                    onChange={(e) =>
                      setEditing({ ...editing, seo_description_en: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">SEO Description (HI)</label>
                  <textarea
                    rows={2}
                    value={editing.seo_description_hi || ""}
                    onChange={(e) =>
                      setEditing({ ...editing, seo_description_hi: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">SEO Keywords</label>
                <input
                  value={editing.seo_keywords || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, seo_keywords: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              {!isEditingProtected && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={(e) => handleSave(e, "draft")}
                  className="rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-semibold"
                >
                  Save as Draft
                </button>
              )}
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl brand-gradient px-5 py-2 text-xs font-semibold text-white"
              >
                {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>Save Page</span>
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Custom Page?"
        message={`Delete '/${deleteTarget?.slug}' permanently? This action cannot be undone.`}
        confirmLabel="Delete Page"
        variant="danger"
        loading={saving}
        onConfirm={confirmDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
