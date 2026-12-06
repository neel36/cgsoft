import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ActivityLogsViewer } from "@/components/admin/ActivityLogsViewer";
import type { ActivityLogEntry } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminActivityLogsRoute() {
  const supabase = await createSupabaseServerClient();
  const { data: logs } = await supabase
    .from("activity_logs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);

  const entries = (logs ?? []) as ActivityLogEntry[];

  return <ActivityLogsViewer initialLogs={entries} />;
}
