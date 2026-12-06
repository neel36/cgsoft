import { requireAdmin } from "@/lib/auth/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AdminUsersManager } from "@/components/admin/AdminUsersManager";
import type { AdminUser } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminUsersRoute() {
  const [currentAdmin, supabase] = await Promise.all([
    requireAdmin(),
    createSupabaseServerClient(),
  ]);

  const { data } = await supabase
    .from("profiles")
    .select("*")
    .is("deleted_at", null)
    .order("created_at", { ascending: true });

  const users = (data ?? []) as AdminUser[];

  return <AdminUsersManager initialUsers={users} currentAdmin={currentAdmin} />;
}
