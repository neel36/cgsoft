"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Lock, Pencil, ShieldCheck, X } from "lucide-react";
import { updateAdminUserAction } from "@/lib/actions/admin";
import {
  ROLE_LABELS,
  canAssignAdminRole,
  hasRolePermission,
  normalizeAdminRole,
} from "@/lib/auth/rbac";
import { SearchFilterBar } from "@/components/admin/SearchFilterBar";
import { useToast } from "@/components/ui/Toast";
import type { AdminRole, AdminUser } from "@/types/database";

export function AdminUsersManager({
  initialUsers,
  currentAdmin,
}: {
  initialUsers: AdminUser[];
  currentAdmin: AdminUser;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<AdminUser | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canManageUsers = hasRolePermission(currentAdmin.role, "users:manage");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialUsers.filter(
      (u) =>
        !q ||
        u.full_name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q)
    );
  }, [initialUsers, search]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError(null);

    const res = await updateAdminUserAction({
      id: editing.id,
      full_name: editing.full_name,
      role: editing.role,
      is_active: editing.is_active,
    });

    setSaving(false);
    if (!res.ok) {
      setError(res.error || "Failed to update admin user");
      return;
    }

    showToast({
      variant: "success",
      title: "Admin permissions updated",
      description: `${editing.full_name} (${editing.role})`,
    });
    setEditing(null);
    router.refresh();
  };

  const inputClass =
    "w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1020] px-3.5 py-2 text-sm";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold">Admin Users & Role Permissions</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Role-based access control for Owner, Administrator, and Editor accounts. Public admin signup is disabled.
          </p>
        </div>
      </div>

      {/* Role Permissions Reference */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold">Role Access Matrix</h2>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
            <Lock className="h-3 w-3" />
            Server-enforced RBAC + RLS
          </span>
        </div>
        <div className="grid gap-3 md:grid-cols-3 text-xs">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 space-y-1">
            <p className="font-bold text-[#2563EB] dark:text-[#22D3EE]">Owner</p>
            <p className="text-slate-600 dark:text-slate-400">
              Full system access: assign Owner/Admin/Editor roles, edit Website Settings, SEO, Menus, Homepage, delete records, and manage all content.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 space-y-1">
            <p className="font-bold text-[#6D28D9] dark:text-purple-300">Administrator</p>
            <p className="text-slate-600 dark:text-slate-400">
              Manage all content, enquiries, CRM leads, menus, SEO, settings, and Editor accounts. Cannot elevate or demote Owner accounts.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 space-y-1">
            <p className="font-bold text-slate-700 dark:text-slate-200">Editor</p>
            <p className="text-slate-600 dark:text-slate-400">
              Create and edit services, portfolio, blog posts, testimonials, FAQs, pages, media, enquiries, and leads. Restricted from deleting content or changing Settings/SEO/Users.
            </p>
          </div>
        </div>
      </section>

      <SearchFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search admin users by name, email, or role..."
      />

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111936] p-10 text-center text-sm text-slate-500">
          No admin user records found. Run{" "}
          <code>node scripts/bootstrap-admin.mjs</code> to initialize your Owner Admin account.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((user) => {
            const canonical = normalizeAdminRole(user.role);
            return (
              <div
                key={user.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-5 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl brand-gradient text-white">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold truncate">{user.full_name}</p>
                    <p className="text-xs text-slate-500 truncate">{user.email}</p>
                    {user.last_login_at && (
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Last login: {new Date(user.last_login_at).toLocaleString("en-IN")}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-end gap-2 shrink-0">
                  <span className="rounded-full bg-blue-50 dark:bg-cyan-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#2563EB] dark:text-[#22D3EE]">
                    {ROLE_LABELS[canonical]}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      user.is_active
                        ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300"
                        : "bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300"
                    }`}
                  >
                    {user.is_active ? "Active" : "Disabled"}
                  </span>
                  {canManageUsers && (
                    <button
                      type="button"
                      onClick={() => {
                        setError(null);
                        setEditing(user);
                      }}
                      className="rounded-lg border border-slate-200 dark:border-slate-700 p-1.5"
                      title="Edit role & status"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0E152B] p-4 text-xs text-slate-600 dark:text-slate-400">
        To provision an additional Administrator or Editor without enabling public registration, create the user via{" "}
        <code>node scripts/bootstrap-admin.mjs --email user@cgsoft.in --name &quot;Name&quot; --role admin</code>.
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <form
            onSubmit={handleSave}
            className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Manage Admin User</h2>
              <button type="button" onClick={() => setEditing(null)}>
                <X className="h-5 w-5" />
              </button>
            </div>

            {error && (
              <div className="rounded-xl border border-red-300 bg-red-50 px-4 py-2.5 text-xs text-red-600">
                {error}
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold">Email</label>
              <input disabled value={editing.email} className={`${inputClass} opacity-60`} />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">Full Name *</label>
              <input
                required
                value={editing.full_name}
                onChange={(e) => setEditing({ ...editing, full_name: e.target.value })}
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">Role *</label>
              <select
                value={editing.role}
                onChange={(e) =>
                  setEditing({ ...editing, role: e.target.value as AdminRole })
                }
                className={inputClass}
              >
                {canAssignAdminRole(currentAdmin.role, "owner") && (
                  <option value="owner">Owner (Full Access)</option>
                )}
                <option value="admin">Administrator</option>
                <option value="editor">Editor</option>
              </select>
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-semibold">
              <input
                type="checkbox"
                checked={editing.is_active}
                onChange={(e) =>
                  setEditing({ ...editing, is_active: e.target.checked })
                }
              />
              <span>Account Active (can access Admin Panel)</span>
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
                <span>Save Access</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
