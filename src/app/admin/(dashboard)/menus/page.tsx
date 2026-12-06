import { createSupabaseServerClient } from "@/lib/supabase/server";
import { DEFAULT_NAVIGATION_MENUS } from "@/lib/cms/defaults";
import { MenusManager } from "@/components/admin/MenusManager";
import type { NavigationMenuItem } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminMenusRoute() {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("navigation_menus")
    .select("*")
    .is("deleted_at", null)
    .order("menu_location", { ascending: true })
    .order("display_order", { ascending: true });

  const dbMenus = (data ?? []) as NavigationMenuItem[];
  const isFallbackDefaults = dbMenus.length === 0;

  return (
    <MenusManager
      initialMenus={isFallbackDefaults ? DEFAULT_NAVIGATION_MENUS : dbMenus}
      isFallbackDefaults={isFallbackDefaults}
    />
  );
}
