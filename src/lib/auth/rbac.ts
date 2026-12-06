import type { AdminRole } from "@/types/database";

export type CanonicalAdminRole = "owner" | "admin" | "editor";

export type AdminPermission =
  | "dashboard:view"
  | "content:write"
  | "content:delete"
  | "pages:delete_custom"
  | "enquiries:manage"
  | "leads:manage"
  | "media:manage"
  | "menus:manage"
  | "seo:manage"
  | "settings:manage"
  | "homepage:manage"
  | "users:manage"
  | "activity_logs:view";

const ROLE_PERMISSIONS: Record<CanonicalAdminRole, ReadonlySet<AdminPermission>> = {
  owner: new Set<AdminPermission>([
    "dashboard:view",
    "content:write",
    "content:delete",
    "pages:delete_custom",
    "enquiries:manage",
    "leads:manage",
    "media:manage",
    "menus:manage",
    "seo:manage",
    "settings:manage",
    "homepage:manage",
    "users:manage",
    "activity_logs:view",
  ]),
  admin: new Set<AdminPermission>([
    "dashboard:view",
    "content:write",
    "content:delete",
    "pages:delete_custom",
    "enquiries:manage",
    "leads:manage",
    "media:manage",
    "menus:manage",
    "seo:manage",
    "settings:manage",
    "homepage:manage",
    "users:manage",
    "activity_logs:view",
  ]),
  editor: new Set<AdminPermission>([
    "dashboard:view",
    "content:write",
    "enquiries:manage",
    "leads:manage",
    "media:manage",
    "homepage:manage",
    "activity_logs:view",
  ]),
};

export const ROLE_LABELS: Record<CanonicalAdminRole, string> = {
  owner: "Owner",
  admin: "Administrator",
  editor: "Editor",
};

export function normalizeAdminRole(role?: string | null): CanonicalAdminRole {
  if (role === "owner" || role === "super_admin") {
    return "owner";
  }
  if (role === "admin") {
    return "admin";
  }
  return "editor";
}

export function hasRolePermission(
  role: AdminRole | string | null | undefined,
  permission: AdminPermission
): boolean {
  const canonical = normalizeAdminRole(role);
  return ROLE_PERMISSIONS[canonical].has(permission);
}

export function canAssignAdminRole(
  actorRole: AdminRole | string | null | undefined,
  targetRole: AdminRole | string
): boolean {
  const actor = normalizeAdminRole(actorRole);
  const target = normalizeAdminRole(targetRole);
  if (actor === "owner") return true;
  if (actor === "admin") return target !== "owner";
  return false;
}

export const PROTECTED_SYSTEM_PAGE_KEYS = new Set<string>([
  "home",
  "about",
  "services",
  "portfolio",
  "blog",
  "contact",
  "faq",
  "privacy-policy",
  "terms-and-conditions",
  "disclaimer",
  "refund-policy",
]);

export const RESERVED_APP_SLUGS = new Set<string>([
  ...PROTECTED_SYSTEM_PAGE_KEYS,
  "admin",
  "api",
  "auth",
  "robots.txt",
  "sitemap.xml",
]);

export function isProtectedSystemPage(slugOrKey: string): boolean {
  return RESERVED_APP_SLUGS.has(slugOrKey.trim().toLowerCase());
}
