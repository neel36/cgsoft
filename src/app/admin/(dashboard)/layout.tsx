import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getFollowUpWindowBounds } from "@/lib/utils/format";
import { AdminShell } from "@/components/admin/AdminShell";

export const metadata: Metadata = {
  title: "Admin CMS | CGSOFT SOLUTIONS",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await requireAdmin();
  const supabase = await createSupabaseServerClient();

  const { windowEndIso: weekLaterIso } = getFollowUpWindowBounds(7);

  const [enquiriesRes, leadsRes, followUpsRes] = await Promise.all([
    supabase
      .from("enquiries")
      .select("id", { count: "exact", head: true })
      .eq("status", "new")
      .is("deleted_at", null),
    supabase
      .from("leads")
      .select("id", { count: "exact", head: true })
      .in("stage", ["new", "contacted", "qualified", "proposal_sent"]),
    supabase
      .from("enquiries")
      .select("id", { count: "exact", head: true })
      .in("follow_up_status", ["pending", "rescheduled"])
      .lte("follow_up_at", weekLaterIso)
      .is("deleted_at", null),
  ]);

  return (
    <AdminShell
      admin={admin}
      newEnquiriesCount={enquiriesRes.count ?? 0}
      openLeadsCount={leadsRes.count ?? 0}
      dueFollowUpsCount={followUpsRes.count ?? 0}
    >
      {children}
    </AdminShell>
  );
}
