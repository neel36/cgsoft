import { beforeEach, describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  ENQUIRY_STATUS_VALUES,
  FOLLOW_UP_STATUS_VALUES,
  enquiryFollowUpSchema,
  enquiryNoteSchema,
  enquirySubmissionSchema,
  whatsappTrackingSchema,
} from "@/lib/validations/schemas";
import {
  buildEnquiryFingerprint,
  clearDuplicateEnquiryStore,
  isDuplicateEnquirySubmission,
  verifyOptionalCaptcha,
} from "@/lib/security/spam";
import { escapeCsvCell, serializeEnquiriesCsv } from "@/lib/utils/csv";
import { notifyOnNewEnquiry } from "@/lib/notifications/enquiry";
import type { Enquiry } from "@/types/database";

describe("Phase 8 Enquiry & Lead CRM Validation & Migration", () => {
  it("supports all 9 required lead statuses and follow-up statuses", () => {
    expect(ENQUIRY_STATUS_VALUES).toEqual([
      "new",
      "contacted",
      "interested",
      "quotation_sent",
      "negotiation",
      "confirmed",
      "in_progress",
      "completed",
      "cancelled",
    ]);
    expect(FOLLOW_UP_STATUS_VALUES).toEqual([
      "none",
      "pending",
      "completed",
      "rescheduled",
    ]);
  });

  it("requires full name, phone, interested service, and message while keeping email/company/budget optional", () => {
    // Missing service must fail
    const missingService = enquirySubmissionSchema.safeParse({
      full_name: "Rohan Das",
      phone: "+91 9876543210",
      message: "Need a business website and AI chatbot setup.",
    });
    expect(missingService.success).toBe(false);

    // Valid with no email provided
    const validMinimal = enquirySubmissionSchema.safeParse({
      full_name: "Rohan Das",
      phone: "+91 9876543210",
      email: "",
      service_interest: "AI Automation Services",
      message: "Need a business website and AI chatbot setup.",
      source_page: "/services/ai-automation",
    });
    expect(validMinimal.success).toBe(true);
  });

  it("validates internal notes, follow-up updates, and WhatsApp CTA tracking payloads", () => {
    expect(
      enquiryNoteSchema.safeParse({
        enquiry_id: "11111111-1111-4111-8111-111111111111",
        note: "Called client on mobile; scheduled demo for tomorrow.",
        note_type: "call",
      }).success
    ).toBe(true);

    expect(
      enquiryFollowUpSchema.safeParse({
        enquiry_id: "11111111-1111-4111-8111-111111111111",
        follow_up_at: "2026-12-08T10:30:00.000Z",
        follow_up_status: "pending",
      }).success
    ).toBe(true);

    expect(
      whatsappTrackingSchema.safeParse({
        source_page: "/services/ai-automation",
        context: "floating_whatsapp",
      }).success
    ).toBe(true);
  });

  it("verifies Phase 8 SQL migration drops email NOT NULL and adds follow-up columns & 9 statuses", () => {
    const sql = readFileSync(
      resolve(
        process.cwd(),
        "supabase/migrations/202612050007_phase8_enquiries_crm_upgrade.sql"
      ),
      "utf8"
    );
    expect(sql).toContain("ALTER COLUMN email DROP NOT NULL");
    expect(sql).toContain("follow_up_at timestamptz");
    expect(sql).toContain("follow_up_status text");
    expect(sql).toContain("'quotation_sent'");
    expect(sql).toContain("'in_progress'");
  });
});

describe("Phase 8 Spam Protection, CSV Export & Notification Fallbacks", () => {
  beforeEach(() => {
    clearDuplicateEnquiryStore();
  });

  it("detects duplicate submissions by normalized phone + message within window", () => {
    const fp1 = buildEnquiryFingerprint("+91 99930-30065", "Need  AI   Chatbot");
    const fp2 = buildEnquiryFingerprint("919993030065", "need ai chatbot");
    expect(fp1).toBe(fp2);

    expect(isDuplicateEnquirySubmission("+91 9993030065", "Need AI Chatbot")).toBe(false);
    expect(isDuplicateEnquirySubmission("+91 9993030065", "need  ai   chatbot")).toBe(true);
  });

  it("skips CAPTCHA cleanly when TURNSTILE_SECRET_KEY is not configured", async () => {
    delete process.env.TURNSTILE_SECRET_KEY;
    const result = await verifyOptionalCaptcha("");
    expect(result.ok).toBe(true);
    expect(result.mode).toBe("not_configured");
  });

  it("neutralizes spreadsheet formula injection and serializes filtered enquiries to CSV", () => {
    expect(escapeCsvCell("=CMD|'/C calc'!A0")).toBe(`"'=CMD|'/C calc'!A0"`);

    const csv = serializeEnquiriesCsv([
      {
        id: "11111111-1111-4111-8111-111111111111",
        full_name: "Neha Verma",
        phone: "+91 9993030065",
        email: null,
        company_name: "Verma Traders",
        service_id: null,
        service_interest: "Digital Marketing Services",
        project_budget: "₹25,000",
        subject: null,
        message: "Looking for Google Business Profile & SEO.",
        preferred_contact_method: "whatsapp",
        locale: "en",
        source_page: "/contact?type=quote",
        status: "quotation_sent",
        admin_notes: null,
        follow_up_at: "2026-12-08T10:00:00.000Z",
        follow_up_status: "pending",
        lead_id: null,
        created_at: "2026-12-05T12:00:00.000Z",
        updated_at: "2026-12-05T12:00:00.000Z",
      } satisfies Enquiry,
    ]);

    expect(csv).toContain(`"Enquiry ID","Full Name","Mobile Number"`);
    expect(csv).toContain(`"Neha Verma"`);
    expect(csv).toContain(`"quotation_sent"`);
    expect(csv).toContain(`"/contact?type=quote"`);
  });

  it("reports not_configured cleanly when SMTP & WhatsApp Cloud env vars are absent", async () => {
    delete process.env.SMTP_HOST;
    delete process.env.WHATSAPP_CLOUD_ACCESS_TOKEN;

    const results = await notifyOnNewEnquiry({
      id: "11111111-1111-4111-8111-111111111111",
      full_name: "Test Visitor",
      phone: "+91 9993030065",
      email: null,
      company_name: null,
      service_interest: "AI Automation Services",
      project_budget: null,
      source_page: "/contact",
      message: "Checking notification fallback handling.",
    });

    expect(results).toEqual([
      { channel: "smtp", sent: false, reason: "smtp_not_configured" },
      {
        channel: "whatsapp_cloud",
        sent: false,
        reason: "whatsapp_cloud_not_configured",
      },
    ]);
  });
});
