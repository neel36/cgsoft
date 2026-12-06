import { createSupabaseServerClient } from "@/lib/supabase/server";
import { DEFAULT_SITE_SETTINGS } from "@/lib/cms/defaults";
import { getHomepageSectionsData } from "@/lib/cms/queries";
import { HomepageManager } from "@/components/admin/HomepageManager";
import type { SiteSettings } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminHomepageRoute() {
  const supabase = await createSupabaseServerClient();
  const [{ data }, sectionsData] = await Promise.all([
    supabase.from("site_settings").select("*").eq("id", "default").maybeSingle(),
    getHomepageSectionsData(),
  ]);

  const settings = (data as SiteSettings | null) ?? DEFAULT_SITE_SETTINGS;
  return (
    <HomepageManager
      initialSettings={settings}
      initialSections={sectionsData}
    />
  );
}
