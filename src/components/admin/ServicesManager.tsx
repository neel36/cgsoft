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
  deleteServiceAction,
  reorderServiceAction,
  toggleServiceFieldAction,
  upsertServiceAction,
} from "@/lib/actions/admin";
import { formatServicePrice } from "@/lib/i18n/locale";
import { ALLOWED_ICON_NAMES, DynamicIcon } from "@/components/shared/DynamicIcon";
import { MediaPickerInput } from "@/components/admin/MediaPickerInput";
import { SearchFilterBar } from "@/components/admin/SearchFilterBar";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Pagination } from "@/components/ui/Pagination";
import { StatusBadge } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/Toast";
import type { Service, ServiceCategory, ServicePricingMode } from "@/types/database";

interface ServiceFormState {
  id?: string;
  slug: string;
  category_id: string;
  display_order: number;
  is_primary_focus: boolean;
  is_featured: boolean;
  is_published: boolean;
  icon_name: string;
  title_en: string;
  title_hi: string;
  short_description_en: string;
  short_description_hi: string;
  full_description_en: string;
  full_description_hi: string;
  features_en_text: string;
  features_hi_text: string;
  benefits_en_text: string;
  benefits_hi_text: string;
  sub_services_en_text: string;
  sub_services_hi_text: string;
  deliverables_en_text: string;
  deliverables_hi_text: string;
  pricing_mode: ServicePricingMode;
  price_amount: string;
  price_currency: string;
  price_unit_en: string;
  price_unit_hi: string;
  price_label_en: string;
  price_label_hi: string;
  cover_image_url: string;
  seo_title_en: string;
  seo_title_hi: string;
  seo_description_en: string;
  seo_description_hi: string;
  seo_keywords: string;
}

const EMPTY_FORM: ServiceFormState = {
  slug: "",
  category_id: "",
  display_order: 1,
  is_primary_focus: false,
  is_featured: false,
  is_published: true,
  icon_name: "Sparkles",
  title_en: "",
  title_hi: "",
  short_description_en: "",
  short_description_hi: "",
  full_description_en: "",
  full_description_hi: "",
  features_en_text: "",
  features_hi_text: "",
  benefits_en_text: "",
  benefits_hi_text: "",
  sub_services_en_text: "",
  sub_services_hi_text: "",
  deliverables_en_text: "",
  deliverables_hi_text: "",
  pricing_mode: "contact_for_pricing",
  price_amount: "",
  price_currency: "INR",
  price_unit_en: "",
  price_unit_hi: "",
  price_label_en: "",
  price_label_hi: "",
  cover_image_url: "",
  seo_title_en: "",
  seo_title_hi: "",
  seo_description_en: "",
  seo_description_hi: "",
  seo_keywords: "",
};

function toFormState(s: Service): ServiceFormState {
  return {
    id: s.id,
    slug: s.slug,
    category_id: s.category_id || "",
    display_order: s.display_order,
    is_primary_focus: s.is_primary_focus,
    is_featured: Boolean(s.is_featured),
    is_published: s.is_published,
    icon_name: s.icon_name,
    title_en: s.title_en,
    title_hi: s.title_hi,
    short_description_en: s.short_description_en,
    short_description_hi: s.short_description_hi,
    full_description_en: s.full_description_en,
    full_description_hi: s.full_description_hi,
    features_en_text: (s.features_en || []).join("\n"),
    features_hi_text: (s.features_hi || []).join("\n"),
    benefits_en_text: (s.benefits_en || []).join("\n"),
    benefits_hi_text: (s.benefits_hi || []).join("\n"),
    sub_services_en_text: (s.sub_services_en || []).join("\n"),
    sub_services_hi_text: (s.sub_services_hi || []).join("\n"),
    deliverables_en_text: (s.deliverables_en || []).join("\n"),
    deliverables_hi_text: (s.deliverables_hi || []).join("\n"),
    pricing_mode: s.pricing_mode || "contact_for_pricing",
    price_amount: s.price_amount !== null ? String(s.price_amount) : "",
    price_currency: s.price_currency || "INR",
    price_unit_en: s.price_unit_en || "",
    price_unit_hi: s.price_unit_hi || "",
    price_label_en: s.price_label_en || "",
    price_label_hi: s.price_label_hi || "",
    cover_image_url: s.cover_image_url || "",
    seo_title_en: s.seo_title_en || "",
    seo_title_hi: s.seo_title_hi || "",
    seo_description_en: s.seo_description_en || "",
    seo_description_hi: s.seo_description_hi || "",
    seo_keywords: s.seo_keywords || "",
  };
}

const linesToArray = (text: string) =>
  text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

export function ServicesManager({
  initialServices,
  categories,
  openCreateModal = false,
}: {
  initialServices: Service[];
  categories: ServiceCategory[];
  openCreateModal?: boolean;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [editing, setEditing] = useState<ServiceFormState | null>(() =>
    openCreateModal ? { ...EMPTY_FORM, display_order: initialServices.length + 1 } : null
  );
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string } | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortBy, setSortBy] = useState<"order" | "title" | "updated">("order");
  const [page, setPage] = useState(1);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filteredServices = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = initialServices.filter((svc) => {
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "published" && svc.is_published) ||
        (statusFilter === "draft" && !svc.is_published) ||
        (statusFilter === "featured" && (svc.is_featured || svc.is_primary_focus));
      const matchesCategory =
        categoryFilter === "all" || svc.category_id === categoryFilter;
      const matchesSearch =
        !q ||
        svc.title_en.toLowerCase().includes(q) ||
        svc.title_hi.toLowerCase().includes(q) ||
        svc.slug.toLowerCase().includes(q);
      return matchesStatus && matchesCategory && matchesSearch;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "title") return a.title_en.localeCompare(b.title_en);
      if (sortBy === "updated") {
        return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
      }
      return a.display_order - b.display_order;
    });
  }, [initialServices, search, statusFilter, categoryFilter, sortBy]);

  const PAGE_SIZE = 6;
  const totalPages = Math.max(1, Math.ceil(filteredServices.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visibleServices = filteredServices.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError(null);

    const payload = {
      id: editing.id,
      slug: editing.slug,
      category_id: editing.category_id || null,
      display_order: Number(editing.display_order) || 0,
      is_primary_focus: editing.is_primary_focus,
      is_featured: editing.is_featured,
      is_published: editing.is_published,
      icon_name: editing.icon_name,
      title_en: editing.title_en,
      title_hi: editing.title_hi,
      short_description_en: editing.short_description_en,
      short_description_hi: editing.short_description_hi,
      full_description_en: editing.full_description_en,
      full_description_hi: editing.full_description_hi,
      features_en: linesToArray(editing.features_en_text),
      features_hi: linesToArray(editing.features_hi_text),
      benefits_en: linesToArray(editing.benefits_en_text),
      benefits_hi: linesToArray(editing.benefits_hi_text),
      sub_services_en: linesToArray(editing.sub_services_en_text),
      sub_services_hi: linesToArray(editing.sub_services_hi_text),
      deliverables_en: linesToArray(editing.deliverables_en_text),
      deliverables_hi: linesToArray(editing.deliverables_hi_text),
      pricing_mode: editing.pricing_mode,
      price_amount:
        editing.pricing_mode === "contact_for_pricing" || editing.price_amount === ""
          ? null
          : Number(editing.price_amount),
      price_currency: editing.price_currency || "INR",
      price_unit_en: editing.price_unit_en || null,
      price_unit_hi: editing.price_unit_hi || null,
      price_label_en: editing.price_label_en || null,
      price_label_hi: editing.price_label_hi || null,
      cover_image_url: editing.cover_image_url || null,
      seo_title_en: editing.seo_title_en || null,
      seo_title_hi: editing.seo_title_hi || null,
      seo_description_en: editing.seo_description_en || null,
      seo_description_hi: editing.seo_description_hi || null,
      seo_keywords: editing.seo_keywords || null,
    };

    const res = await upsertServiceAction(payload);
    setSaving(false);
    if (!res.ok) {
      setError(res.error || "Failed to save service");
      return;
    }

    showToast({ variant: "success", title: "Service saved", description: editing.title_en });
    setEditing(null);
    router.refresh();
  };

  const handleToggle = async (
    service: Service,
    field: "is_published" | "is_featured",
    nextVal: boolean
  ) => {
    const res = await toggleServiceFieldAction(service.id, field, nextVal);
    if (!res.ok) showToast({ variant: "error", title: "Update failed", description: res.error });
    router.refresh();
  };

  const handleReorder = async (id: string, dir: "up" | "down") => {
    const res = await reorderServiceAction(id, dir);
    if (!res.ok) showToast({ variant: "error", title: "Reorder failed", description: res.error });
    router.refresh();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    const res = await deleteServiceAction(deleteTarget.id);
    setSaving(false);
    if (!res.ok) {
      showToast({ variant: "error", title: "Delete failed", description: res.error });
      return;
    }
    showToast({ variant: "success", title: "Service deleted" });
    setDeleteTarget(null);
    router.refresh();
  };

  const inputClass =
    "w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1020] px-3.5 py-2 text-sm text-[#111827] dark:text-[#F8FAFC]";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold">Services Management</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Manage all service categories, bilingual content, sub-services, features, benefits, pricing modes, and SEO.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setError(null);
            setEditing({ ...EMPTY_FORM, display_order: initialServices.length + 1 });
          }}
          className="inline-flex items-center gap-2 rounded-xl brand-gradient px-4 py-2.5 text-sm font-semibold text-white"
        >
          <Plus className="h-4 w-4" />
          <span>Add Service</span>
        </button>
      </div>

      <div className="space-y-3">
        <SearchFilterBar
          searchValue={search}
          onSearchChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          searchPlaceholder="Search services by title or slug..."
          activeFilter={statusFilter}
          onFilterChange={(val) => {
            setStatusFilter(val);
            setPage(1);
          }}
          filters={[
            { label: "All", value: "all", count: initialServices.length },
            {
              label: "Published",
              value: "published",
              count: initialServices.filter((s) => s.is_published).length,
            },
            {
              label: "Draft",
              value: "draft",
              count: initialServices.filter((s) => !s.is_published).length,
            },
            {
              label: "Featured",
              value: "featured",
              count: initialServices.filter((s) => s.is_featured || s.is_primary_focus).length,
            },
          ]}
        />

        <div className="flex flex-wrap gap-3">
          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1020] px-3 py-1.5 text-xs font-medium"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name_en}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort services"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "order" | "title" | "updated")}
            className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1020] px-3 py-1.5 text-xs font-medium"
          >
            <option value="order">Sort: Display Order</option>
            <option value="title">Sort: Title (A–Z)</option>
            <option value="updated">Sort: Recently Updated</option>
          </select>
        </div>
      </div>

      {visibleServices.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111936] p-12 text-center space-y-2">
          <p className="font-bold">No matching services found</p>
          <p className="text-sm text-slate-500">
            Adjust your search/filters or add a new service.
          </p>
        </div>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            {visibleServices.map((service, idx) => {
              const price = formatServicePrice(service, "en");
              return (
            <div
              key={service.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-5 flex flex-col justify-between gap-4"
            >
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl brand-gradient text-white">
                  <DynamicIcon name={service.icon_name} className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-bold text-base">{service.title_en}</h2>
                    <StatusBadge status={service.is_published ? "published" : "draft"} />
                    {service.is_primary_focus && (
                      <span className="rounded-full bg-blue-50 dark:bg-cyan-500/10 px-2 py-0.5 text-[10px] font-semibold text-[#2563EB] dark:text-[#22D3EE]">
                        Primary Focus
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500">{service.title_hi}</p>
                  <p className="mt-2 text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                    {service.short_description_en}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    {(service.sub_services_en || []).length} sub-services • #{service.display_order} • {price.text}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800 pt-3">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => handleReorder(service.id, "up")}
                    className="rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 disabled:opacity-40"
                    title="Move Up"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === visibleServices.length - 1}
                    onClick={() => handleReorder(service.id, "down")}
                    className="rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 disabled:opacity-40"
                    title="Move Down"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleToggle(service, "is_featured", !service.is_featured)
                    }
                    className="rounded-lg border border-slate-200 dark:border-slate-700 p-1.5"
                    title="Toggle Featured"
                  >
                    <Star
                      className={`h-3.5 w-3.5 ${
                        service.is_featured || service.is_primary_focus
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
                      handleToggle(service, "is_published", !service.is_published)
                    }
                    className="rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    {service.is_published ? "Unpublish" : "Publish"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setError(null);
                      setEditing(toFormState(service));
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setDeleteTarget({ id: service.id, title: service.title_en })
                    }
                    className="inline-flex items-center rounded-lg border border-red-200 dark:border-red-900 p-1.5 text-xs text-red-600 dark:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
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
            className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-6 space-y-5"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">
                {editing.id ? "Edit Service" : "Create Service"}
              </h2>
              <button type="button" onClick={() => setEditing(null)}>
                <X className="h-5 w-5" />
              </button>
            </div>

            {error && (
              <div className="rounded-xl border border-red-300 bg-red-50 dark:bg-red-950/40 px-4 py-2.5 text-xs text-red-600 dark:text-red-300">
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
                <label className="mb-1 block text-xs font-semibold">Category</label>
                <select
                  value={editing.category_id}
                  onChange={(e) =>
                    setEditing({ ...editing, category_id: e.target.value })
                  }
                  className={inputClass}
                >
                  <option value="">Uncategorized</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name_en}
                    </option>
                  ))}
                </select>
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
              <label className="inline-flex items-center gap-2 text-sm font-medium">
                <input
                  type="checkbox"
                  checked={editing.is_published}
                  onChange={(e) =>
                    setEditing({ ...editing, is_published: e.target.checked })
                  }
                />
                <span>Published</span>
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">Service Name (EN) *</label>
                <input
                  required
                  value={editing.title_en}
                  onChange={(e) => setEditing({ ...editing, title_en: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Service Name (HI) *</label>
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
                  value={editing.short_description_en}
                  onChange={(e) =>
                    setEditing({ ...editing, short_description_en: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Short Description (HI) *</label>
                <textarea
                  required
                  rows={2}
                  value={editing.short_description_hi}
                  onChange={(e) =>
                    setEditing({ ...editing, short_description_hi: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Full Description (EN) *</label>
                <textarea
                  required
                  rows={4}
                  value={editing.full_description_en}
                  onChange={(e) =>
                    setEditing({ ...editing, full_description_en: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Full Description (HI) *</label>
                <textarea
                  required
                  rows={4}
                  value={editing.full_description_hi}
                  onChange={(e) =>
                    setEditing({ ...editing, full_description_hi: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Sub-Services (EN, one per line)</label>
                <textarea
                  rows={4}
                  value={editing.sub_services_en_text}
                  onChange={(e) =>
                    setEditing({ ...editing, sub_services_en_text: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Sub-Services (HI, one per line)</label>
                <textarea
                  rows={4}
                  value={editing.sub_services_hi_text}
                  onChange={(e) =>
                    setEditing({ ...editing, sub_services_hi_text: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Features (EN, one per line)</label>
                <textarea
                  rows={3}
                  value={editing.features_en_text}
                  onChange={(e) =>
                    setEditing({ ...editing, features_en_text: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Features (HI, one per line)</label>
                <textarea
                  rows={3}
                  value={editing.features_hi_text}
                  onChange={(e) =>
                    setEditing({ ...editing, features_hi_text: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Benefits (EN, one per line)</label>
                <textarea
                  rows={3}
                  value={editing.benefits_en_text}
                  onChange={(e) =>
                    setEditing({ ...editing, benefits_en_text: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Benefits (HI, one per line)</label>
                <textarea
                  rows={3}
                  value={editing.benefits_hi_text}
                  onChange={(e) =>
                    setEditing({ ...editing, benefits_hi_text: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-4 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Pricing Configuration
              </p>
              <div className="grid gap-4 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Pricing Mode</label>
                  <select
                    value={editing.pricing_mode}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        pricing_mode: e.target.value as ServicePricingMode,
                      })
                    }
                    className={inputClass}
                  >
                    <option value="contact_for_pricing">Contact for Pricing</option>
                    <option value="fixed">Fixed Price</option>
                    <option value="starting">Starting Price</option>
                    <option value="custom_quotation">Custom Quotation</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Amount</label>
                  <input
                    type="number"
                    step="0.01"
                    disabled={editing.pricing_mode === "contact_for_pricing"}
                    value={editing.price_amount}
                    onChange={(e) => setEditing({ ...editing, price_amount: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Unit (EN)</label>
                  <input
                    value={editing.price_unit_en}
                    onChange={(e) =>
                      setEditing({ ...editing, price_unit_en: e.target.value })
                    }
                    placeholder="project / month"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Custom Label (EN)</label>
                  <input
                    value={editing.price_label_en}
                    onChange={(e) =>
                      setEditing({ ...editing, price_label_en: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
              </div>
            </div>

            <MediaPickerInput
              label="Featured Image"
              value={editing.cover_image_url}
              onChange={(url) => setEditing({ ...editing, cover_image_url: url })}
              folder="services"
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">SEO Title (EN)</label>
                <input
                  value={editing.seo_title_en}
                  onChange={(e) => setEditing({ ...editing, seo_title_en: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">SEO Title (HI)</label>
                <input
                  value={editing.seo_title_hi}
                  onChange={(e) => setEditing({ ...editing, seo_title_hi: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Meta Description (EN)</label>
                <input
                  value={editing.seo_description_en}
                  onChange={(e) =>
                    setEditing({ ...editing, seo_description_en: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Meta Description (HI)</label>
                <input
                  value={editing.seo_description_hi}
                  onChange={(e) =>
                    setEditing({ ...editing, seo_description_hi: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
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
                <span>Save Service</span>
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete Service"
        message={`Delete "${deleteTarget?.title || ""}" permanently?`}
        confirmLabel="Delete"
        loading={saving}
      />
    </div>
  );
}
