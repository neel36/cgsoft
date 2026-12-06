import { createSupabaseServerClient } from "@/lib/supabase/server";
import { LeadsManager } from "@/components/admin/LeadsManager";
import type { Lead, LeadActivity, Service } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminLeadsPage() {
  const supabase = await createSupabaseServerClient();
  const [{ data: leads }, { data: activities }, { data: services }] = await Promise.all([
    supabase.from("leads").select("*").order("created_at", { ascending: false }),
    supabase.from("lead_activities").select("*").order("created_at", { ascending: false }),
    supabase.from("services").select("*").order("display_order", { ascending: true }),
  ]);

  return (
    <LeadsManager
      initialLeads={(leads ?? []) as Lead[]}
      activities={(activities ?? []) as LeadActivity[]}
      services={(services ?? []) as Service[]}
    />
  );
}
