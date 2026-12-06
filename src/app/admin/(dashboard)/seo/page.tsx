import { createSupabaseServerClient } from "@/lib/supabase/server";
import { DEFAULT_SEO_CONFIGS } from "@/lib/cms/defaults";
import { SeoManager } from "@/components/admin/SeoManager";
import type { SeoConfig } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminSeoPage() {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("seo_metadata")
    .select("*")
    .order("page_key", { ascending: true });

  const dbConfigs = (data ?? []) as SeoConfig[];
  const existingKeys = new Set(dbConfigs.map((c) => c.page_key));
  const merged = [
    ...dbConfigs,
    ...Object.values(DEFAULT_SEO_CONFIGS).filter(
      (cfg) => !existingKeys.has(cfg.page_key)
    ),
  ];

  return <SeoManager initialConfigs={merged} />;
}
