import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentAdmin } from "@/lib/auth/admin";
import { hasRolePermission } from "@/lib/auth/rbac";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getMediaBucketName } from "@/lib/supabase/env";
import { isOriginAllowed } from "@/lib/security/cors";

const uuidSchema = z.string().uuid("Invalid asset ID");

const renameSchema = z.object({
  file_name: z
    .string()
    .trim()
    .min(1, "File name cannot be empty")
    .max(160, "File name too long"),
});

async function findActiveMediaReferences(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>,
  needleUrl: string | null,
  needlePath: string
): Promise<string[]> {
  const needles = [needleUrl, needlePath].filter(
    (n): n is string => Boolean(n && n.trim().length > 0)
  );
  if (needles.length === 0) return [];

  const matches = new Set<string>();

  const hasNeedle = (val: unknown): boolean => {
    if (!val) return false;
    const str = typeof val === "string" ? val : JSON.stringify(val);
    return needles.some((n) => str.includes(n));
  };

  const [settingsRes, servicesRes, portfoliosRes, blogRes, pagesRes, seoRes] =
    await Promise.all([
      supabase
        .from("site_settings")
        .select("logo_url, favicon_url, hero_image_url")
        .eq("id", "default")
        .maybeSingle(),
      supabase
        .from("services")
        .select("title_en, cover_image_url")
        .eq("is_published", true)
        .is("deleted_at", null),
      supabase
        .from("portfolios")
        .select("title_en, cover_image_url, gallery_urls")
        .eq("is_published", true)
        .is("deleted_at", null),
      supabase
        .from("blog_posts")
        .select("title_en, cover_image_url")
        .eq("is_published", true),
      supabase
        .from("pages")
        .select("slug, featured_image_url, content_en, content_hi")
        .eq("status", "published")
        .is("deleted_at", null),
      supabase.from("seo_metadata").select("page_key, og_image_url"),
    ]);

  if (settingsRes.data && hasNeedle(settingsRes.data)) {
    matches.add("Website / Homepage Settings");
  }
  (servicesRes.data ?? []).forEach((s) => {
    if (hasNeedle(s.cover_image_url)) matches.add(`Service: ${s.title_en}`);
  });
  (portfoliosRes.data ?? []).forEach((p) => {
    if (hasNeedle(p.cover_image_url) || hasNeedle(p.gallery_urls)) {
      matches.add(`Portfolio: ${p.title_en}`);
    }
  });
  (blogRes.data ?? []).forEach((b) => {
    if (hasNeedle(b.cover_image_url)) matches.add(`Blog Post: ${b.title_en}`);
  });
  (pagesRes.data ?? []).forEach((pg) => {
    if (hasNeedle(pg)) matches.add(`Page: /${pg.slug}`);
  });
  (seoRes.data ?? []).forEach((seo) => {
    if (hasNeedle(seo.og_image_url)) matches.add(`SEO Config: ${seo.page_key}`);
  });

  return Array.from(matches);
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!isOriginAllowed(request)) {
    return NextResponse.json({ error: "Cross-origin request rejected" }, { status: 403 });
  }

  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!hasRolePermission(admin.role, "media:manage")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json({ error: "Invalid media asset ID" }, { status: 400 });
  }
  const body = await request.json().catch(() => null);
  const parsed = renameSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid file name" },
      { status: 400 }
    );
  }

  const supabase = await createSupabaseServerClient();
  const safeName = parsed.data.file_name.replace(/[\\/]/g, "-");

  const { error } = await supabase
    .from("media")
    .update({ file_name: safeName })
    .eq("id", id);

  if (error) {
    console.error("Media rename failed:", error.message);
    return NextResponse.json({ error: "Unable to rename media asset." }, { status: 500 });
  }

  await supabase
    .from("media_assets")
    .update({ file_name: safeName })
    .eq("id", id);

  await supabase.from("activity_logs").insert({
    actor_id: admin.id,
    actor_email: admin.email,
    action: "media_renamed",
    entity_type: "media",
    entity_id: id,
    summary: `Renamed media asset to ${safeName}`,
  });

  return NextResponse.json({ ok: true, file_name: safeName });
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!isOriginAllowed(request)) {
    return NextResponse.json({ error: "Cross-origin request rejected" }, { status: 403 });
  }

  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!hasRolePermission(admin.role, "content:delete")) {
    return NextResponse.json({ error: "Forbidden: insufficient role to delete assets" }, { status: 403 });
  }

  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json({ error: "Invalid media asset ID" }, { status: 400 });
  }
  const url = new URL(request.url);
  const forceDelete = url.searchParams.get("force") === "true";

  const supabase = await createSupabaseServerClient();

  const { data: mediaRecord } = await supabase
    .from("media")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  const { data: legacyRecord } = !mediaRecord
    ? await supabase.from("media_assets").select("*").eq("id", id).maybeSingle()
    : { data: null };

  const target = mediaRecord || legacyRecord;
  if (!target) {
    return NextResponse.json({ error: "Media asset not found" }, { status: 404 });
  }

  if (!forceDelete) {
    const references = await findActiveMediaReferences(
      supabase,
      target.public_url ?? null,
      target.storage_path
    );
    if (references.length > 0) {
      return NextResponse.json(
        {
          error: `This file is actively referenced in published content (${references.join(", ")}). Confirm forced deletion to proceed.`,
          inUse: true,
          references,
        },
        { status: 409 }
      );
    }
  }

  const bucket =
    (mediaRecord?.storage_bucket as string | undefined) || getMediaBucketName();

  const { error: storageError } = await supabase.storage
    .from(bucket)
    .remove([target.storage_path]);

  if (storageError) {
    console.error("Media delete failed:", storageError.message);
    return NextResponse.json({ error: "Unable to delete media file." }, { status: 500 });
  }

  await supabase.from("media").delete().eq("id", id);
  await supabase.from("media_assets").delete().eq("id", id);

  await supabase.from("activity_logs").insert({
    actor_id: admin.id,
    actor_email: admin.email,
    action: "media_deleted",
    entity_type: "media",
    entity_id: id,
    summary: `Deleted ${target.file_name} from ${bucket}`,
  });

  return NextResponse.json({ ok: true });
}
