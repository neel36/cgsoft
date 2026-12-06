import { createSupabaseServerClient } from "@/lib/supabase/server";
import { EnquiriesManager } from "@/components/admin/EnquiriesManager";
import type { Enquiry, EnquiryNote, Service } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminEnquiriesPage() {
  const supabase = await createSupabaseServerClient();
  const [{ data: enquiries }, { data: notes }, { data: services }] = await Promise.all([
    supabase
      .from("enquiries")
      .select("*")
      .is("deleted_at", null)
      .order("created_at", { ascending: false }),
    supabase
      .from("enquiry_notes")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("services")
      .select("*")
      .is("deleted_at", null)
      .order("display_order", { ascending: true }),
  ]);

  return (
    <EnquiriesManager
      initialEnquiries={(enquiries ?? []) as Enquiry[]}
      initialNotes={(notes ?? []) as EnquiryNote[]}
      services={(services ?? []) as Service[]}
    />
  );
}
