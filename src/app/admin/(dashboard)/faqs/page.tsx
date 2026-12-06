import { createSupabaseServerClient } from "@/lib/supabase/server";
import { FaqsManager } from "@/components/admin/FaqsManager";
import type { Faq, Service } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminFaqsPage() {
  const supabase = await createSupabaseServerClient();
  const [{ data: faqs }, { data: services }] = await Promise.all([
    supabase.from("faqs").select("*").order("display_order", { ascending: true }),
    supabase.from("services").select("*").order("display_order", { ascending: true }),
  ]);

  return (
    <FaqsManager
      initialFaqs={(faqs ?? []) as Faq[]}
      services={(services ?? []) as Service[]}
    />
  );
}
