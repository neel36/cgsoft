import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth/admin";
import { hasRolePermission } from "@/lib/auth/rbac";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getMediaBucketName } from "@/lib/supabase/env";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { validateAndPrepareMediaFile } from "@/lib/security/media";
import { isOriginAllowed } from "@/lib/security/cors";

const MAX_FILE_BYTES = 10 * 1024 * 1024;

export async function GET() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = await createSupabaseServerClient();
  const { data: mediaRows, error: mediaErr } = await supabase
    .from("media")
    .select("*")
    .is("deleted_at", null)
    .order("created_at", { ascending: false });

  if (!mediaErr && mediaRows) {
    return NextResponse.json({ assets: mediaRows });
  }

  const { data, error } = await supabase
    .from("media_assets")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Media asset list failed:", error.message);
    return NextResponse.json({ error: "Unable to load media assets." }, { status: 500 });
  }

  return NextResponse.json({ assets: data ?? [] });
}

export async function POST(request: Request) {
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

  const rate = checkRateLimit(
    `media-upload:${admin.id}:${getClientIp(request)}`,
    30,
    10 * 60 * 1000
  );
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Upload rate limit exceeded." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const folderRaw = (formData.get("folder") as string | null) || "general";
    const altEn = (formData.get("alt_text_en") as string | null) || null;
    const altHi = (formData.get("alt_text_hi") as string | null) || null;
    const isPrivate = formData.get("is_private") === "true";

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (file.size <= 0 || file.size > MAX_FILE_BYTES) {
      return NextResponse.json(
        { error: "File must be between 1 byte and 10 MB." },
        { status: 400 }
      );
    }

    const rawBuffer = Buffer.from(await file.arrayBuffer());
    const validation = validateAndPrepareMediaFile(
      rawBuffer,
      file.type,
      file.name
    );

    if (!validation.ok || !validation.sanitizedBuffer) {
      return NextResponse.json(
        { error: validation.error || "Invalid or unsafe media file." },
        { status: 400 }
      );
    }

    const folder = folderRaw.replace(/[^a-z0-9-_]/gi, "").toLowerCase() || "general";
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-").toLowerCase();
    const storagePath = `${folder}/${Date.now()}-${safeName}`;
    const bucket = isPrivate ? "cgsoft-private" : getMediaBucketName();

    const supabase = await createSupabaseServerClient();
    const { error: uploadError } = await supabase.storage
      .from(bucket)
      .upload(storagePath, validation.sanitizedBuffer, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      console.error("Storage upload failed:", uploadError.message);
      return NextResponse.json({ error: "Unable to upload media file." }, { status: 500 });
    }

    const publicUrl = isPrivate
      ? null
      : supabase.storage.from(bucket).getPublicUrl(storagePath).data.publicUrl;

    const finalSize = validation.sanitizedBuffer.length;

    const { data: asset, error: dbError } = await supabase
      .from("media")
      .insert({
        file_name: file.name,
        storage_bucket: bucket,
        storage_path: storagePath,
        public_url: publicUrl,
        mime_type: file.type,
        size_bytes: finalSize,
        alt_text_en: altEn,
        alt_text_hi: altHi,
        folder,
        is_private: isPrivate,
        uploaded_by: admin.id,
      })
      .select("*")
      .single();

    if (dbError) {
      await supabase.storage.from(bucket).remove([storagePath]);
      console.error("Media metadata insert failed:", dbError.message);
      return NextResponse.json({ error: "Unable to record uploaded media asset." }, { status: 500 });
    }

    if (!isPrivate && publicUrl) {
      await supabase.from("media_assets").insert({
        id: asset.id,
        file_name: file.name,
        storage_path: storagePath,
        public_url: publicUrl,
        mime_type: file.type,
        size_bytes: finalSize,
        alt_text_en: altEn,
        alt_text_hi: altHi,
        folder,
        uploaded_by: admin.id,
      });
    }

    await supabase.from("activity_logs").insert({
      actor_id: admin.id,
      actor_email: admin.email,
      action: "media_uploaded",
      entity_type: "media",
      entity_id: asset.id,
      summary: `Uploaded ${file.name} (${finalSize} bytes) to ${bucket}/${storagePath}`,
    });

    return NextResponse.json({ asset }, { status: 201 });
  } catch (err) {
    console.error("Media upload exception:", err);
    return NextResponse.json(
      { error: "Unable to process media upload." },
      { status: 500 }
    );
  }
}
