import { beforeEach, describe, expect, it } from "vitest";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import nextConfig from "../next.config";
import { POST as enquiryPost } from "@/app/api/enquiries/route";
import { POST as authEventPost } from "@/app/api/admin/auth-event/route";
import { POST as mediaPost } from "@/app/api/admin/media/route";
import {
  DELETE as mediaDelete,
  PATCH as mediaPatch,
} from "@/app/api/admin/media/[id]/route";
import { clearRateLimitStore } from "@/lib/security/rate-limit";
import { clearDuplicateEnquiryStore } from "@/lib/security/spam";
import { sanitizeRichContent } from "@/lib/security/sanitize";
import {
  DEFAULT_SERVICE_CATEGORIES,
  DEFAULT_SERVICES,
} from "@/lib/cms/defaults";

function collectSourceFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      results.push(...collectSourceFiles(full));
    } else if (full.endsWith(".ts") || full.endsWith(".tsx")) {
      results.push(full);
    }
  }
  return results;
}

describe("Phase 11 Form & Enquiry API Security + Validation Audit", () => {
  beforeEach(() => {
    clearRateLimitStore();
    clearDuplicateEnquiryStore();
  });

  it("rejects cross-origin enquiry POST requests with 403", async () => {
    const req = new Request("http://localhost:3000/api/enquiries", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        host: "localhost:3000",
        origin: "https://evil-attacker.example",
      },
      body: JSON.stringify({}),
    });
    const res = await enquiryPost(req);
    expect(res.status).toBe(403);
  });

  it("validates required enquiry fields, invalid email, and invalid phone", async () => {
    const req = new Request("http://localhost:3000/api/enquiries", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        host: "localhost:3000",
        origin: "http://localhost:3000",
        "x-forwarded-for": "198.51.100.10",
      },
      body: JSON.stringify({
        full_name: "",
        phone: "123",
        email: "invalid-email",
        message: "hi",
      }),
    });
    const res = await enquiryPost(req);
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.error).toBe("Validation failed");
    expect(json.details).toBeTruthy();
  });

  it("blocks honeypot spam submissions without touching database", async () => {
    const req = new Request("http://localhost:3000/api/enquiries", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        host: "localhost:3000",
        origin: "http://localhost:3000",
        "x-forwarded-for": "198.51.100.11",
      },
      body: JSON.stringify({
        full_name: "Bot Name",
        phone: "+91 9993030065",
        email: "bot@example.com",
        service_interest: "AI Automation Services",
        message: "Automated spam enquiry test message payload.",
        website_hp: "https://spam.example",
      }),
    });
    const res = await enquiryPost(req);
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.details?.website_hp).toBeTruthy();
  });

  it("rejects duplicate enquiry payloads within dedup window with 409 and returns 503 safely without Supabase env", async () => {
    const payload = {
      full_name: "Genuine Visitor",
      phone: "+91 9876543210",
      email: "visitor@example.com",
      service_interest: "AI Automation Services",
      message: "Looking for WhatsApp automation and chatbot setup for our clinic.",
      source_page: "/contact",
    };

    const makeReq = () =>
      new Request("http://localhost:3000/api/enquiries", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          host: "localhost:3000",
          origin: "http://localhost:3000",
          "x-forwarded-for": "198.51.100.12",
        },
        body: JSON.stringify(payload),
      });

    const first = await enquiryPost(makeReq());
    // Without live Supabase env vars in test sandbox, cleanly returns 503 rather than crashing
    expect([201, 503]).toContain(first.status);

    const duplicate = await enquiryPost(makeReq());
    expect(duplicate.status).toBe(409);
  });

  it("enforces sliding-window rate limit after 5 requests from the same IP", async () => {
    for (let i = 0; i < 5; i += 1) {
      const req = new Request("http://localhost:3000/api/enquiries", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          host: "localhost:3000",
          origin: "http://localhost:3000",
          "x-forwarded-for": "198.51.100.99",
        },
        body: JSON.stringify({ full_name: "A" }),
      });
      await enquiryPost(req);
    }

    const sixth = await enquiryPost(
      new Request("http://localhost:3000/api/enquiries", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          host: "localhost:3000",
          origin: "http://localhost:3000",
          "x-forwarded-for": "198.51.100.99",
        },
        body: JSON.stringify({ full_name: "A" }),
      })
    );
    expect(sixth.status).toBe(429);
    expect(sixth.headers.get("Retry-After")).toBeTruthy();
  });
});

describe("Phase 11 CSRF Origin Enforcement, Secret Hygiene & XSS/RLS Audit", () => {
  it("blocks cross-origin mutations on protected Admin API endpoints", async () => {
    const badHeaders = {
      "Content-Type": "application/json",
      host: "www.cgsoft.in",
      origin: "https://attacker.example",
    };

    const authRes = await authEventPost(
      new Request("https://www.cgsoft.in/api/admin/auth-event", {
        method: "POST",
        headers: badHeaders,
        body: JSON.stringify({ event: "logout" }),
      })
    );
    expect(authRes.status).toBe(403);

    const mediaRes = await mediaPost(
      new Request("https://www.cgsoft.in/api/admin/media", {
        method: "POST",
        headers: badHeaders,
      })
    );
    expect(mediaRes.status).toBe(403);

    const patchRes = await mediaPatch(
      new Request("https://www.cgsoft.in/api/admin/media/00000000-0000-0000-0000-000000000001", {
        method: "PATCH",
        headers: badHeaders,
        body: JSON.stringify({ file_name: "new.png" }),
      }),
      { params: Promise.resolve({ id: "00000000-0000-0000-0000-000000000001" }) }
    );
    expect(patchRes.status).toBe(403);

    const deleteRes = await mediaDelete(
      new Request("https://www.cgsoft.in/api/admin/media/00000000-0000-0000-0000-000000000001", {
        method: "DELETE",
        headers: badHeaders,
      }),
      { params: Promise.resolve({ id: "00000000-0000-0000-0000-000000000001" }) }
    );
    expect(deleteRes.status).toBe(403);
  });

  it("ensures service-role and encryption secret references never enter client components", () => {
    const files = collectSourceFiles(resolve(process.cwd(), "src"));
    const clientViolations: string[] = [];

    for (const filePath of files) {
      const content = readFileSync(filePath, "utf8");
      const firstLine = content.trimStart();
      if (firstLine.startsWith('"use client"') || firstLine.startsWith("'use client'")) {
        if (
          content.includes("SUPABASE_SERVICE_ROLE_KEY") ||
          content.includes("SETTINGS_ENCRYPTION_KEY") ||
          content.includes("createSupabaseAdminClient")
        ) {
          clientViolations.push(filePath);
        }
      }
    }

    expect(clientViolations).toEqual([]);
  });

  it("strips dangerous XSS tags, event handlers, and javascript: URIs in rich content", () => {
    const dirty =
      '<p onclick="alert(1)">Hello</p><script>steal()</script><a href="javascript:alert(2)">Click</a><iframe src="https://evil.test"></iframe>';
    const clean = sanitizeRichContent(dirty);
    expect(clean).not.toContain("<script");
    expect(clean).not.toContain("<iframe");
    expect(clean).not.toContain("onclick");
    expect(clean).not.toContain("javascript:");
  });

  it("enables Row Level Security across all Supabase tables in migrations", () => {
    const migrationsDir = resolve(process.cwd(), "supabase/migrations");
    const sql = readdirSync(migrationsDir)
      .filter((f) => f.endsWith(".sql"))
      .map((f) => readFileSync(join(migrationsDir, f), "utf8"))
      .join("\n")
      .toUpperCase();

    const tables = [
      "PROFILES",
      "SITE_SETTINGS",
      "INTEGRATION_SETTINGS",
      "PAGES",
      "PAGE_SECTIONS",
      "SERVICE_CATEGORIES",
      "SERVICES",
      "SERVICE_FEATURES",
      "PORTFOLIOS",
      "TESTIMONIALS",
      "BLOG_POSTS",
      "BLOG_CATEGORIES",
      "BLOG_TAGS",
      "FAQS",
      "ENQUIRIES",
      "ENQUIRY_NOTES",
      "MEDIA",
      "NAVIGATION_MENUS",
      "SEO_METADATA",
      "ACTIVITY_LOGS",
    ];

    for (const table of tables) {
      expect(sql).toMatch(new RegExp(`ENABLE ROW LEVEL SECURITY[\\s\\S]*|ALTER TABLE[\\s\\S]*${table}[\\s\\S]*ENABLE ROW LEVEL SECURITY`));
      expect(sql).toContain(`${table} ENABLE ROW LEVEL SECURITY`);
    }
  });
});

describe("Phase 11 Performance, Routing, Accessibility & Security Headers Audit", () => {
  it("configures Next.js optimizations, AVIF/WebP images, and removes X-Powered-By header", () => {
    expect(nextConfig.poweredByHeader).toBe(false);
    expect(nextConfig.compress).toBe(true);
    expect(nextConfig.images?.formats).toEqual(["image/avif", "image/webp"]);
    expect(nextConfig.experimental?.optimizePackageImports).toContain("lucide-react");
  });

  it("deduplicates public CMS queries with React.cache and provides skip-to-content accessibility", () => {
    const queriesCode = readFileSync(
      resolve(process.cwd(), "src/lib/cms/queries.ts"),
      "utf8"
    );
    expect(queriesCode).toContain('import { cache } from "react"');
    expect(queriesCode).toContain("export const getSiteSettings = cache(");
    expect(queriesCode).toContain("export const getPublishedServices = cache(");

    const publicLayoutCode = readFileSync(
      resolve(process.cwd(), "src/app/(public)/layout.tsx"),
      "utf8"
    );
    expect(publicLayoutCode).toContain('href="#main-content"');
    expect(publicLayoutCode).toContain('<main id="main-content"');

    const proxyCode = readFileSync(
      resolve(process.cwd(), "src/proxy.ts"),
      "utf8"
    );
    expect(proxyCode).toContain("Content-Security-Policy");
    expect(proxyCode).toContain("Strict-Transport-Security");
    expect(proxyCode).toContain("X-Frame-Options");
  });

  it("ships all 7 CGSOFT SOLUTIONS service categories and expected public & admin routes", () => {
    expect(DEFAULT_SERVICE_CATEGORIES).toHaveLength(7);
    expect(DEFAULT_SERVICES).toHaveLength(7);

    const requiredFiles = [
      "src/app/(public)/page.tsx",
      "src/app/(public)/about/page.tsx",
      "src/app/(public)/services/page.tsx",
      "src/app/(public)/services/[slug]/page.tsx",
      "src/app/(public)/portfolio/page.tsx",
      "src/app/(public)/portfolio/[slug]/page.tsx",
      "src/app/(public)/blog/page.tsx",
      "src/app/(public)/blog/[slug]/page.tsx",
      "src/app/(public)/contact/page.tsx",
      "src/app/(public)/faq/page.tsx",
      "src/app/(public)/privacy-policy/page.tsx",
      "src/app/(public)/terms-and-conditions/page.tsx",
      "src/app/(public)/disclaimer/page.tsx",
      "src/app/(public)/refund-policy/page.tsx",
      "src/app/admin/login/page.tsx",
      "src/app/admin/forgot-password/page.tsx",
      "src/app/admin/reset-password/page.tsx",
      "src/app/admin/(dashboard)/page.tsx",
      "src/app/admin/(dashboard)/homepage/page.tsx",
      "src/app/admin/(dashboard)/pages/page.tsx",
      "src/app/admin/(dashboard)/services/page.tsx",
      "src/app/admin/(dashboard)/categories/page.tsx",
      "src/app/admin/(dashboard)/portfolio/page.tsx",
      "src/app/admin/(dashboard)/testimonials/page.tsx",
      "src/app/admin/(dashboard)/blog/page.tsx",
      "src/app/admin/(dashboard)/faqs/page.tsx",
      "src/app/admin/(dashboard)/enquiries/page.tsx",
      "src/app/admin/(dashboard)/leads/page.tsx",
      "src/app/admin/(dashboard)/media/page.tsx",
      "src/app/admin/(dashboard)/menus/page.tsx",
      "src/app/admin/(dashboard)/seo/page.tsx",
      "src/app/admin/(dashboard)/settings/page.tsx",
      "src/app/admin/(dashboard)/users/page.tsx",
      "src/app/admin/(dashboard)/activity-logs/page.tsx",
    ];

    for (const rel of requiredFiles) {
      expect(existsSync(resolve(process.cwd(), rel))).toBe(true);
    }
  });
});
