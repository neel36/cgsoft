import { createSupabaseServerClient } from "@/lib/supabase/server";
import { BlogManager } from "@/components/admin/BlogManager";
import type { BlogPost } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminBlogPage({
  searchParams,
}: {
  searchParams: Promise<{ action?: string }>;
}) {
  const { action } = await searchParams;
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("blog_posts")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <BlogManager
      initialPosts={(data ?? []) as BlogPost[]}
      openCreateModal={action === "new"}
    />
  );
}
