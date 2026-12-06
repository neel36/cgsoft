import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { hasRolePermission, type AdminPermission } from "@/lib/auth/rbac";
import type { AdminUser } from "@/types/database";

export async function getCurrentAdmin(): Promise<AdminUser | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return null;
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, email, full_name, role, is_active, last_login_at, created_at, updated_at")
    .eq("id", user.id)
    .eq("is_active", true)
    .is("deleted_at", null)
    .maybeSingle();

  if (profile) {
    return profile as AdminUser;
  }

  const { data: adminRecord, error: adminError } = await supabase
    .from("admin_users")
    .select("*")
    .eq("id", user.id)
    .eq("is_active", true)
    .maybeSingle();

  if (adminError || !adminRecord) {
    return null;
  }

  return adminRecord as AdminUser;
}

export async function requireAdmin(): Promise<AdminUser> {
  const admin = await getCurrentAdmin();
  if (!admin) {
    redirect("/admin/login");
  }
  return admin;
}

export async function assertAdminSession(): Promise<AdminUser> {
  const admin = await getCurrentAdmin();
  if (!admin) {
    throw new Error("Unauthorized: active admin session required.");
  }
  return admin;
}

export async function assertAdminPermission(
  permission: AdminPermission
): Promise<AdminUser> {
  const admin = await assertAdminSession();
  if (!hasRolePermission(admin.role, permission)) {
    throw new Error(
      `Forbidden: role '${admin.role}' does not have '${permission}' permission.`
    );
  }
  return admin;
}
