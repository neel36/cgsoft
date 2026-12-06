-- CGSOFT SOLUTIONS - Initial Database Schema & Row Level Security
-- Migration: 202612050001_initial_schema.sql

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ---------------------------------------------------------------------------
-- Helper Functions & Triggers
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- ---------------------------------------------------------------------------
-- 1. Admin Users (Authorization Gate for RLS)
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.admin_users (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL UNIQUE,
  full_name text NOT NULL,
  role text NOT NULL DEFAULT 'super_admin' CHECK (role IN ('super_admin', 'editor')),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_admin_users_updated_at
  BEFORE UPDATE ON public.admin_users
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE id = auth.uid()
      AND is_active = true
  );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated;

-- ---------------------------------------------------------------------------
-- 2. Website Configuration (Singleton Row: id = 'default')
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.site_settings (
  id text PRIMARY KEY DEFAULT 'default' CHECK (id = 'default'),
  business_name text NOT NULL DEFAULT 'CGSOFT SOLUTIONS',
  business_type text NOT NULL DEFAULT 'Digital Solutions & Technology Company',
  tagline_en text NOT NULL DEFAULT 'SMART DIGITAL. SMARTER BUSINESS.',
  tagline_hi text NOT NULL DEFAULT 'स्मार्ट डिजिटल। स्मार्टर बिजनेस।',
  brand_positioning_en text NOT NULL DEFAULT 'AI Automation & Digital Growth Agency.',
  brand_positioning_hi text NOT NULL DEFAULT 'एआई ऑटोमेशन और डिजिटल ग्रोथ एजेंसी।',
  intro_en text NOT NULL,
  intro_hi text NOT NULL,
  website_url text NOT NULL DEFAULT 'https://www.cgsoft.in',
  email text NOT NULL DEFAULT 'contact@cgsoft.in',
  phone text NOT NULL DEFAULT '+91 9993030065',
  whatsapp_number text NOT NULL DEFAULT '+919993030065',
  address_line1_en text NOT NULL,
  address_line2_en text NOT NULL DEFAULT '',
  city_en text NOT NULL,
  state_en text NOT NULL,
  postal_code text NOT NULL,
  country_en text NOT NULL DEFAULT 'India',
  address_line1_hi text NOT NULL,
  address_line2_hi text NOT NULL DEFAULT '',
  city_hi text NOT NULL,
  state_hi text NOT NULL,
  country_hi text NOT NULL DEFAULT 'भारत',
  hero_badge_en text NOT NULL,
  hero_badge_hi text NOT NULL,
  hero_title_en text NOT NULL,
  hero_title_hi text NOT NULL,
  hero_subtitle_en text NOT NULL,
  hero_subtitle_hi text NOT NULL,
  hero_cta_primary_en text NOT NULL DEFAULT 'Request a Consultation',
  hero_cta_primary_hi text NOT NULL DEFAULT 'परामर्श का अनुरोध करें',
  hero_cta_secondary_en text NOT NULL DEFAULT 'Explore Services',
  hero_cta_secondary_hi text NOT NULL DEFAULT 'सेवाएं देखें',
  about_title_en text NOT NULL,
  about_title_hi text NOT NULL,
  about_body_en text NOT NULL,
  about_body_hi text NOT NULL,
  mission_en text NOT NULL,
  mission_hi text NOT NULL,
  vision_en text NOT NULL,
  vision_hi text NOT NULL,
  cta_title_en text NOT NULL,
  cta_title_hi text NOT NULL,
  cta_subtitle_en text NOT NULL,
  cta_subtitle_hi text NOT NULL,
  logo_url text,
  favicon_url text,
  social_links jsonb NOT NULL DEFAULT '{}'::jsonb,
  default_theme text NOT NULL DEFAULT 'system' CHECK (default_theme IN ('system', 'light', 'dark')),
  default_locale text NOT NULL DEFAULT 'en' CHECK (default_locale IN ('en', 'hi')),
  show_portfolio_section boolean NOT NULL DEFAULT true,
  show_testimonials_section boolean NOT NULL DEFAULT true,
  show_blog_section boolean NOT NULL DEFAULT true,
  show_faq_section boolean NOT NULL DEFAULT true,
  whatsapp_enabled boolean NOT NULL DEFAULT true,
  whatsapp_default_message_en text NOT NULL DEFAULT 'Hello CGSOFT SOLUTIONS, I would like to discuss a digital solution for my business.',
  whatsapp_default_message_hi text NOT NULL DEFAULT 'नमस्ते CGSOFT SOLUTIONS, मैं अपने व्यवसाय के लिए डिजिटल समाधान पर चर्चा करना चाहता हूँ।',
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid REFERENCES auth.users(id) ON DELETE SET NULL
);

CREATE TRIGGER trg_site_settings_updated_at
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 3. Services
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  display_order integer NOT NULL DEFAULT 0,
  is_primary_focus boolean NOT NULL DEFAULT false,
  is_published boolean NOT NULL DEFAULT true,
  icon_name text NOT NULL DEFAULT 'Sparkles',
  title_en text NOT NULL,
  title_hi text NOT NULL,
  short_description_en text NOT NULL,
  short_description_hi text NOT NULL,
  full_description_en text NOT NULL,
  full_description_hi text NOT NULL,
  features_en jsonb NOT NULL DEFAULT '[]'::jsonb,
  features_hi jsonb NOT NULL DEFAULT '[]'::jsonb,
  deliverables_en jsonb NOT NULL DEFAULT '[]'::jsonb,
  deliverables_hi jsonb NOT NULL DEFAULT '[]'::jsonb,
  price_amount numeric(12,2),
  price_currency text NOT NULL DEFAULT 'INR',
  price_unit_en text,
  price_unit_hi text,
  price_label_en text,
  price_label_hi text,
  cover_image_url text,
  seo_title_en text,
  seo_title_hi text,
  seo_description_en text,
  seo_description_hi text,
  seo_keywords text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_services_published_order ON public.services (is_published, display_order);

CREATE TRIGGER trg_services_updated_at
  BEFORE UPDATE ON public.services
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 4. Portfolio Projects
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.portfolio_projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  service_id uuid REFERENCES public.services(id) ON DELETE SET NULL,
  title_en text NOT NULL,
  title_hi text NOT NULL,
  summary_en text NOT NULL,
  summary_hi text NOT NULL,
  description_en text NOT NULL,
  description_hi text NOT NULL,
  client_name text,
  category_en text NOT NULL,
  category_hi text NOT NULL,
  tech_stack jsonb NOT NULL DEFAULT '[]'::jsonb,
  project_url text,
  cover_image_url text,
  gallery_urls jsonb NOT NULL DEFAULT '[]'::jsonb,
  completion_date date,
  is_featured boolean NOT NULL DEFAULT false,
  is_published boolean NOT NULL DEFAULT false,
  display_order integer NOT NULL DEFAULT 0,
  seo_title_en text,
  seo_title_hi text,
  seo_description_en text,
  seo_description_hi text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_portfolio_published_order ON public.portfolio_projects (is_published, display_order);

CREATE TRIGGER trg_portfolio_projects_updated_at
  BEFORE UPDATE ON public.portfolio_projects
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 5. Blog Posts
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.blog_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title_en text NOT NULL,
  title_hi text NOT NULL,
  excerpt_en text NOT NULL,
  excerpt_hi text NOT NULL,
  content_en text NOT NULL,
  content_hi text NOT NULL,
  category_en text NOT NULL DEFAULT 'Technology',
  category_hi text NOT NULL DEFAULT 'प्रौद्योगिकी',
  tags jsonb NOT NULL DEFAULT '[]'::jsonb,
  cover_image_url text,
  author_name text NOT NULL DEFAULT 'CGSOFT SOLUTIONS',
  reading_time_minutes integer NOT NULL DEFAULT 3,
  is_published boolean NOT NULL DEFAULT false,
  published_at timestamptz,
  seo_title_en text,
  seo_title_hi text,
  seo_description_en text,
  seo_description_hi text,
  seo_keywords text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_blog_published_date ON public.blog_posts (is_published, published_at DESC);

CREATE TRIGGER trg_blog_posts_updated_at
  BEFORE UPDATE ON public.blog_posts
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 6. Testimonials
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.testimonials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_name text NOT NULL,
  client_role_en text,
  client_role_hi text,
  company_name text,
  quote_en text NOT NULL,
  quote_hi text,
  rating integer NOT NULL DEFAULT 5 CHECK (rating BETWEEN 1 AND 5),
  avatar_url text,
  service_id uuid REFERENCES public.services(id) ON DELETE SET NULL,
  is_published boolean NOT NULL DEFAULT false,
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_testimonials_published_order ON public.testimonials (is_published, display_order);

CREATE TRIGGER trg_testimonials_updated_at
  BEFORE UPDATE ON public.testimonials
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 7. FAQs
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.faqs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  service_id uuid REFERENCES public.services(id) ON DELETE SET NULL,
  question_en text NOT NULL,
  question_hi text NOT NULL,
  answer_en text NOT NULL,
  answer_hi text NOT NULL,
  category text NOT NULL DEFAULT 'general',
  display_order integer NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_faqs_published_order ON public.faqs (is_published, display_order);

CREATE TRIGGER trg_faqs_updated_at
  BEFORE UPDATE ON public.faqs
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 8. Enquiries & Lead Management CRM
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  enquiry_id uuid,
  full_name text NOT NULL,
  email text,
  phone text NOT NULL,
  company_name text,
  service_id uuid REFERENCES public.services(id) ON DELETE SET NULL,
  service_interest text,
  stage text NOT NULL DEFAULT 'new' CHECK (stage IN ('new', 'contacted', 'qualified', 'proposal_sent', 'won', 'lost')),
  priority text NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
  estimated_value numeric(12,2),
  currency text NOT NULL DEFAULT 'INR',
  source text NOT NULL DEFAULT 'website' CHECK (source IN ('website', 'whatsapp', 'phone', 'referral', 'social', 'other')),
  next_follow_up_at timestamptz,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_leads_stage ON public.leads (stage, created_at DESC);

CREATE TRIGGER trg_leads_updated_at
  BEFORE UPDATE ON public.leads
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.enquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  company_name text,
  service_id uuid REFERENCES public.services(id) ON DELETE SET NULL,
  service_interest text,
  subject text,
  message text NOT NULL,
  preferred_contact_method text NOT NULL DEFAULT 'whatsapp' CHECK (preferred_contact_method IN ('phone', 'whatsapp', 'email')),
  locale text NOT NULL DEFAULT 'en' CHECK (locale IN ('en', 'hi')),
  source_page text NOT NULL DEFAULT '/contact',
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'in_review', 'replied', 'converted', 'archived')),
  admin_notes text,
  lead_id uuid REFERENCES public.leads(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.leads
  DROP CONSTRAINT IF EXISTS fk_leads_enquiry_id;

ALTER TABLE public.leads
  ADD CONSTRAINT fk_leads_enquiry_id
  FOREIGN KEY (enquiry_id) REFERENCES public.enquiries(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_enquiries_status_created ON public.enquiries (status, created_at DESC);

CREATE TRIGGER trg_enquiries_updated_at
  BEFORE UPDATE ON public.enquiries
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.lead_activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id uuid NOT NULL REFERENCES public.leads(id) ON DELETE CASCADE,
  activity_type text NOT NULL DEFAULT 'note' CHECK (activity_type IN ('note', 'stage_change', 'call', 'whatsapp', 'email', 'meeting')),
  summary text NOT NULL,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_lead_activities_lead_id ON public.lead_activities (lead_id, created_at DESC);

-- ---------------------------------------------------------------------------
-- 9. Media Library Assets
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.media_assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  file_name text NOT NULL,
  storage_path text NOT NULL UNIQUE,
  public_url text NOT NULL,
  mime_type text NOT NULL,
  size_bytes bigint NOT NULL DEFAULT 0,
  alt_text_en text,
  alt_text_hi text,
  folder text NOT NULL DEFAULT 'general',
  uploaded_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_media_assets_folder ON public.media_assets (folder, created_at DESC);

-- ---------------------------------------------------------------------------
-- 10. Per-Page SEO Configuration
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.seo_configs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  page_key text NOT NULL UNIQUE,
  route_path text NOT NULL,
  title_en text NOT NULL,
  title_hi text NOT NULL,
  description_en text NOT NULL,
  description_hi text NOT NULL,
  keywords text,
  og_image_url text,
  canonical_url text,
  no_index boolean NOT NULL DEFAULT false,
  structured_data_json jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_seo_configs_updated_at
  BEFORE UPDATE ON public.seo_configs
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 11. Row Level Security (RLS)
-- ---------------------------------------------------------------------------

ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lead_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.seo_configs ENABLE ROW LEVEL SECURITY;

-- admin_users: authenticated active admins only
CREATE POLICY "Admins can view admin_users"
  ON public.admin_users FOR SELECT
  TO authenticated
  USING (public.is_admin());

CREATE POLICY "Super admins can manage admin_users"
  ON public.admin_users FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE id = auth.uid() AND is_active = true AND role = 'super_admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE id = auth.uid() AND is_active = true AND role = 'super_admin'
    )
  );

-- site_settings: public read, admin write
CREATE POLICY "Public can read site_settings"
  ON public.site_settings FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Admins can manage site_settings"
  ON public.site_settings FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- seo_configs: public read, admin write
CREATE POLICY "Public can read seo_configs"
  ON public.seo_configs FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Admins can manage seo_configs"
  ON public.seo_configs FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- services: public reads published, admin manages all
CREATE POLICY "Public can read published services"
  ON public.services FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR public.is_admin());

CREATE POLICY "Admins can insert services"
  ON public.services FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update services"
  ON public.services FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can delete services"
  ON public.services FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- portfolio_projects: public reads published, admin manages all
CREATE POLICY "Public can read published portfolio_projects"
  ON public.portfolio_projects FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR public.is_admin());

CREATE POLICY "Admins can insert portfolio_projects"
  ON public.portfolio_projects FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update portfolio_projects"
  ON public.portfolio_projects FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can delete portfolio_projects"
  ON public.portfolio_projects FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- blog_posts: public reads published, admin manages all
CREATE POLICY "Public can read published blog_posts"
  ON public.blog_posts FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR public.is_admin());

CREATE POLICY "Admins can insert blog_posts"
  ON public.blog_posts FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update blog_posts"
  ON public.blog_posts FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can delete blog_posts"
  ON public.blog_posts FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- testimonials: public reads published, admin manages all
CREATE POLICY "Public can read published testimonials"
  ON public.testimonials FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR public.is_admin());

CREATE POLICY "Admins can insert testimonials"
  ON public.testimonials FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update testimonials"
  ON public.testimonials FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can delete testimonials"
  ON public.testimonials FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- faqs: public reads published, admin manages all
CREATE POLICY "Public can read published faqs"
  ON public.faqs FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR public.is_admin());

CREATE POLICY "Admins can insert faqs"
  ON public.faqs FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update faqs"
  ON public.faqs FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can delete faqs"
  ON public.faqs FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- enquiries: public can insert validated enquiries, only admins can read/update/delete
CREATE POLICY "Public can submit enquiries"
  ON public.enquiries FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    length(trim(full_name)) >= 2
    AND length(trim(email)) >= 5
    AND length(trim(phone)) >= 6
    AND length(trim(message)) >= 5
  );

CREATE POLICY "Admins can read enquiries"
  ON public.enquiries FOR SELECT
  TO authenticated
  USING (public.is_admin());

CREATE POLICY "Admins can update enquiries"
  ON public.enquiries FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can delete enquiries"
  ON public.enquiries FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- leads: admin only
CREATE POLICY "Admins can manage leads"
  ON public.leads FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- lead_activities: admin only
CREATE POLICY "Admins can manage lead_activities"
  ON public.lead_activities FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- media_assets: admin only
CREATE POLICY "Admins can manage media_assets"
  ON public.media_assets FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());
