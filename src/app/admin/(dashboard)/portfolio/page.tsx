import { createSupabaseServerClient } from "@/lib/supabase/server";
import { PortfolioManager } from "@/components/admin/PortfolioManager";
import type { PortfolioProject, Service } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminPortfolioPage({
  searchParams,
}: {
  searchParams: Promise<{ action?: string }>;
}) {
  const { action } = await searchParams;
  const supabase = await createSupabaseServerClient();
  const [{ data: projects }, { data: services }] = await Promise.all([
    supabase
      .from("portfolios")
      .select("*")
      .is("deleted_at", null)
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false }),
    supabase.from("services").select("*").order("display_order", { ascending: true }),
  ]);

  return (
    <PortfolioManager
      initialProjects={(projects ?? []) as PortfolioProject[]}
      services={(services ?? []) as Service[]}
      openCreateModal={action === "new"}
    />
  );
}
