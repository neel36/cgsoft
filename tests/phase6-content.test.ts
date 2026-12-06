import { describe, expect, it } from "vitest";
import { sanitizeRichContent, parseSafeRichBlocks } from "@/lib/security/sanitize";
import { PORTFOLIO_CATEGORIES, DEFAULT_LEGAL_PAGES } from "@/lib/cms/defaults";
import {
  cmsPageSchema,
  portfolioSchema,
  blogPostSchema,
  testimonialSchema,
  faqSchema,
} from "@/lib/validations/schemas";
import {
  getPublishedPortfolio,
  getPublishedTestimonials,
  getLegalPageByKey,
} from "@/lib/cms/queries";

describe("Phase 6 sanitization and safe rich-text parsing", () => {
  it("strips dangerous HTML tags, inline handlers, and unsafe URIs", () => {
    const dirty = [
      "## Safe Heading",
      "<script>alert('xss')</script>",
      "<iframe src=\"https://evil.example\"></iframe>",
      "<p onclick=\"steal()\">Hello <a href=\"javascript:alert(1)\">click</a></p>",
      "<img src='data:text/html,<script>1</script>' onerror='hack()' />",
    ].join("\n");

    const clean = sanitizeRichContent(dirty);
    expect(clean).not.toContain("<script");
    expect(clean).not.toContain("<iframe");
    expect(clean).not.toContain("onclick=");
    expect(clean).not.toContain("onerror=");
    expect(clean).not.toContain("javascript:");
    expect(clean).not.toContain("data:text/html");
    expect(clean).toContain("## Safe Heading");
  });

  it("parses Markdown headings, unordered/ordered lists, and paragraphs into safe blocks", () => {
    const input = [
      "## Overview",
      "",
      "### Highlights",
      "- First bullet",
      "- Second bullet",
      "",
      "1. Step one",
      "2. Step two",
      "",
      "Closing paragraph.",
    ].join("\n");

    const blocks = parseSafeRichBlocks(input);
    expect(blocks).toEqual([
      { type: "h2", text: "Overview" },
      { type: "h3", text: "Highlights" },
      { type: "ul", items: ["First bullet", "Second bullet"] },
      { type: "ol", items: ["Step one", "Step two"] },
      { type: "p", text: "Closing paragraph." },
    ]);
  });
});

describe("Phase 6 portfolio categories and legal page templates", () => {
  it("exposes all 6 required bilingual portfolio categories", () => {
    expect(PORTFOLIO_CATEGORIES.map((c) => c.en)).toEqual([
      "Website Development",
      "Android App Development",
      "Digital Marketing",
      "AI Automation",
      "Graphic Design",
      "Other Projects",
    ]);
    for (const cat of PORTFOLIO_CATEGORIES) {
      expect(cat.hi.length).toBeGreaterThan(2);
    }
  });

  it("provides all 4 legal page templates marked for review without invented legal promises", async () => {
    const keys = [
      "privacy-policy",
      "terms-and-conditions",
      "disclaimer",
      "refund-policy",
    ] as const;

    for (const key of keys) {
      expect(DEFAULT_LEGAL_PAGES[key]).toBeDefined();
      expect(DEFAULT_LEGAL_PAGES[key].subtitle_en).toContain("Editable template");
      const page = await getLegalPageByKey(key);
      expect(page).not.toBeNull();
      expect(page?.page_key).toBe(key);
      expect(page?.status).toBe("published");
    }
  });

  it("returns empty arrays for unpublished/unconfigured portfolio and testimonials without fake data", async () => {
    const [projects, testimonials] = await Promise.all([
      getPublishedPortfolio(),
      getPublishedTestimonials(),
    ]);
    expect(projects).toEqual([]);
    expect(testimonials).toEqual([]);
  });
});

describe("Phase 6 Zod validation schemas", () => {
  it("validates legal/CMS page payloads via cmsPageSchema", () => {
    const result = cmsPageSchema.safeParse({
      slug: "privacy-policy",
      page_key: "privacy-policy",
      title_en: "Privacy Policy",
      title_hi: "गोपनीयता नीति",
      subtitle_en: "Editable template",
      subtitle_hi: "संपादन योग्य टेम्पलेट",
      content_en: "## 1. Overview\n\nUpdated policy details for CGSOFT SOLUTIONS.",
      content_hi: "## 1. परिचय\n\nCGSOFT SOLUTIONS की अद्यतन गोपनीयता नीति।",
      status: "published",
      display_order: 10,
    });
    expect(result.success).toBe(true);
  });

  it("validates portfolio, blog, testimonial, and FAQ schemas", () => {
    expect(
      portfolioSchema.safeParse({
        slug: "ai-whatsapp-desk",
        title_en: "WhatsApp Lead Desk",
        title_hi: "व्हाट्सएप लीड डेस्क",
        summary_en: "Automated enquiry routing workflow for local business teams.",
        summary_hi: "स्थानीय व्यवसाय टीमों के लिए स्वचालित पूछताछ वर्कफ़्लो।",
        description_en: "## Overview\n\nDetailed genuine implementation notes for the project.",
        description_hi: "## अवलोकन\n\nपरियोजना के लिए विस्तृत वास्तविक विवरण।",
        category_en: "AI Automation",
        category_hi: "एआई ऑटोमेशन",
        tech_stack: ["Next.js", "Supabase"],
        gallery_urls: ["https://www.cgsoft.in/images/sample.png"],
        is_featured: true,
        is_published: false,
        display_order: 1,
      }).success
    ).toBe(true);

    expect(
      blogPostSchema.safeParse({
        slug: "ai-automation-guide",
        title_en: "Getting Started with AI Automation",
        title_hi: "एआई ऑटोमेशन की शुरुआत",
        excerpt_en: "Practical steps to automate customer support and lead tracking.",
        excerpt_hi: "ग्राहक सहायता और लीड ट्रैकिंग को स्वचालित करने के व्यावहारिक कदम।",
        content_en: "## Why Automation Matters\n\nConsistent follow-ups save team hours every week.",
        content_hi: "## ऑटोमेशन क्यों महत्वपूर्ण है\n\nनियमित फॉलो-अप हर सप्ताह समय बचाते हैं।",
        category_en: "AI Automation",
        category_hi: "एआई ऑटोमेशन",
        tags: ["AI", "WhatsApp"],
        published_at: "2026-12-01",
      }).success
    ).toBe(true);

    expect(
      testimonialSchema.safeParse({
        client_name: "Verified Client",
        client_role_en: "Founder",
        company_name: "Sample Business",
        quote_en: "Clear communication and reliable technical delivery.",
        rating: 5,
        is_published: true,
        display_order: 1,
      }).success
    ).toBe(true);

    expect(
      faqSchema.safeParse({
        question_en: "Do you offer ongoing website maintenance?",
        question_hi: "क्या आप वेबसाइट रखरखाव प्रदान करते हैं?",
        answer_en: "Yes, we provide scheduled updates, backups, and support plans.",
        answer_hi: "हाँ, हम नियमित अपडेट, बैकअप और सहायता योजनाएं प्रदान करते हैं।",
        category: "general",
        display_order: 1,
        is_published: true,
      }).success
    ).toBe(true);
  });
});
