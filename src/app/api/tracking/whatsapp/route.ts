import { NextResponse } from "next/server";
import { whatsappTrackingSchema } from "@/lib/validations/schemas";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { buildCorsHeaders, isOriginAllowed } from "@/lib/security/cors";

export async function POST(request: Request) {
  const corsHeaders = buildCorsHeaders(request.headers.get("origin"));
  if (!isOriginAllowed(request)) {
    return NextResponse.json(
      { error: "Forbidden origin" },
      { status: 403, headers: corsHeaders }
    );
  }

  const clientIp = getClientIp(request);
  const rate = checkRateLimit(`wa-track:${clientIp}`, 20, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded" },
      { status: 429, headers: corsHeaders }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = whatsappTrackingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid tracking payload" },
      { status: 400, headers: corsHeaders }
    );
  }

  if (isSupabaseConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    try {
      const supabaseAdmin = createSupabaseAdminClient();
      await supabaseAdmin.from("activity_logs").insert({
        action: "whatsapp_cta_clicked",
        entity_type: "enquiries",
        summary: `WhatsApp CTA clicked from ${parsed.data.source_page} (${parsed.data.context})`,
        metadata: {
          source_page: parsed.data.source_page,
          context: parsed.data.context,
          service_slug: parsed.data.service_slug || null,
        },
      });
    } catch {
      // Non-blocking telemetry
    }
  }

  return NextResponse.json({ ok: true }, { status: 202, headers: corsHeaders });
}
