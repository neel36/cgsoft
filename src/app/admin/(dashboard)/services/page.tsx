import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ServicesManager } from "@/components/admin/ServicesManager";
import type { Service, ServiceCategory } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminServicesPage({
  searchParams,
}: {
  searchParams: Promise<{ action?: string }>;
}) {
  const { action } = await searchParams;
  const supabase = await createSupabaseServerClient();
  const [{ data: services }, { data: categories }] = await Promise.all([
    supabase
      .from("services")
      .select("*")
      .is("deleted_at", null)
      .order("display_order", { ascending: true }),
    supabase
      .from("service_categories")
      .select("*")
      .is("deleted_at", null)
      .order("display_order", { ascending: true }),
  ]);

  return (
    <ServicesManager
      initialServices={(services ?? []) as Service[]}
      categories={(categories ?? []) as ServiceCategory[]}
      openCreateModal={action === "new"}
    />
  );
}
