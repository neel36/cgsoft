import { describe, expect, it } from "vitest";
import {
  blogPostSchema,
  enquirySubmissionSchema,
  leadSchema,
  serviceSchema,
} from "@/lib/validations/schemas";

describe("Zod validation schemas", () => {
  it("accepts a valid enquiry submission (including optional email)", () => {
    const result = enquirySubmissionSchema.safeParse({
      full_name: "Aarav Sharma",
      email: "",
      phone: "+91 9876543210",
      service_interest: "AI Automation Services",
      message: "Looking for AI Automation for our customer enquiries.",
      preferred_contact_method: "whatsapp",
      locale: "en",
      source_page: "/contact",
      website_hp: "",
    });
    expect(result.success).toBe(true);
  });

  it("rejects spam honeypot submissions", () => {
    const result = enquirySubmissionSchema.safeParse({
      full_name: "Bot",
      email: "bot@example.com",
      phone: "9876543210",
      service_interest: "AI Automation Services",
      message: "Buy cheap links now please visit.",
      website_hp: "http://spam.example",
    });
    expect(result.success).toBe(false);
  });

  it("validates service pricing nullable behavior", () => {
    const result = serviceSchema.safeParse({
      slug: "ai-automation",
      title_en: "AI Automation",
      title_hi: "एआई ऑटोमेशन",
      short_description_en: "Workflow automation for growing teams.",
      short_description_hi: "बढ़ती टीमों के लिए वर्कफ़्लो ऑटोमेशन।",
      full_description_en: "End-to-end workflow automation and AI integration.",
      full_description_hi: "संपूर्ण वर्कफ़्लो ऑटोमेशन और एआई इंटीग्रेशन।",
      price_amount: "",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.price_amount).toBeNull();
    }
  });

  it("rejects invalid slug formatting in blog posts", () => {
    const result = blogPostSchema.safeParse({
      slug: "Invalid Slug With Spaces!",
      title_en: "Test Title",
      title_hi: "टेस्ट शीर्षक",
      excerpt_en: "Short excerpt here for testing.",
      excerpt_hi: "परीक्षण के लिए संक्षिप्त विवरण।",
      content_en: "Longer article content for validation purposes here.",
      content_hi: "सत्यापन के लिए पर्याप्त लंबा लेख सामग्री यहाँ दर्ज है।",
      category_en: "Technology",
      category_hi: "प्रौद्योगिकी",
    });
    expect(result.success).toBe(false);
  });

  it("validates CRM lead stages and priorities", () => {
    const result = leadSchema.safeParse({
      full_name: "Priya Verma",
      phone: "+91 9993030065",
      stage: "qualified",
      priority: "high",
      source: "whatsapp",
    });
    expect(result.success).toBe(true);
  });
});
