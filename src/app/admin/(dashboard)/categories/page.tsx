import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ServiceCategoriesManager } from "@/components/admin/ServiceCategoriesManager";
import type { ServiceCategory } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesRoute() {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("service_categories")
    .select("*")
    .is("deleted_at", null)
    .order("display_order", { ascending: true });

  return (
    <ServiceCategoriesManager
      initialCategories={(data ?? []) as ServiceCategory[]}
    />
  );
}
