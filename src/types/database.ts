export type Locale = "en" | "hi";
export type ThemePreference = "system" | "light" | "dark";
export type AdminRole = "owner" | "super_admin" | "admin" | "editor";

export type EnquiryStatus =
  | "new"
  | "contacted"
  | "interested"
  | "quotation_sent"
  | "negotiation"
  | "confirmed"
  | "in_progress"
  | "completed"
  | "cancelled";

export type FollowUpStatus = "none" | "pending" | "completed" | "rescheduled";

export type LeadStage =
  | "new"
  | "contacted"
  | "qualified"
  | "proposal_sent"
  | "won"
  | "lost";

export type LeadPriority = "low" | "medium" | "high";
export type LeadSource =
  | "website"
  | "whatsapp"
  | "phone"
  | "referral"
  | "social"
  | "other";

export type LeadActivityType =
  | "note"
  | "stage_change"
  | "call"
  | "whatsapp"
  | "email"
  | "meeting";

export type ContactMethod = "phone" | "whatsapp" | "email";

export interface SocialLinks {
  facebook?: string;
  instagram?: string;
  linkedin?: string;
  youtube?: string;
  x?: string;
  github?: string;
}

export interface AdminUser {
  id: string;
  email: string;
  full_name: string;
  role: AdminRole;
  is_active: boolean;
  last_login_at?: string | null;
  deleted_at?: string | null;
  created_at: string;
  updated_at: string;
}

export type HomepageSectionKey =
  | "hero"
  | "services"
  | "why_choose"
  | "about"
  | "process"
  | "portfolio"
  | "testimonials"
  | "blog"
  | "faq"
  | "cta";

export interface SiteSettings {
  id: string;
  business_name: string;
  business_type: string;
  tagline_en: string;
  tagline_hi: string;
  brand_positioning_en: string;
  brand_positioning_hi: string;
  intro_en: string;
  intro_hi: string;
  website_url: string;
  email: string;
  phone: string;
  whatsapp_number: string;
  address_line1_en: string;
  address_line2_en: string;
  city_en: string;
  state_en: string;
  postal_code: string;
  country_en: string;
  address_line1_hi: string;
  address_line2_hi: string;
  city_hi: string;
  state_hi: string;
  country_hi: string;
  hero_badge_en: string;
  hero_badge_hi: string;
  hero_title_en: string;
  hero_title_hi: string;
  hero_subtitle_en: string;
  hero_subtitle_hi: string;
  hero_image_url?: string | null;
  hero_cta_primary_en: string;
  hero_cta_primary_hi: string;
  hero_cta_primary_href?: string;
  hero_cta_secondary_en: string;
  hero_cta_secondary_hi: string;
  hero_cta_secondary_href?: string;
  about_title_en: string;
  about_title_hi: string;
  about_body_en: string;
  about_body_hi: string;
  mission_en: string;
  mission_hi: string;
  vision_en: string;
  vision_hi: string;
  about_approach_en?: string;
  about_approach_hi?: string;
  about_expertise_en?: string;
  about_expertise_hi?: string;
  about_why_us_en?: string;
  about_why_us_hi?: string;
  about_tech_en?: string;
  about_tech_hi?: string;
  cta_title_en: string;
  cta_title_hi: string;
  cta_subtitle_en: string;
  cta_subtitle_hi: string;
  business_hours_en?: string;
  business_hours_hi?: string;
  google_maps_embed_url?: string;
  google_maps_directions_url?: string;
  google_site_verification?: string | null;
  google_business_profile_url?: string | null;
  primary_color?: string;
  secondary_color?: string;
  accent_color?: string;
  ga4_measurement_id?: string | null;
  other_analytics_id?: string | null;
  working_days_en?: string;
  working_days_hi?: string;
  opening_time?: string;
  closing_time?: string;
  weekly_off_en?: string;
  weekly_off_hi?: string;
  holiday_notice_en?: string | null;
  holiday_notice_hi?: string | null;
  cookie_notice_enabled?: boolean;
  cookie_notice_message_en?: string | null;
  cookie_notice_message_hi?: string | null;
  footer_description_en?: string;
  footer_description_hi?: string;
  copyright_text_en?: string;
  copyright_text_hi?: string;
  logo_url: string | null;
  favicon_url: string | null;
  social_links: SocialLinks;
  default_theme: ThemePreference;
  default_locale: Locale;
  show_hero_section?: boolean;
  show_services_section?: boolean;
  show_why_choose_section?: boolean;
  show_about_section?: boolean;
  show_process_section?: boolean;
  show_portfolio_section: boolean;
  show_testimonials_section: boolean;
  show_blog_section: boolean;
  show_faq_section: boolean;
  show_cta_section?: boolean;
  section_order?: HomepageSectionKey[];
  whatsapp_enabled: boolean;
  whatsapp_default_message_en: string;
  whatsapp_default_message_hi: string;
  updated_at: string;
}

export interface CmsPage {
  id: string;
  slug: string;
  page_key: string;
  title_en: string;
  title_hi: string;
  subtitle_en: string | null;
  subtitle_hi: string | null;
  content_en: string | null;
  content_hi: string | null;
  featured_image_url?: string | null;
  seo_title_en?: string | null;
  seo_title_hi?: string | null;
  seo_description_en?: string | null;
  seo_description_hi?: string | null;
  seo_keywords?: string | null;
  status: "draft" | "published" | "archived";
  is_system: boolean;
  display_order: number;
  deleted_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface NavigationMenuItem {
  id: string;
  menu_location: "header" | "footer_services" | "footer_company" | "footer_legal";
  parent_id: string | null;
  label_en: string;
  label_hi: string;
  href: string;
  open_in_new_tab: boolean;
  display_order: number;
  status: "draft" | "published" | "archived";
}

export interface WhyChooseItem {
  icon: string;
  title_en: string;
  title_hi: string;
  desc_en: string;
  desc_hi: string;
}

export interface ProcessStepItem {
  step: string;
  title_en: string;
  title_hi: string;
  desc_en: string;
  desc_hi: string;
}

export type ServicePricingMode =
  | "fixed"
  | "starting"
  | "custom_quotation"
  | "contact_for_pricing";

export interface ServiceCategory {
  id: string;
  slug: string;
  name_en: string;
  name_hi: string;
  description_en: string | null;
  description_hi: string | null;
  icon_name: string;
  is_primary_focus: boolean;
  display_order: number;
  is_featured: boolean;
  status: "draft" | "published" | "archived";
  deleted_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface Service {
  id: string;
  slug: string;
  category_id?: string | null;
  display_order: number;
  is_primary_focus: boolean;
  is_featured?: boolean;
  is_published: boolean;
  status?: "draft" | "published" | "archived";
  icon_name: string;
  title_en: string;
  title_hi: string;
  short_description_en: string;
  short_description_hi: string;
  full_description_en: string;
  full_description_hi: string;
  features_en: string[];
  features_hi: string[];
  benefits_en?: string[];
  benefits_hi?: string[];
  sub_services_en?: string[];
  sub_services_hi?: string[];
  deliverables_en: string[];
  deliverables_hi: string[];
  pricing_mode?: ServicePricingMode;
  price_amount: number | null;
  price_currency: string;
  price_unit_en: string | null;
  price_unit_hi: string | null;
  price_label_en: string | null;
  price_label_hi: string | null;
  cover_image_url: string | null;
  seo_title_en: string | null;
  seo_title_hi: string | null;
  seo_description_en: string | null;
  seo_description_hi: string | null;
  seo_keywords: string | null;
  deleted_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface PortfolioProject {
  id: string;
  slug: string;
  service_id: string | null;
  title_en: string;
  title_hi: string;
  summary_en: string;
  summary_hi: string;
  description_en: string;
  description_hi: string;
  client_name: string | null;
  category_en: string;
  category_hi: string;
  tech_stack: string[];
  project_url: string | null;
  cover_image_url: string | null;
  gallery_urls: string[];
  completion_date: string | null;
  is_featured: boolean;
  is_published: boolean;
  display_order: number;
  seo_title_en: string | null;
  seo_title_hi: string | null;
  seo_description_en: string | null;
  seo_description_hi: string | null;
  created_at: string;
  updated_at: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title_en: string;
  title_hi: string;
  excerpt_en: string;
  excerpt_hi: string;
  content_en: string;
  content_hi: string;
  category_en: string;
  category_hi: string;
  tags: string[];
  cover_image_url: string | null;
  author_name: string;
  reading_time_minutes: number;
  is_published: boolean;
  published_at: string | null;
  seo_title_en: string | null;
  seo_title_hi: string | null;
  seo_description_en: string | null;
  seo_description_hi: string | null;
  seo_keywords: string | null;
  created_at: string;
  updated_at: string;
}

export interface Testimonial {
  id: string;
  client_name: string;
  client_role_en: string | null;
  client_role_hi: string | null;
  company_name: string | null;
  quote_en: string;
  quote_hi: string | null;
  rating: number;
  avatar_url: string | null;
  service_id: string | null;
  is_published: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface Faq {
  id: string;
  service_id: string | null;
  question_en: string;
  question_hi: string;
  answer_en: string;
  answer_hi: string;
  category: string;
  display_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface EnquiryNote {
  id: string;
  enquiry_id: string;
  author_id: string | null;
  note: string;
  note_type: "internal" | "call" | "whatsapp" | "email" | "status_change";
  created_at: string;
  updated_at: string;
}

export interface Enquiry {
  id: string;
  full_name: string;
  email: string | null;
  phone: string;
  company_name: string | null;
  service_id: string | null;
  service_interest: string | null;
  project_budget?: string | null;
  subject: string | null;
  message: string;
  preferred_contact_method: ContactMethod;
  locale: Locale;
  source_page: string;
  status: EnquiryStatus;
  admin_notes: string | null;
  follow_up_at?: string | null;
  follow_up_status?: FollowUpStatus;
  lead_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface Lead {
  id: string;
  enquiry_id: string | null;
  full_name: string;
  email: string | null;
  phone: string;
  company_name: string | null;
  service_id: string | null;
  service_interest: string | null;
  stage: LeadStage;
  priority: LeadPriority;
  estimated_value: number | null;
  currency: string;
  source: LeadSource;
  next_follow_up_at: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface LeadActivity {
  id: string;
  lead_id: string;
  activity_type: LeadActivityType;
  summary: string;
  created_by: string | null;
  created_at: string;
}

export interface MediaAsset {
  id: string;
  file_name: string;
  storage_path: string;
  public_url: string;
  mime_type: string;
  size_bytes: number;
  alt_text_en: string | null;
  alt_text_hi: string | null;
  folder: string;
  uploaded_by: string | null;
  created_at: string;
}

export interface SeoConfig {
  id: string;
  page_key: string;
  route_path: string;
  title_en: string;
  title_hi: string;
  description_en: string;
  description_hi: string;
  keywords: string | null;
  focus_keyword?: string | null;
  og_title_en?: string | null;
  og_title_hi?: string | null;
  og_description_en?: string | null;
  og_description_hi?: string | null;
  og_image_url: string | null;
  canonical_url: string | null;
  no_index: boolean;
  structured_data_json: Record<string, unknown> | null;
  updated_at: string;
}

export interface ActivityLogEntry {
  id: string;
  actor_id?: string | null;
  actor_email?: string | null;
  action: string;
  entity_type: string;
  entity_id?: string | null;
  summary: string;
  metadata?: Record<string, unknown>;
  created_at: string;
}

export interface SmtpIntegrationConfig {
  id: string;
  smtp_host: string;
  smtp_port: number;
  smtp_username: string;
  has_password: boolean;
  smtp_sender_email: string;
  smtp_sender_name: string;
  enquiry_notify_email: string;
  updated_at?: string;
}
