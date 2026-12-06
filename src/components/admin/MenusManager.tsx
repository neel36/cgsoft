"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  Loader2,
  Menu as MenuIcon,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import {
  deleteNavigationMenuAction,
  reorderNavigationMenuAction,
  toggleNavigationMenuStatusAction,
  upsertNavigationMenuAction,
} from "@/lib/actions/admin";
import { SearchFilterBar } from "@/components/admin/SearchFilterBar";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { StatusBadge } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/Toast";
import type { NavigationMenuItem } from "@/types/database";

type MenuLocation = NavigationMenuItem["menu_location"];

const LOCATION_LABELS: Record<MenuLocation, string> = {
  header: "Header Navigation",
  footer_services: "Footer Services",
  footer_company: "Footer Company Links",
  footer_legal: "Footer Legal Links",
};

interface MenuFormState {
  id?: string;
  menu_location: MenuLocation;
  parent_id: string;
  label_en: string;
  label_hi: string;
  href: string;
  open_in_new_tab: boolean;
  display_order: number;
  status: "draft" | "published" | "archived";
}

const EMPTY_MENU: MenuFormState = {
  menu_location: "header",
  parent_id: "",
  label_en: "",
  label_hi: "",
  href: "/",
  open_in_new_tab: false,
  display_order: 1,
  status: "published",
};

export function MenusManager({
  initialMenus,
  isFallbackDefaults,
}: {
  initialMenus: NavigationMenuItem[];
  isFallbackDefaults: boolean;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [editing, setEditing] = useState<MenuFormState | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<NavigationMenuItem | null>(null);
  const [locationFilter, setLocationFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialMenus.filter((item) => {
      const matchesLoc =
        locationFilter === "all" || item.menu_location === locationFilter;
      const matchesSearch =
        !q ||
        item.label_en.toLowerCase().includes(q) ||
        item.label_hi.toLowerCase().includes(q) ||
        item.href.toLowerCase().includes(q);
      return matchesLoc && matchesSearch;
    });
  }, [initialMenus, locationFilter, search]);

  const parentCandidates = useMemo(
    () =>
      initialMenus.filter(
        (m) =>
          m.menu_location === (editing?.menu_location ?? "header") &&
          !m.parent_id &&
          m.id !== editing?.id &&
          /^[0-9a-f-]{36}$/i.test(m.id)
      ),
    [initialMenus, editing]
  );

  const openEdit = (item: NavigationMenuItem) => {
    setError(null);
    const isUuid = /^[0-9a-f-]{36}$/i.test(item.id);
    setEditing({
      id: isUuid ? item.id : undefined,
      menu_location: item.menu_location,
      parent_id: item.parent_id || "",
      label_en: item.label_en,
      label_hi: item.label_hi,
      href: item.href,
      open_in_new_tab: item.open_in_new_tab,
      display_order: item.display_order,
      status: item.status,
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError(null);

    const res = await upsertNavigationMenuAction({
      id: editing.id,
      menu_location: editing.menu_location,
      parent_id: editing.parent_id || null,
      label_en: editing.label_en,
      label_hi: editing.label_hi,
      href: editing.href,
      open_in_new_tab: editing.open_in_new_tab,
      display_order: Number(editing.display_order) || 0,
      status: editing.status,
    });

    setSaving(false);
    if (!res.ok) {
      setError(res.error || "Failed to save menu item");
      return;
    }

    showToast({
      variant: "success",
      title: "Menu item saved",
      description: editing.label_en,
    });
    setEditing(null);
    router.refresh();
  };

  const handleToggleStatus = async (item: NavigationMenuItem) => {
    const next = item.status === "published" ? "draft" : "published";
    const res = await toggleNavigationMenuStatusAction(item.id, next);
    if (!res.ok) {
      showToast({ variant: "error", title: "Update failed", description: res.error });
      return;
    }
    showToast({ variant: "success", title: `Menu item ${next}` });
    router.refresh();
  };

  const handleReorder = async (id: string, dir: "up" | "down") => {
    const res = await reorderNavigationMenuAction(id, dir);
    if (!res.ok) {
      showToast({ variant: "error", title: "Reorder failed", description: res.error });
    }
    router.refresh();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    const res = await deleteNavigationMenuAction(deleteTarget.id);
    setSaving(false);
    if (!res.ok) {
      showToast({ variant: "error", title: "Delete failed", description: res.error });
      return;
    }
    showToast({ variant: "success", title: "Menu item deleted" });
    setDeleteTarget(null);
    router.refresh();
  };

  const inputClass =
    "w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1020] px-3.5 py-2 text-sm";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold">Navigation & Menu Management</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Configure header navigation, dropdown child menus, footer links, labels (EN/HI), destinations, order, and visibility.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setError(null);
            setEditing({
              ...EMPTY_MENU,
              display_order: initialMenus.length + 1,
            });
          }}
          className="inline-flex items-center gap-2 rounded-xl brand-gradient px-4 py-2.5 text-sm font-semibold text-white"
        >
          <Plus className="h-4 w-4" />
          <span>Add Menu Item</span>
        </button>
      </div>

      {isFallbackDefaults && (
        <div className="rounded-2xl border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 px-4 py-3 text-xs text-amber-800 dark:text-amber-200">
          Showing default seed menu items. Saving or adding an item persists custom menus in <code>public.navigation_menus</code>.
        </div>
      )}

      <SearchFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search menus by label or URL..."
        activeFilter={locationFilter}
        onFilterChange={setLocationFilter}
        filters={[
          { label: "All", value: "all", count: initialMenus.length },
          {
            label: "Header",
            value: "header",
            count: initialMenus.filter((m) => m.menu_location === "header").length,
          },
          {
            label: "Footer Services",
            value: "footer_services",
            count: initialMenus.filter((m) => m.menu_location === "footer_services").length,
          },
          {
            label: "Footer Company",
            value: "footer_company",
            count: initialMenus.filter((m) => m.menu_location === "footer_company").length,
          },
          {
            label: "Footer Legal",
            value: "footer_legal",
            count: initialMenus.filter((m) => m.menu_location === "footer_legal").length,
          },
        ]}
      />

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111936] p-12 text-center space-y-2">
          <MenuIcon className="mx-auto h-10 w-10 text-slate-400" />
          <p className="font-bold">No menu items found</p>
          <p className="text-sm text-slate-500">
            Add navigation links for header menus, dropdown submenus, or footer columns.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item, idx) => {
            const isDbItem = /^[0-9a-f-]{36}$/i.test(item.id);
            const parent = item.parent_id
              ? initialMenus.find((p) => p.id === item.parent_id)
              : null;

            return (
              <div
                key={item.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-blue-50 dark:bg-cyan-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-[#2563EB] dark:text-[#22D3EE]">
                      {LOCATION_LABELS[item.menu_location]}
                    </span>
                    {parent && (
                      <span className="text-[11px] font-medium text-purple-600 dark:text-purple-300">
                        Dropdown under: {parent.label_en}
                      </span>
                    )}
                    <StatusBadge status={item.status} />
                  </div>
                  <p className="font-bold text-sm">
                    {item.label_en} /{" "}
                    <span className="font-normal text-slate-500">{item.label_hi}</span>
                  </p>
                  <p className="text-xs font-mono text-slate-500 flex items-center gap-1.5">
                    <span>{item.href}</span>
                    <span>• Order #{item.display_order}</span>
                    {item.open_in_new_tab && (
                      <ExternalLink className="h-3 w-3 text-slate-400" />
                    )}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {isDbItem && (
                    <>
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
                        disabled={idx === filtered.length - 1}
                        onClick={() => handleReorder(item.id, "down")}
                        className="rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 disabled:opacity-40"
                        title="Move Down"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(item)}
                        className="rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-semibold"
                      >
                        {item.status === "published" ? "Hide" : "Show"}
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </button>
                  {isDbItem && (
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      className="rounded-lg border border-red-200 dark:border-red-900 p-1.5 text-red-600"
                      title="Delete Menu Item"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <form
            onSubmit={handleSave}
            className="w-full max-w-2xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">
                {editing.id ? "Edit Menu Item" : "New Navigation Item"}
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
                <label className="mb-1 block text-xs font-semibold">Menu Location *</label>
                <select
                  value={editing.menu_location}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      menu_location: e.target.value as MenuLocation,
                      parent_id: "",
                    })
                  }
                  className={inputClass}
                >
                  <option value="header">Header Navigation</option>
                  <option value="footer_services">Footer Services</option>
                  <option value="footer_company">Footer Company</option>
                  <option value="footer_legal">Footer Legal</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Parent Menu (Optional Dropdown)
                </label>
                <select
                  value={editing.parent_id}
                  onChange={(e) =>
                    setEditing({ ...editing, parent_id: e.target.value })
                  }
                  className={inputClass}
                >
                  <option value="">Top-Level Item</option>
                  {parentCandidates.map((p) => (
                    <option key={p.id} value={p.id}>
                      Dropdown under: {p.label_en}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Label (EN) *</label>
                <input
                  required
                  value={editing.label_en}
                  onChange={(e) => setEditing({ ...editing, label_en: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Label (HI) *</label>
                <input
                  required
                  value={editing.label_hi}
                  onChange={(e) => setEditing({ ...editing, label_hi: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Destination Path or URL *
                </label>
                <input
                  required
                  value={editing.href}
                  onChange={(e) => setEditing({ ...editing, href: e.target.value })}
                  placeholder="/services or https://..."
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Order</label>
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
                <div>
                  <label className="mb-1 block text-xs font-semibold">Visibility</label>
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
                    <option value="published">Visible</option>
                    <option value="draft">Hidden (Draft)</option>
                  </select>
                </div>
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-semibold">
              <input
                type="checkbox"
                checked={editing.open_in_new_tab}
                onChange={(e) =>
                  setEditing({ ...editing, open_in_new_tab: e.target.checked })
                }
              />
              <span>Open link in a new browser tab</span>
            </label>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl brand-gradient px-5 py-2 text-xs font-semibold text-white"
              >
                {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>Save Menu Item</span>
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Navigation Item?"
        message={`Remove '${deleteTarget?.label_en}' from site navigation?`}
        confirmLabel="Delete Item"
        variant="danger"
        loading={saving}
        onConfirm={confirmDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
