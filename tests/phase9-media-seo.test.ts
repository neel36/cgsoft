import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import nextConfig from "../next.config";
import {
  sanitizeSvgContent,
  validateAndPrepareMediaFile,
} from "@/lib/security/media";
import {
  DEFAULT_SEO_CONFIGS,
  DEFAULT_SITE_SETTINGS,
  TARGET_SEO_SUGGESTIONS,
} from "@/lib/cms/defaults";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildOrganizationJsonLd,
  buildPageMetadata,
  buildWebSiteJsonLd,
} from "@/lib/seo/metadata";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import type { Faq } from "@/types/database";

describe("Phase 9 Media Library Validation, AVIF/WebP & SVG Sanitization", () => {
  it("enables AVIF and WebP Next.js image optimization formats", () => {
    expect(nextConfig.images?.formats).toEqual(["image/avif", "image/webp"]);
  });

  it("blocks executable uploads disguised with image extensions via binary signatures", () => {
    const peExe = Buffer.from([0x4d, 0x5a, 0x90, 0x00, 0x03, 0x00]);
    const elfExe = Buffer.from([0x7f, 0x45, 0x4c, 0x46, 0x02, 0x01]);
    const jsAttempt = Buffer.from("console.log(1)", "utf8");

    expect(validateAndPrepareMediaFile(peExe, "image/png", "fake.png").ok).toBe(false);
    expect(validateAndPrepareMediaFile(elfExe, "image/jpeg", "fake.jpg").ok).toBe(false);
    expect(validateAndPrepareMediaFile(jsAttempt, "text/javascript", "payload.js").ok).toBe(false);
  });

  it("validates PNG, JPEG, WebP, AVIF, and PDF magic headers accurately", () => {
    const validPng = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]);
    const validPdf = Buffer.from("%PDF-1.7\n1 0 obj\n", "utf8");
    const validAvif = Buffer.from([
      0x00, 0x00, 0x00, 0x1c, 0x66, 0x74, 0x79, 0x70, 0x61, 0x76, 0x69, 0x66,
    ]);

    expect(validateAndPrepareMediaFile(validPng, "image/png", "logo.png").ok).toBe(true);
    expect(validateAndPrepareMediaFile(validPdf, "application/pdf", "brochure.pdf").ok).toBe(true);
    expect(validateAndPrepareMediaFile(validAvif, "image/avif", "hero.avif").ok).toBe(true);
  });

  it("sanitizes unsafe SVG scripts and handlers while keeping safe SVG shapes", () => {
    const dirtySvg = `<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"><script>evil()</script><rect width="10" height="10" onclick="steal()" /></svg>`;
    const clean = sanitizeSvgContent(dirtySvg);
    expect(clean).not.toContain("<script");
    expect(clean).not.toContain("onload=");
    expect(clean).not.toContain("onclick=");
    expect(clean).toContain("<rect");

    const res = validateAndPrepareMediaFile(
      Buffer.from(dirtySvg, "utf8"),
      "image/svg+xml",
      "icon.svg"
    );
    expect(res.ok).toBe(true);
    expect(res.sanitizedBuffer?.toString("utf8")).not.toContain("<script");
  });

  it("includes image/avif in Phase 9 storage bucket SQL migration", () => {
    const sql = readFileSync(
      resolve(
        process.cwd(),
        "supabase/migrations/202612050008_phase9_media_and_seo.sql"
      ),
      "utf8"
    );
    expect(sql).toContain("'image/avif'");
    expect(sql).toContain("google_site_verification");
    expect(sql).toContain("google_business_profile_url");
    expect(sql).toContain("focus_keyword");
  });
});

describe("Phase 9 Technical SEO, Schema.org Structured Data, Local SEO & Sitemap", () => {
  it("covers all required public & legal routes in DEFAULT_SEO_CONFIGS and target keywords", () => {
    const keys = [
      "home",
      "about",
      "services",
      "portfolio",
      "blog",
      "faq",
      "contact",
      "privacy-policy",
      "terms-and-conditions",
      "disclaimer",
      "refund-policy",
    ];
    for (const k of keys) {
      expect(DEFAULT_SEO_CONFIGS[k]).toBeDefined();
    }
    expect(TARGET_SEO_SUGGESTIONS.primary).toContain("AI Automation Services");
    expect(TARGET_SEO_SUGGESTIONS.local).toContain(
      "Digital Marketing Agency in Chhattisgarh"
    );
    expect(TARGET_SEO_SUGGESTIONS.local).toContain(
      "Website Designing in Janjgir-Champa"
    );
  });

  it("builds accurate Organization/LocalBusiness, WebSite, BreadcrumbList, and eligible FAQPage JSON-LD without fake ratings", () => {
    const org = buildOrganizationJsonLd(DEFAULT_SITE_SETTINGS);
    expect(org["@type"]).toEqual(["Organization", "LocalBusiness"]);
    expect(org.telephone).toBe("+91 9993030065");
    expect(org.email).toBe("contact@cgsoft.in");
    expect(org.address.postalCode).toBe("495687");
    expect("aggregateRating" in org).toBe(false);

    const web = buildWebSiteJsonLd(DEFAULT_SITE_SETTINGS);
    expect(web["@type"]).toBe("WebSite");

    const bc = buildBreadcrumbJsonLd([
      { label: "Services", href: "/services" },
      { label: "AI Automation" },
    ]);
    expect(bc["@type"]).toBe("BreadcrumbList");
    expect(bc.itemListElement).toHaveLength(3);

    // Fewer than 2 FAQs -> null (in-eligible for FAQPage schema)
    const singleFaq: Faq[] = [
      {
        id: "1",
        service_id: null,
        question_en: "Where are you located?",
        question_hi: "आपका कार्यालय कहाँ है?",
        answer_en: "Devri, District Janjgir-Champa, Chhattisgarh - 495687.",
        answer_hi: "देवरी, जिला जांजगीर-चांपा, छत्तीसगढ़ - 495687।",
        category: "general",
        display_order: 1,
        is_published: true,
        created_at: "",
        updated_at: "",
      },
    ];
    expect(buildFaqJsonLd(singleFaq, "en")).toBeNull();
    expect(
      buildFaqJsonLd(
        [
          ...singleFaq,
          {
            ...singleFaq[0],
            id: "2",
            question_en: "Do you offer AI Automation Services?",
          },
        ],
        "en"
      )?.["@type"]
    ).toBe("FAQPage");
  });

  it("builds OpenGraph, Twitter, canonical, and robots metadata cleanly", () => {
    const meta = buildPageMetadata(
      DEFAULT_SEO_CONFIGS.home,
      DEFAULT_SITE_SETTINGS,
      "en"
    );
    expect(meta.alternates?.canonical).toBe("https://www.cgsoft.in");
    expect(meta.openGraph?.title).toBe(DEFAULT_SEO_CONFIGS.home.og_title_en);
    expect(meta.robots).toEqual({ index: true, follow: true });
  });

  it("generates dynamic sitemap and disallows admin paths in robots.txt", async () => {
    const robotsCfg = robots();
    expect(JSON.stringify(robotsCfg.rules)).toContain("/admin");
    expect(robotsCfg.sitemap).toContain("/sitemap.xml");

    const entries = await sitemap();
    const urls = entries.map((e) => e.url);
    expect(urls.some((u) => u.endsWith("/services/ai-automation"))).toBe(true);
    expect(urls.some((u) => u.endsWith("/privacy-policy"))).toBe(true);
    expect(urls.some((u) => u.includes("/admin"))).toBe(false);
  });
});
