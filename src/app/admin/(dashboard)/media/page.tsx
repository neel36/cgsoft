import { createSupabaseServerClient } from "@/lib/supabase/server";
import { MediaManager } from "@/components/admin/MediaManager";
import type { MediaAsset } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminMediaPage() {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("media")
    .select("*")
    .is("deleted_at", null)
    .order("created_at", { ascending: false });

  return <MediaManager initialAssets={(data ?? []) as MediaAsset[]} />;
}
