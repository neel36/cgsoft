import { z } from "zod";

export const localeSchema = z.enum(["en", "hi"]);
export const themeSchema = z.enum(["system", "light", "dark"]);

const optionalUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) => {
      if (!val) return true;
      if (val.startsWith("/")) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
      } catch {
        return false;
      }
    },
    { message: "Must be a valid http(s) URL or relative path" }
  )
  .nullable()
  .optional();

export const slugSchema = z
  .string()
  .trim()
  .min(2, "Slug must be at least 2 characters")
  .max(120, "Slug is too long")
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens only");

export const ENQUIRY_STATUS_VALUES = [
  "new",
  "contacted",
  "interested",
  "quotation_sent",
  "negotiation",
  "confirmed",
  "in_progress",
  "completed",
  "cancelled",
] as const;

export const FOLLOW_UP_STATUS_VALUES = [
  "none",
  "pending",
  "completed",
  "rescheduled",
] as const;

export const enquirySubmissionSchema = z
  .object({
    full_name: z.string().trim().min(2, "Full name must be at least 2 characters").max(120),
    email: z
      .string()
      .trim()
      .email("Please enter a valid email address")
      .max(180)
      .optional()
      .or(z.literal("")),
    phone: z
      .string()
      .trim()
      .min(7, "Please enter a valid phone or WhatsApp number")
      .max(25)
      .regex(/^[+\d\s()-]{7,25}$/, "Invalid phone number format"),
    company_name: z.string().trim().max(150).optional().or(z.literal("")),
    service_id: z.string().uuid().optional().or(z.literal("")),
    service_interest: z.string().trim().max(160).optional().or(z.literal("")),
    project_budget: z.string().trim().max(100).optional().or(z.literal("")),
    subject: z.string().trim().max(180).optional().or(z.literal("")),
    message: z
      .string()
      .trim()
      .min(10, "Please describe your requirement (at least 10 characters)")
      .max(4000),
    preferred_contact_method: z.enum(["whatsapp", "phone", "email"]).default("whatsapp"),
    locale: localeSchema.default("en"),
    source_page: z.string().trim().max(150).default("/contact"),
    website_hp: z.string().max(0, "Spam check failed").optional().or(z.literal("")),
    captcha_token: z.string().trim().max(2048).optional().or(z.literal("")),
  })
  .superRefine((val, ctx) => {
    if (!val.service_id && (!val.service_interest || val.service_interest.trim().length < 2)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Please select or specify an interested service",
        path: ["service_id"],
      });
    }
  });

export const enquiryUpdateSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(ENQUIRY_STATUS_VALUES),
  admin_notes: z.string().trim().max(4000).nullable().optional(),
  follow_up_at: z.string().nullable().optional().or(z.literal("")),
  follow_up_status: z.enum(FOLLOW_UP_STATUS_VALUES).optional(),
});

export const enquiryNoteSchema = z.object({
  id: z.string().uuid().optional(),
  enquiry_id: z.string().uuid(),
  note: z.string().trim().min(2, "Note cannot be empty").max(4000),
  note_type: z
    .enum(["internal", "call", "whatsapp", "email", "status_change"])
    .default("internal"),
});

export const enquiryFollowUpSchema = z.object({
  enquiry_id: z.string().uuid(),
  follow_up_at: z.string().nullable().optional().or(z.literal("")),
  follow_up_status: z.enum(FOLLOW_UP_STATUS_VALUES),
});

export const whatsappTrackingSchema = z.object({
  source_page: z.string().trim().min(1).max(160),
  context: z.string().trim().max(100).default("cta"),
  service_slug: z.string().trim().max(120).optional().or(z.literal("")),
});

export const leadSchema = z.object({
  id: z.string().uuid().optional(),
  enquiry_id: z.string().uuid().nullable().optional(),
  full_name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(180).nullable().optional().or(z.literal("")),
  phone: z.string().trim().min(7).max(25),
  company_name: z.string().trim().max(150).nullable().optional(),
  service_id: z.string().uuid().nullable().optional().or(z.literal("")),
  service_interest: z.string().trim().max(160).nullable().optional(),
  stage: z.enum(["new", "contacted", "qualified", "proposal_sent", "won", "lost"]).default("new"),
  priority: z.enum(["low", "medium", "high"]).default("medium"),
  estimated_value: z.coerce.number().nonnegative().nullable().optional(),
  currency: z.string().trim().min(3).max(6).default("INR"),
  source: z.enum(["website", "whatsapp", "phone", "referral", "social", "other"]).default("website"),
  next_follow_up_at: z.string().nullable().optional().or(z.literal("")),
  notes: z.string().trim().max(5000).nullable().optional(),
});

export const leadActivitySchema = z.object({
  lead_id: z.string().uuid(),
  activity_type: z.enum(["note", "stage_change", "call", "whatsapp", "email", "meeting"]).default("note"),
  summary: z.string().trim().min(2, "Activity summary is required").max(2000),
});

export const serviceCategorySchema = z.object({
  id: z.string().uuid().optional(),
  slug: slugSchema,
  name_en: z.string().trim().min(2).max(160),
  name_hi: z.string().trim().min(2).max(160),
  description_en: z.string().trim().max(500).nullable().optional(),
  description_hi: z.string().trim().max(500).nullable().optional(),
  icon_name: z.string().trim().min(1).max(60).default("Sparkles"),
  is_primary_focus: z.boolean().default(false),
  is_featured: z.boolean().default(false),
  display_order: z.coerce.number().int().min(0).max(999).default(0),
  status: z.enum(["draft", "published", "archived"]).default("published"),
});

export const serviceSchema = z.object({
  id: z.string().uuid().optional(),
  slug: slugSchema,
  category_id: z.string().uuid().nullable().optional().or(z.literal("")),
  display_order: z.coerce.number().int().min(0).max(999).default(0),
  is_primary_focus: z.boolean().default(false),
  is_featured: z.boolean().default(false),
  is_published: z.boolean().default(true),
  icon_name: z.string().trim().min(1).max(60).default("Sparkles"),
  title_en: z.string().trim().min(2).max(160),
  title_hi: z.string().trim().min(2).max(160),
  short_description_en: z.string().trim().min(10).max(500),
  short_description_hi: z.string().trim().min(10).max(500),
  full_description_en: z.string().trim().min(20).max(8000),
  full_description_hi: z.string().trim().min(20).max(8000),
  features_en: z.array(z.string().trim().min(1)).default([]),
  features_hi: z.array(z.string().trim().min(1)).default([]),
  benefits_en: z.array(z.string().trim().min(1)).default([]),
  benefits_hi: z.array(z.string().trim().min(1)).default([]),
  sub_services_en: z.array(z.string().trim().min(1)).default([]),
  sub_services_hi: z.array(z.string().trim().min(1)).default([]),
  deliverables_en: z.array(z.string().trim().min(1)).default([]),
  deliverables_hi: z.array(z.string().trim().min(1)).default([]),
  pricing_mode: z
    .enum(["fixed", "starting", "custom_quotation", "contact_for_pricing"])
    .default("contact_for_pricing"),
  price_amount: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? null : Number(v)),
    z.number().nonnegative().nullable()
  ),
  price_currency: z.string().trim().min(3).max(6).default("INR"),
  price_unit_en: z.string().trim().max(60).nullable().optional(),
  price_unit_hi: z.string().trim().max(60).nullable().optional(),
  price_label_en: z.string().trim().max(80).nullable().optional(),
  price_label_hi: z.string().trim().max(80).nullable().optional(),
  cover_image_url: optionalUrlSchema,
  seo_title_en: z.string().trim().max(160).nullable().optional(),
  seo_title_hi: z.string().trim().max(160).nullable().optional(),
  seo_description_en: z.string().trim().max(320).nullable().optional(),
  seo_description_hi: z.string().trim().max(320).nullable().optional(),
  seo_keywords: z.string().trim().max(500).nullable().optional(),
});

export const portfolioSchema = z.object({
  id: z.string().uuid().optional(),
  slug: slugSchema,
  service_id: z.string().uuid().nullable().optional().or(z.literal("")),
  title_en: z.string().trim().min(2).max(180),
  title_hi: z.string().trim().min(2).max(180),
  summary_en: z.string().trim().min(10).max(600),
  summary_hi: z.string().trim().min(10).max(600),
  description_en: z.string().trim().min(20).max(12000),
  description_hi: z.string().trim().min(20).max(12000),
  client_name: z.string().trim().max(150).nullable().optional(),
  category_en: z.string().trim().min(2).max(120),
  category_hi: z.string().trim().min(2).max(120),
  tech_stack: z.array(z.string().trim().min(1)).default([]),
  project_url: optionalUrlSchema,
  cover_image_url: optionalUrlSchema,
  gallery_urls: z.array(z.string().trim().min(1)).default([]),
  completion_date: z.string().nullable().optional().or(z.literal("")),
  is_featured: z.boolean().default(false),
  is_published: z.boolean().default(false),
  display_order: z.coerce.number().int().min(0).max(999).default(0),
  seo_title_en: z.string().trim().max(160).nullable().optional(),
  seo_title_hi: z.string().trim().max(160).nullable().optional(),
  seo_description_en: z.string().trim().max(320).nullable().optional(),
  seo_description_hi: z.string().trim().max(320).nullable().optional(),
});

export const blogPostSchema = z.object({
  id: z.string().uuid().optional(),
  slug: slugSchema,
  title_en: z.string().trim().min(3).max(200),
  title_hi: z.string().trim().min(3).max(200),
  excerpt_en: z.string().trim().min(10).max(600),
  excerpt_hi: z.string().trim().min(10).max(600),
  content_en: z.string().trim().min(30).max(50000),
  content_hi: z.string().trim().min(30).max(50000),
  category_en: z.string().trim().min(2).max(100),
  category_hi: z.string().trim().min(2).max(100),
  tags: z.array(z.string().trim().min(1)).default([]),
  cover_image_url: optionalUrlSchema,
  author_name: z.string().trim().min(2).max(120).default("CGSOFT SOLUTIONS"),
  reading_time_minutes: z.coerce.number().int().min(1).max(60).default(3),
  is_published: z.boolean().default(false),
  published_at: z.string().nullable().optional().or(z.literal("")),
  seo_title_en: z.string().trim().max(160).nullable().optional(),
  seo_title_hi: z.string().trim().max(160).nullable().optional(),
  seo_description_en: z.string().trim().max(320).nullable().optional(),
  seo_description_hi: z.string().trim().max(320).nullable().optional(),
  seo_keywords: z.string().trim().max(500).nullable().optional(),
});

export const testimonialSchema = z.object({
  id: z.string().uuid().optional(),
  client_name: z.string().trim().min(2).max(120),
  client_role_en: z.string().trim().max(120).nullable().optional(),
  client_role_hi: z.string().trim().max(120).nullable().optional(),
  company_name: z.string().trim().max(150).nullable().optional(),
  quote_en: z.string().trim().min(10).max(1500),
  quote_hi: z.string().trim().max(1500).nullable().optional(),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  avatar_url: optionalUrlSchema,
  service_id: z.string().uuid().nullable().optional().or(z.literal("")),
  is_published: z.boolean().default(false),
  display_order: z.coerce.number().int().min(0).max(999).default(0),
});

export const faqSchema = z.object({
  id: z.string().uuid().optional(),
  service_id: z.string().uuid().nullable().optional().or(z.literal("")),
  question_en: z.string().trim().min(5).max(300),
  question_hi: z.string().trim().min(5).max(300),
  answer_en: z.string().trim().min(10).max(4000),
  answer_hi: z.string().trim().min(10).max(4000),
  category: z.string().trim().min(2).max(80).default("general"),
  display_order: z.coerce.number().int().min(0).max(999).default(0),
  is_published: z.boolean().default(true),
});

export const cmsPageSchema = z.object({
  id: z.string().uuid().optional(),
  slug: slugSchema,
  page_key: slugSchema,
  title_en: z.string().trim().min(2).max(200),
  title_hi: z.string().trim().min(2).max(200),
  subtitle_en: z.string().trim().max(400).nullable().optional(),
  subtitle_hi: z.string().trim().max(400).nullable().optional(),
  content_en: z.string().trim().min(10).max(50000),
  content_hi: z.string().trim().min(10).max(50000),
  featured_image_url: optionalUrlSchema,
  seo_title_en: z.string().trim().max(160).nullable().optional(),
  seo_title_hi: z.string().trim().max(160).nullable().optional(),
  seo_description_en: z.string().trim().max(320).nullable().optional(),
  seo_description_hi: z.string().trim().max(320).nullable().optional(),
  seo_keywords: z.string().trim().max(500).nullable().optional(),
  status: z.enum(["draft", "published", "archived"]).default("published"),
  is_system: z.boolean().optional(),
  display_order: z.coerce.number().int().min(0).max(999).default(0),
});

export const seoConfigSchema = z.object({
  id: z.string().uuid().optional(),
  page_key: z.string().trim().min(2).max(60),
  route_path: z.string().trim().min(1).max(120),
  title_en: z.string().trim().min(3).max(160),
  title_hi: z.string().trim().min(3).max(160),
  description_en: z.string().trim().min(10).max(320),
  description_hi: z.string().trim().min(10).max(320),
  keywords: z.string().trim().max(500).nullable().optional(),
  focus_keyword: z.string().trim().max(160).nullable().optional(),
  og_title_en: z.string().trim().max(160).nullable().optional(),
  og_title_hi: z.string().trim().max(160).nullable().optional(),
  og_description_en: z.string().trim().max(320).nullable().optional(),
  og_description_hi: z.string().trim().max(320).nullable().optional(),
  og_image_url: optionalUrlSchema,
  canonical_url: optionalUrlSchema,
  no_index: z.boolean().default(false),
});

export const siteSettingsSchema = z.object({
  business_name: z.string().trim().min(2).max(160),
  business_type: z.string().trim().min(2).max(160),
  tagline_en: z.string().trim().min(2).max(200),
  tagline_hi: z.string().trim().min(2).max(200),
  brand_positioning_en: z.string().trim().min(2).max(200),
  brand_positioning_hi: z.string().trim().min(2).max(200),
  intro_en: z.string().trim().min(20).max(2000),
  intro_hi: z.string().trim().min(20).max(2000),
  website_url: z.string().trim().url(),
  email: z.string().trim().email(),
  phone: z.string().trim().min(7).max(30),
  whatsapp_number: z.string().trim().min(7).max(30),
  address_line1_en: z.string().trim().min(2).max(200),
  address_line2_en: z.string().trim().max(200).default(""),
  city_en: z.string().trim().min(2).max(100),
  state_en: z.string().trim().min(2).max(100),
  postal_code: z.string().trim().min(3).max(20),
  country_en: z.string().trim().min(2).max(100),
  address_line1_hi: z.string().trim().min(2).max(200),
  address_line2_hi: z.string().trim().max(200).default(""),
  city_hi: z.string().trim().min(2).max(100),
  state_hi: z.string().trim().min(2).max(100),
  country_hi: z.string().trim().min(2).max(100),
  hero_badge_en: z.string().trim().min(2).max(160),
  hero_badge_hi: z.string().trim().min(2).max(160),
  hero_title_en: z.string().trim().min(3).max(220),
  hero_title_hi: z.string().trim().min(3).max(220),
  hero_subtitle_en: z.string().trim().min(10).max(600),
  hero_subtitle_hi: z.string().trim().min(10).max(600),
  hero_image_url: optionalUrlSchema,
  hero_cta_primary_en: z.string().trim().min(2).max(80),
  hero_cta_primary_hi: z.string().trim().min(2).max(80),
  hero_cta_primary_href: z.string().trim().max(200).optional(),
  hero_cta_secondary_en: z.string().trim().min(2).max(80),
  hero_cta_secondary_hi: z.string().trim().min(2).max(80),
  hero_cta_secondary_href: z.string().trim().max(200).optional(),
  about_title_en: z.string().trim().min(3).max(220),
  about_title_hi: z.string().trim().min(3).max(220),
  about_body_en: z.string().trim().min(20).max(4000),
  about_body_hi: z.string().trim().min(20).max(4000),
  mission_en: z.string().trim().min(10).max(1000),
  mission_hi: z.string().trim().min(10).max(1000),
  vision_en: z.string().trim().min(10).max(1000),
  vision_hi: z.string().trim().min(10).max(1000),
  about_approach_en: z.string().trim().max(2000).optional().or(z.literal("")),
  about_approach_hi: z.string().trim().max(2000).optional().or(z.literal("")),
  about_expertise_en: z.string().trim().max(2000).optional().or(z.literal("")),
  about_expertise_hi: z.string().trim().max(2000).optional().or(z.literal("")),
  about_why_us_en: z.string().trim().max(2000).optional().or(z.literal("")),
  about_why_us_hi: z.string().trim().max(2000).optional().or(z.literal("")),
  about_tech_en: z.string().trim().max(2000).optional().or(z.literal("")),
  about_tech_hi: z.string().trim().max(2000).optional().or(z.literal("")),
  cta_title_en: z.string().trim().min(3).max(220),
  cta_title_hi: z.string().trim().min(3).max(220),
  cta_subtitle_en: z.string().trim().min(10).max(500),
  cta_subtitle_hi: z.string().trim().min(10).max(500),
  business_hours_en: z.string().trim().max(200).optional().or(z.literal("")),
  business_hours_hi: z.string().trim().max(200).optional().or(z.literal("")),
  google_maps_embed_url: optionalUrlSchema,
  google_maps_directions_url: optionalUrlSchema,
  google_site_verification: z.string().trim().max(160).nullable().optional(),
  google_business_profile_url: optionalUrlSchema,
  primary_color: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, "Must be a 6-digit hex color")
    .default("#2563EB"),
  secondary_color: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, "Must be a 6-digit hex color")
    .default("#6D28D9"),
  accent_color: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, "Must be a 6-digit hex color")
    .default("#22D3EE"),
  ga4_measurement_id: z
    .string()
    .trim()
    .regex(/^$|^G-[A-Z0-9]+$/i, "Must match GA4 Measurement ID format (G-XXXXXXXXXX)")
    .nullable()
    .optional(),
  other_analytics_id: z.string().trim().max(120).nullable().optional(),
  working_days_en: z.string().trim().max(120).optional().or(z.literal("")),
  working_days_hi: z.string().trim().max(120).optional().or(z.literal("")),
  opening_time: z.string().trim().max(40).optional().or(z.literal("")),
  closing_time: z.string().trim().max(40).optional().or(z.literal("")),
  weekly_off_en: z.string().trim().max(80).optional().or(z.literal("")),
  weekly_off_hi: z.string().trim().max(80).optional().or(z.literal("")),
  holiday_notice_en: z.string().trim().max(300).nullable().optional(),
  holiday_notice_hi: z.string().trim().max(300).nullable().optional(),
  cookie_notice_enabled: z.boolean().default(true),
  cookie_notice_message_en: z.string().trim().max(500).nullable().optional(),
  cookie_notice_message_hi: z.string().trim().max(500).nullable().optional(),
  footer_description_en: z.string().trim().max(1000).optional().or(z.literal("")),
  footer_description_hi: z.string().trim().max(1000).optional().or(z.literal("")),
  copyright_text_en: z.string().trim().max(200).optional().or(z.literal("")),
  copyright_text_hi: z.string().trim().max(200).optional().or(z.literal("")),
  logo_url: optionalUrlSchema,
  favicon_url: optionalUrlSchema,
  social_links: z
    .object({
      facebook: z.string().trim().optional().or(z.literal("")),
      instagram: z.string().trim().optional().or(z.literal("")),
      linkedin: z.string().trim().optional().or(z.literal("")),
      youtube: z.string().trim().optional().or(z.literal("")),
      x: z.string().trim().optional().or(z.literal("")),
      github: z.string().trim().optional().or(z.literal("")),
    })
    .default({}),
  default_theme: themeSchema.default("system"),
  default_locale: localeSchema.default("en"),
  show_hero_section: z.boolean().default(true),
  show_services_section: z.boolean().default(true),
  show_why_choose_section: z.boolean().default(true),
  show_about_section: z.boolean().default(true),
  show_process_section: z.boolean().default(true),
  show_portfolio_section: z.boolean().default(true),
  show_testimonials_section: z.boolean().default(true),
  show_blog_section: z.boolean().default(true),
  show_faq_section: z.boolean().default(true),
  show_cta_section: z.boolean().default(true),
  section_order: z
    .array(
      z.enum([
        "hero",
        "services",
        "why_choose",
        "about",
        "process",
        "portfolio",
        "testimonials",
        "blog",
        "faq",
        "cta",
      ])
    )
    .optional(),
  whatsapp_enabled: z.boolean().default(true),
  whatsapp_default_message_en: z.string().trim().min(2).max(500),
  whatsapp_default_message_hi: z.string().trim().min(2).max(500),
});

export const navigationMenuSchema = z.object({
  id: z.string().uuid().optional(),
  menu_location: z.enum([
    "header",
    "footer_services",
    "footer_company",
    "footer_legal",
  ]),
  parent_id: z.string().uuid().nullable().optional().or(z.literal("")),
  label_en: z.string().trim().min(1, "English label is required").max(80),
  label_hi: z.string().trim().min(1, "Hindi label is required").max(80),
  href: z
    .string()
    .trim()
    .min(1, "Destination URL or path is required")
    .max(300)
    .refine(
      (val) =>
        val.startsWith("/") ||
        val.startsWith("#") ||
        val.startsWith("https://") ||
        val.startsWith("http://"),
      { message: "Link must start with /, #, http://, or https://" }
    ),
  open_in_new_tab: z.boolean().default(false),
  display_order: z.coerce.number().int().min(0).max(999).default(0),
  status: z.enum(["draft", "published", "archived"]).default("published"),
});

export const adminUserUpdateSchema = z.object({
  id: z.string().uuid(),
  full_name: z.string().trim().min(2).max(120),
  role: z.enum(["owner", "super_admin", "admin", "editor"]),
  is_active: z.boolean(),
});

export const whyChooseItemSchema = z.object({
  icon: z.string().trim().min(1).max(60),
  title_en: z.string().trim().min(2).max(160),
  title_hi: z.string().trim().min(2).max(160),
  desc_en: z.string().trim().min(5).max(500),
  desc_hi: z.string().trim().min(5).max(500),
});

export const processStepItemSchema = z.object({
  step: z.string().trim().min(1).max(20),
  title_en: z.string().trim().min(2).max(160),
  title_hi: z.string().trim().min(2).max(160),
  desc_en: z.string().trim().min(5).max(500),
  desc_hi: z.string().trim().min(5).max(500),
});

export const homepageSectionsPayloadSchema = z.object({
  whyChooseTitleEn: z.string().trim().min(2).max(200),
  whyChooseTitleHi: z.string().trim().min(2).max(200),
  whyChooseSubtitleEn: z.string().trim().min(5).max(500),
  whyChooseSubtitleHi: z.string().trim().min(5).max(500),
  whyChooseItems: z.array(whyChooseItemSchema).min(1).max(12),
  workingProcessTitleEn: z.string().trim().min(2).max(200),
  workingProcessTitleHi: z.string().trim().min(2).max(200),
  workingProcessSubtitleEn: z.string().trim().min(5).max(500),
  workingProcessSubtitleHi: z.string().trim().min(5).max(500),
  workingProcessSteps: z.array(processStepItemSchema).min(1).max(10),
});

export const smtpIntegrationSchema = z.object({
  smtp_host: z.string().trim().min(2, "SMTP Host is required").max(180),
  smtp_port: z.coerce.number().int().min(1).max(65535).default(587),
  smtp_username: z.string().trim().max(180).default(""),
  smtp_password: z.string().max(300).optional().or(z.literal("")),
  smtp_sender_email: z.string().trim().email("Valid sender email is required").max(180),
  smtp_sender_name: z.string().trim().min(2).max(120).default("CGSOFT SOLUTIONS"),
  enquiry_notify_email: z
    .string()
    .trim()
    .email("Valid notification email is required")
    .max(180)
    .optional()
    .or(z.literal("")),
});

export const testEmailSchema = z.object({
  recipient: z.string().trim().email("Enter a valid test email recipient"),
});
