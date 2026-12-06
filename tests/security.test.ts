import { beforeEach, describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { checkRateLimit, clearRateLimitStore } from "@/lib/security/rate-limit";
import { isOriginAllowed } from "@/lib/security/cors";
import { slugify, truncateText } from "@/lib/utils/format";

describe("Phase 2 security utilities", () => {
  beforeEach(() => {
    clearRateLimitStore();
  });

  it("enforces sliding-window rate limits", () => {
    for (let i = 0; i < 3; i += 1) {
      const res = checkRateLimit("ip:1.2.3.4", 3, 60_000);
      expect(res.allowed).toBe(true);
    }
    const blocked = checkRateLimit("ip:1.2.3.4", 3, 60_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThanOrEqual(1);
  });

  it("allows configured site origin and rejects untrusted cross-origin requests", () => {
    const trusted = new Request("https://www.cgsoft.in/api/enquiries", {
      method: "POST",
      headers: { origin: "https://www.cgsoft.in", host: "www.cgsoft.in" },
    });
    expect(isOriginAllowed(trusted)).toBe(true);

    const untrusted = new Request("https://www.cgsoft.in/api/enquiries", {
      method: "POST",
      headers: { origin: "https://evil.example.com", host: "www.cgsoft.in" },
    });
    expect(isOriginAllowed(untrusted)).toBe(false);
  });

  it("formats slugs and truncated text cleanly", () => {
    expect(slugify("AI Automation & Growth!")).toBe("ai-automation-growth");
    expect(truncateText("Hello World", 8)).toBe("Hello...");
  });

  it("verifies all 19 Phase 2 tables exist across SQL migrations with RLS enabled", () => {
    const sql1 = readFileSync(
      resolve(process.cwd(), "supabase/migrations/202612050001_initial_schema.sql"),
      "utf8"
    );
    const sql3 = readFileSync(
      resolve(process.cwd(), "supabase/migrations/202612050003_phase2_complete_schema.sql"),
      "utf8"
    );
    const combined = `${sql1}\n${sql3}`;

    const expectedTables = [
      "profiles",
      "site_settings",
      "pages",
      "page_sections",
      "service_categories",
      "services",
      "service_features",
      "portfolios",
      "testimonials",
      "blog_posts",
      "blog_categories",
      "blog_tags",
      "faqs",
      "enquiries",
      "enquiry_notes",
      "media",
      "navigation_menus",
      "seo_metadata",
      "activity_logs",
    ];

    for (const table of expectedTables) {
      expect(combined).toContain(`CREATE TABLE IF NOT EXISTS public.${table}`);
      expect(combined).toContain(`ALTER TABLE public.${table} ENABLE ROW LEVEL SECURITY`);
    }
  });
});
