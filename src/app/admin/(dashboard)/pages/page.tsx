import { createSupabaseServerClient } from "@/lib/supabase/server";
import { DEFAULT_LEGAL_PAGES } from "@/lib/cms/defaults";
import { PagesManager } from "@/components/admin/PagesManager";
import type { CmsPage } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminPagesRoute() {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("pages")
    .select("*")
    .is("deleted_at", null)
    .order("display_order", { ascending: true });

  const dbPages = (data ?? []) as CmsPage[];
  const existingKeys = new Set(dbPages.map((p) => p.page_key));
  const merged = [
    ...dbPages,
    ...Object.values(DEFAULT_LEGAL_PAGES).filter(
      (tpl) => !existingKeys.has(tpl.page_key)
    ),
  ];

  return <PagesManager initialPages={merged} />;
}
