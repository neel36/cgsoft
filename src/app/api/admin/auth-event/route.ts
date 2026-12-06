import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentAdmin } from "@/lib/auth/admin";
import { recordAdminActivity } from "@/lib/auth/activity";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isOriginAllowed } from "@/lib/security/cors";

const authEventSchema = z.object({
  event: z.enum(["login", "logout"]),
});

export async function POST(request: Request) {
  if (!isOriginAllowed(request)) {
    return NextResponse.json({ error: "Cross-origin request rejected" }, { status: 403 });
  }

  try {
    const admin = await getCurrentAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json().catch(() => null);
    const parsed = authEventSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid auth event" }, { status: 400 });
    }

    const supabase = await createSupabaseServerClient();
    if (parsed.data.event === "login") {
      await supabase
        .from("profiles")
        .update({ last_login_at: new Date().toISOString() })
        .eq("id", admin.id);
    }

    await recordAdminActivity({
      actorId: admin.id,
      actorEmail: admin.email,
      action: parsed.data.event === "login" ? "admin_login" : "admin_logout",
      entityType: "auth_session",
      entityId: admin.id,
      summary:
        parsed.data.event === "login"
          ? `Admin signed in (${admin.email})`
          : `Admin signed out (${admin.email})`,
      metadata: { role: admin.role },
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Failed to record auth event" }, { status: 500 });
  }
}
