import { NextResponse } from "next/server";
import { enquirySubmissionSchema } from "@/lib/validations/schemas";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { buildCorsHeaders, isOriginAllowed } from "@/lib/security/cors";
import {
  isDuplicateEnquirySubmission,
  verifyOptionalCaptcha,
} from "@/lib/security/spam";
import { notifyOnNewEnquiry } from "@/lib/notifications/enquiry";

const ENQUIRY_RATE_LIMIT = 5;
const ENQUIRY_WINDOW_MS = 10 * 60 * 1000;

export async function OPTIONS(request: Request) {
  if (!isOriginAllowed(request)) {
    return NextResponse.json({ error: "Forbidden origin" }, { status: 403 });
  }
  return new NextResponse(null, {
    status: 204,
    headers: buildCorsHeaders(request.headers.get("origin")),
  });
}

export async function POST(request: Request) {
  const corsHeaders = buildCorsHeaders(request.headers.get("origin"));

  if (!isOriginAllowed(request)) {
    return NextResponse.json(
      { error: "Cross-origin request rejected" },
      { status: 403, headers: corsHeaders }
    );
  }

  const clientIp = getClientIp(request);
  const rate = checkRateLimit(
    `enquiry:${clientIp}`,
    ENQUIRY_RATE_LIMIT,
    ENQUIRY_WINDOW_MS
  );
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many enquiry submissions. Please try again shortly." },
      {
        status: 429,
        headers: {
          ...corsHeaders,
          "Retry-After": String(rate.retryAfterSeconds),
        },
      }
    );
  }

  try {
    const body = await request.json();
    const parsed = enquirySubmissionSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400, headers: corsHeaders }
      );
    }

    const data = parsed.data;
    if (data.website_hp && data.website_hp.length > 0) {
      return NextResponse.json({ ok: true }, { status: 201, headers: corsHeaders });
    }

    const captchaResult = await verifyOptionalCaptcha(
      data.captcha_token,
      clientIp
    );
    if (!captchaResult.ok) {
      return NextResponse.json(
        { error: captchaResult.error || "Security verification failed." },
        { status: 400, headers: corsHeaders }
      );
    }

    if (isDuplicateEnquirySubmission(data.phone, data.message)) {
      return NextResponse.json(
        {
          error:
            "A similar enquiry was already received recently. Our team will reach out shortly.",
        },
        { status: 409, headers: corsHeaders }
      );
    }

    if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      return NextResponse.json(
        {
          error:
            "Database connection is not configured yet. Please reach us directly via WhatsApp or email.",
        },
        { status: 503, headers: corsHeaders }
      );
    }

    const supabaseAdmin = createSupabaseAdminClient();

    // Database-level duplicate guard over last 5 minutes for stateless serverless deployments
    const fiveMinAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString();
    const { data: recentMatch } = await supabaseAdmin
      .from("enquiries")
      .select("id")
      .eq("phone", data.phone)
      .eq("message", data.message)
      .gte("created_at", fiveMinAgo)
      .limit(1)
      .maybeSingle();

    if (recentMatch?.id) {
      return NextResponse.json(
        {
          error:
            "Duplicate enquiry detected. We already received this request a few moments ago.",
        },
        { status: 409, headers: corsHeaders }
      );
    }

    const { data: inserted, error } = await supabaseAdmin
      .from("enquiries")
      .insert({
        full_name: data.full_name,
        email: data.email || null,
        phone: data.phone,
        company_name: data.company_name || null,
        service_id: data.service_id || null,
        service_interest: data.service_interest || "General Digital Requirement",
        project_budget: data.project_budget || null,
        subject: data.subject || null,
        message: data.message,
        preferred_contact_method: data.preferred_contact_method,
        locale: data.locale,
        source_page: data.source_page || "/contact",
        status: "new",
        follow_up_status: "none",
      })
      .select("id")
      .single();

    if (error) {
      console.error("Enquiry insert failed:", error.message);
      return NextResponse.json(
        { error: "Unable to save your enquiry. Please try again." },
        { status: 500, headers: corsHeaders }
      );
    }

    await supabaseAdmin.from("activity_logs").insert({
      action: "enquiry_submitted",
      entity_type: "enquiries",
      entity_id: inserted?.id ?? null,
      summary: `Website enquiry received from ${data.full_name} (${data.source_page})`,
      ip_address: clientIp,
      metadata: {
        source_page: data.source_page,
        service_interest: data.service_interest || null,
      },
    });

    const notificationResults = await notifyOnNewEnquiry({
      id: inserted?.id || "pending",
      full_name: data.full_name,
      phone: data.phone,
      email: data.email || null,
      company_name: data.company_name || null,
      service_interest: data.service_interest || null,
      project_budget: data.project_budget || null,
      source_page: data.source_page || "/contact",
      message: data.message,
    });

    return NextResponse.json(
      { ok: true, id: inserted?.id, notifications: notificationResults },
      { status: 201, headers: corsHeaders }
    );
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload" },
      { status: 400, headers: corsHeaders }
    );
  }
}
