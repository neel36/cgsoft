"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { FileText, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import {
  deleteBlogPostAction,
  toggleBlogPostPublishedAction,
  upsertBlogPostAction,
} from "@/lib/actions/admin";
import { MediaPickerInput } from "@/components/admin/MediaPickerInput";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { SearchFilterBar } from "@/components/admin/SearchFilterBar";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Pagination } from "@/components/ui/Pagination";
import { StatusBadge } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/Toast";
import type { BlogPost } from "@/types/database";

interface BlogFormState {
  id?: string;
  slug: string;
  title_en: string;
  title_hi: string;
  excerpt_en: string;
  excerpt_hi: string;
  content_en: string;
  content_hi: string;
  category_en: string;
  category_hi: string;
  tags_text: string;
  cover_image_url: string;
  author_name: string;
  reading_time_minutes: number;
  is_published: boolean;
  published_at: string;
  seo_title_en: string;
  seo_title_hi: string;
  seo_description_en: string;
  seo_description_hi: string;
  seo_keywords: string;
}

const EMPTY: BlogFormState = {
  slug: "",
  title_en: "",
  title_hi: "",
  excerpt_en: "",
  excerpt_hi: "",
  content_en: "",
  content_hi: "",
  category_en: "AI Automation",
  category_hi: "एआई ऑटोमेशन",
  tags_text: "",
  cover_image_url: "",
  author_name: "CGSOFT SOLUTIONS",
  reading_time_minutes: 4,
  is_published: false,
  published_at: "",
  seo_title_en: "",
  seo_title_hi: "",
  seo_description_en: "",
  seo_description_hi: "",
  seo_keywords: "",
};

export function BlogManager({
  initialPosts,
  openCreateModal = false,
}: {
  initialPosts: BlogPost[];
  openCreateModal?: boolean;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [editing, setEditing] = useState<BlogFormState | null>(() =>
    openCreateModal ? { ...EMPTY } : null
  );
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string } | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filteredPosts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialPosts.filter((post) => {
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "published" && post.is_published) ||
        (statusFilter === "draft" && !post.is_published);
      const matchesSearch =
        !q ||
        post.title_en.toLowerCase().includes(q) ||
        post.category_en.toLowerCase().includes(q) ||
        post.slug.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [initialPosts, search, statusFilter]);

  const PAGE_SIZE = 6;
  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visiblePosts = filteredPosts.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const handleTogglePublished = async (post: BlogPost) => {
    const res = await toggleBlogPostPublishedAction(post.id, !post.is_published);
    if (!res.ok) {
      showToast({ variant: "error", title: "Update Failed", description: res.error });
      return;
    }
    showToast({
      variant: "success",
      title: post.is_published ? "Moved to Draft" : "Article Published",
    });
    router.refresh();
  };

  const openEdit = (p: BlogPost) => {
    setError(null);
    setEditing({
      id: p.id,
      slug: p.slug,
      title_en: p.title_en,
      title_hi: p.title_hi,
      excerpt_en: p.excerpt_en,
      excerpt_hi: p.excerpt_hi,
      content_en: p.content_en,
      content_hi: p.content_hi,
      category_en: p.category_en,
      category_hi: p.category_hi,
      tags_text: (p.tags || []).join(", "),
      cover_image_url: p.cover_image_url || "",
      author_name: p.author_name,
      reading_time_minutes: p.reading_time_minutes,
      is_published: p.is_published,
      published_at: p.published_at ? p.published_at.slice(0, 10) : "",
      seo_title_en: p.seo_title_en || "",
      seo_title_hi: p.seo_title_hi || "",
      seo_description_en: p.seo_description_en || "",
      seo_description_hi: p.seo_description_hi || "",
      seo_keywords: p.seo_keywords || "",
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError(null);

    const res = await upsertBlogPostAction({
      id: editing.id,
      slug: editing.slug,
      title_en: editing.title_en,
      title_hi: editing.title_hi,
      excerpt_en: editing.excerpt_en,
      excerpt_hi: editing.excerpt_hi,
      content_en: editing.content_en,
      content_hi: editing.content_hi,
      category_en: editing.category_en,
      category_hi: editing.category_hi,
      tags: editing.tags_text
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      cover_image_url: editing.cover_image_url || null,
      author_name: editing.author_name,
      reading_time_minutes: Number(editing.reading_time_minutes) || 3,
      is_published: editing.is_published,
      published_at: editing.published_at
        ? new Date(editing.published_at).toISOString()
        : null,
      seo_title_en: editing.seo_title_en || null,
      seo_title_hi: editing.seo_title_hi || null,
      seo_description_en: editing.seo_description_en || null,
      seo_description_hi: editing.seo_description_hi || null,
      seo_keywords: editing.seo_keywords || null,
    });

    setSaving(false);
    if (!res.ok) {
      setError(res.error || "Failed to save article");
      return;
    }

    showToast({
      variant: "success",
      title: "Article Saved",
      description: editing.title_en,
    });
    setEditing(null);
    router.refresh();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    const res = await deleteBlogPostAction(deleteTarget.id);
    setSaving(false);
    if (!res.ok) {
      showToast({ variant: "error", title: "Delete Failed", description: res.error });
      return;
    }
    showToast({ variant: "success", title: "Article Deleted" });
    setDeleteTarget(null);
    router.refresh();
  };

  const inputClass =
    "w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1020] px-3.5 py-2 text-sm";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold">Blog Management</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Write and publish bilingual articles with full SEO metadata.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setError(null);
            setEditing({ ...EMPTY });
          }}
          className="inline-flex items-center gap-2 rounded-xl brand-gradient px-4 py-2.5 text-sm font-semibold text-white"
        >
          <Plus className="h-4 w-4" />
          <span>New Article</span>
        </button>
      </div>

      <SearchFilterBar
        searchValue={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        searchPlaceholder="Search articles by title, category, or slug..."
        activeFilter={statusFilter}
        onFilterChange={(val) => {
          setStatusFilter(val);
          setPage(1);
        }}
        filters={[
          { label: "All", value: "all", count: initialPosts.length },
          {
            label: "Published",
            value: "published",
            count: initialPosts.filter((p) => p.is_published).length,
          },
          {
            label: "Draft",
            value: "draft",
            count: initialPosts.filter((p) => !p.is_published).length,
          },
        ]}
      />

      {visiblePosts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111936] p-12 text-center space-y-2">
          <FileText className="mx-auto h-10 w-10 text-slate-400" />
          <p className="font-bold">
            {initialPosts.length === 0 ? "No blog articles yet" : "No articles match your filter"}
          </p>
          <p className="text-sm text-slate-500">
            Create your first article to share insights on AI Automation and Digital Marketing.
          </p>
        </div>
      ) : (
        <>
          <div className="space-y-3">
            {visiblePosts.map((post) => (
              <div
                key={post.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-[#2563EB] dark:text-[#22D3EE]">
                      {post.category_en}
                    </span>
                    <StatusBadge status={post.is_published ? "published" : "draft"} />
                  </div>
                  <h2 className="font-bold">{post.title_en}</h2>
                  <p className="text-xs text-slate-500">/{post.slug}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleTogglePublished(post)}
                    className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold"
                  >
                    {post.is_published ? "Unpublish" : "Publish"}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(post)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget({ id: post.id, title: post.title_en })}
                    className="inline-flex items-center rounded-lg border border-red-200 dark:border-red-900 px-2.5 py-1.5 text-xs text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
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
            className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">
                {editing.id ? "Edit Article" : "New Blog Article"}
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

            <div className="grid gap-4 sm:grid-cols-4">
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
                <label className="mb-1 block text-xs font-semibold">Author</label>
                <input
                  required
                  value={editing.author_name}
                  onChange={(e) => setEditing({ ...editing, author_name: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Reading Time (min)</label>
                <input
                  type="number"
                  min={1}
                  value={editing.reading_time_minutes}
                  onChange={(e) =>
                    setEditing({ ...editing, reading_time_minutes: Number(e.target.value) })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Publish Date</label>
                <input
                  type="date"
                  value={editing.published_at}
                  onChange={(e) =>
                    setEditing({ ...editing, published_at: e.target.value })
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
                <label className="mb-1 block text-xs font-semibold">Category (EN) *</label>
                <input
                  required
                  value={editing.category_en}
                  onChange={(e) => setEditing({ ...editing, category_en: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Category (HI) *</label>
                <input
                  required
                  value={editing.category_hi}
                  onChange={(e) => setEditing({ ...editing, category_hi: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">Excerpt (EN) *</label>
                <textarea
                  required
                  rows={2}
                  value={editing.excerpt_en}
                  onChange={(e) => setEditing({ ...editing, excerpt_en: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Excerpt (HI) *</label>
                <textarea
                  required
                  rows={2}
                  value={editing.excerpt_hi}
                  onChange={(e) => setEditing({ ...editing, excerpt_hi: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <RichTextEditor
                  label="Content (EN)"
                  required
                  rows={7}
                  value={editing.content_en}
                  onChange={(val) => setEditing({ ...editing, content_en: val })}
                />
              </div>
              <div>
                <RichTextEditor
                  label="Content (HI)"
                  required
                  rows={7}
                  value={editing.content_hi}
                  onChange={(val) => setEditing({ ...editing, content_hi: val })}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">Tags (comma separated)</label>
                <input
                  value={editing.tags_text}
                  onChange={(e) => setEditing({ ...editing, tags_text: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">SEO Keywords</label>
                <input
                  value={editing.seo_keywords}
                  onChange={(e) => setEditing({ ...editing, seo_keywords: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>

            <MediaPickerInput
              label="Cover Image"
              value={editing.cover_image_url}
              onChange={(url) => setEditing({ ...editing, cover_image_url: url })}
              folder="blog"
            />

            <label className="inline-flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={editing.is_published}
                onChange={(e) => setEditing({ ...editing, is_published: e.target.checked })}
              />
              <span>Publish Article</span>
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
                <span>Save Article</span>
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete Article"
        message={`Are you sure you want to delete "${deleteTarget?.title || ""}"?`}
        confirmLabel="Delete"
        loading={saving}
      />
    </div>
  );
}
