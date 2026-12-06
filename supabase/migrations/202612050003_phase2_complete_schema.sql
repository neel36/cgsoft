-- CGSOFT SOLUTIONS - Phase 2 Complete Database Architecture, RLS & Private Storage
-- Migration: 202612050003_phase2_complete_schema.sql
-- Additive, idempotent migration ensuring all 19 Phase 2 tables, relationships,
-- bilingual fields, draft/published states, soft deletion, RLS, and private storage exist.

-- ---------------------------------------------------------------------------
-- 1. Profiles (Canonical Admin/Owner Identity Table linked to auth.users)
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL UNIQUE,
  full_name text NOT NULL,
  role text NOT NULL DEFAULT 'admin' CHECK (role IN ('owner', 'super_admin', 'admin', 'editor')),
  is_active boolean NOT NULL DEFAULT true,
  avatar_url text,
  phone text,
  last_login_at timestamptz,
  deleted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Migrate any existing rows from admin_users into profiles
INSERT INTO public.profiles (id, email, full_name, role, is_active, created_at, updated_at)
SELECT id, email, full_name, role, is_active, created_at, updated_at
FROM public.admin_users
ON CONFLICT (id) DO NOTHING;

-- Update public.is_admin() to verify active non-deleted profile (or legacy admin_users)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND is_active = true
      AND deleted_at IS NULL
  ) OR EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE id = auth.uid()
      AND is_active = true
  );
$$;

-- ---------------------------------------------------------------------------
-- 2. Pages & Dynamic Page Sections
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.pages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  page_key text NOT NULL UNIQUE,
  title_en text NOT NULL,
  title_hi text NOT NULL,
  subtitle_en text,
  subtitle_hi text,
  content_en text,
  content_hi text,
  status text NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published', 'archived')),
  is_system boolean NOT NULL DEFAULT false,
  display_order integer NOT NULL DEFAULT 0,
  deleted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_pages_status_order ON public.pages (status, display_order) WHERE deleted_at IS NULL;

DROP TRIGGER IF EXISTS trg_pages_updated_at ON public.pages;
CREATE TRIGGER trg_pages_updated_at
  BEFORE UPDATE ON public.pages
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.page_sections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  page_id uuid NOT NULL REFERENCES public.pages(id) ON DELETE CASCADE,
  section_key text NOT NULL,
  section_type text NOT NULL DEFAULT 'rich_text',
  title_en text NOT NULL,
  title_hi text NOT NULL,
  subtitle_en text,
  subtitle_hi text,
  body_en text,
  body_hi text,
  cta_label_en text,
  cta_label_hi text,
  cta_href text,
  content_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  display_order integer NOT NULL DEFAULT 0,
  is_featured boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published', 'archived')),
  deleted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (page_id, section_key)
);

CREATE INDEX IF NOT EXISTS idx_page_sections_page_order ON public.page_sections (page_id, display_order) WHERE deleted_at IS NULL;

DROP TRIGGER IF EXISTS trg_page_sections_updated_at ON public.page_sections;
CREATE TRIGGER trg_page_sections_updated_at
  BEFORE UPDATE ON public.page_sections
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 3. Service Categories, Services Upgrade & Service Features
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.service_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name_en text NOT NULL,
  name_hi text NOT NULL,
  description_en text,
  description_hi text,
  icon_name text NOT NULL DEFAULT 'Sparkles',
  is_primary_focus boolean NOT NULL DEFAULT false,
  display_order integer NOT NULL DEFAULT 0,
  is_featured boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published', 'archived')),
  deleted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_service_categories_order ON public.service_categories (status, display_order) WHERE deleted_at IS NULL;

DROP TRIGGER IF EXISTS trg_service_categories_updated_at ON public.service_categories;
CREATE TRIGGER trg_service_categories_updated_at
  BEFORE UPDATE ON public.service_categories
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.services
  ADD COLUMN IF NOT EXISTS category_id uuid REFERENCES public.service_categories(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published', 'archived')),
  ADD COLUMN IF NOT EXISTS is_featured boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS deleted_at timestamptz;

UPDATE public.services
SET status = CASE WHEN is_published THEN 'published' ELSE 'draft' END,
    is_featured = is_primary_focus
WHERE status IS NOT NULL;

CREATE TABLE IF NOT EXISTS public.service_features (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  service_id uuid NOT NULL REFERENCES public.services(id) ON DELETE CASCADE,
  feature_type text NOT NULL DEFAULT 'feature' CHECK (feature_type IN ('feature', 'deliverable')),
  title_en text NOT NULL,
  title_hi text NOT NULL,
  description_en text,
  description_hi text,
  icon_name text NOT NULL DEFAULT 'CheckCircle2',
  display_order integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published', 'archived')),
  deleted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_service_features_service_order ON public.service_features (service_id, display_order) WHERE deleted_at IS NULL;

DROP TRIGGER IF EXISTS trg_service_features_updated_at ON public.service_features;
CREATE TRIGGER trg_service_features_updated_at
  BEFORE UPDATE ON public.service_features
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 4. Portfolios (Canonical Table + Soft Delete + Status)
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.portfolios (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  service_id uuid REFERENCES public.services(id) ON DELETE SET NULL,
  category_id uuid REFERENCES public.service_categories(id) ON DELETE SET NULL,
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
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  display_order integer NOT NULL DEFAULT 0,
  seo_title_en text,
  seo_title_hi text,
  seo_description_en text,
  seo_description_hi text,
  deleted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_portfolios_status_order ON public.portfolios (status, display_order) WHERE deleted_at IS NULL;

DROP TRIGGER IF EXISTS trg_portfolios_updated_at ON public.portfolios;
CREATE TRIGGER trg_portfolios_updated_at
  BEFORE UPDATE ON public.portfolios
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

INSERT INTO public.portfolios (
  id, slug, service_id, title_en, title_hi, summary_en, summary_hi,
  description_en, description_hi, client_name, category_en, category_hi,
  tech_stack, project_url, cover_image_url, gallery_urls, completion_date,
  is_featured, is_published, status, display_order,
  seo_title_en, seo_title_hi, seo_description_en, seo_description_hi,
  created_at, updated_at
)
SELECT
  id, slug, service_id, title_en, title_hi, summary_en, summary_hi,
  description_en, description_hi, client_name, category_en, category_hi,
  tech_stack, project_url, cover_image_url, gallery_urls, completion_date,
  is_featured, is_published,
  CASE WHEN is_published THEN 'published' ELSE 'draft' END,
  display_order,
  seo_title_en, seo_title_hi, seo_description_en, seo_description_hi,
  created_at, updated_at
FROM public.portfolio_projects
ON CONFLICT (id) DO NOTHING;

-- ---------------------------------------------------------------------------
-- 5. Testimonials, Blog Categories, Blog Posts, Blog Tags & FAQs Upgrades
-- ---------------------------------------------------------------------------

ALTER TABLE public.testimonials
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  ADD COLUMN IF NOT EXISTS is_featured boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS deleted_at timestamptz;

CREATE TABLE IF NOT EXISTS public.blog_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name_en text NOT NULL,
  name_hi text NOT NULL,
  description_en text,
  description_hi text,
  display_order integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published', 'archived')),
  deleted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_blog_categories_updated_at ON public.blog_categories;
CREATE TRIGGER trg_blog_categories_updated_at
  BEFORE UPDATE ON public.blog_categories
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.blog_tags (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name_en text NOT NULL,
  name_hi text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_blog_tags_updated_at ON public.blog_tags;
CREATE TRIGGER trg_blog_tags_updated_at
  BEFORE UPDATE ON public.blog_tags
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.blog_posts
  ADD COLUMN IF NOT EXISTS category_id uuid REFERENCES public.blog_categories(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  ADD COLUMN IF NOT EXISTS is_featured boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS deleted_at timestamptz;

CREATE TABLE IF NOT EXISTS public.blog_post_tags (
  blog_post_id uuid NOT NULL REFERENCES public.blog_posts(id) ON DELETE CASCADE,
  blog_tag_id uuid NOT NULL REFERENCES public.blog_tags(id) ON DELETE CASCADE,
  PRIMARY KEY (blog_post_id, blog_tag_id)
);

ALTER TABLE public.faqs
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published', 'archived')),
  ADD COLUMN IF NOT EXISTS is_featured boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS deleted_at timestamptz;

-- ---------------------------------------------------------------------------
-- 6. Enquiries Upgrade & Enquiry Notes
-- ---------------------------------------------------------------------------

ALTER TABLE public.enquiries
  ADD COLUMN IF NOT EXISTS assigned_to uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS deleted_at timestamptz;

CREATE TABLE IF NOT EXISTS public.enquiry_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  enquiry_id uuid NOT NULL REFERENCES public.enquiries(id) ON DELETE CASCADE,
  author_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  note text NOT NULL,
  note_type text NOT NULL DEFAULT 'internal' CHECK (note_type IN ('internal', 'call', 'whatsapp', 'email', 'status_change')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_enquiry_notes_enquiry ON public.enquiry_notes (enquiry_id, created_at DESC);

DROP TRIGGER IF EXISTS trg_enquiry_notes_updated_at ON public.enquiry_notes;
CREATE TRIGGER trg_enquiry_notes_updated_at
  BEFORE UPDATE ON public.enquiry_notes
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 7. Media Table (Canonical Media Registry with Private Support)
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.media (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  file_name text NOT NULL,
  storage_bucket text NOT NULL DEFAULT 'cgsoft-media',
  storage_path text NOT NULL UNIQUE,
  public_url text,
  mime_type text NOT NULL,
  size_bytes bigint NOT NULL DEFAULT 0,
  width integer,
  height integer,
  alt_text_en text,
  alt_text_hi text,
  folder text NOT NULL DEFAULT 'general',
  is_private boolean NOT NULL DEFAULT false,
  uploaded_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  deleted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_media_folder ON public.media (folder, created_at DESC) WHERE deleted_at IS NULL;

DROP TRIGGER IF EXISTS trg_media_updated_at ON public.media;
CREATE TRIGGER trg_media_updated_at
  BEFORE UPDATE ON public.media
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

INSERT INTO public.media (
  id, file_name, storage_bucket, storage_path, public_url, mime_type, size_bytes,
  alt_text_en, alt_text_hi, folder, is_private, created_at
)
SELECT
  id, file_name, 'cgsoft-media', storage_path, public_url, mime_type, size_bytes,
  alt_text_en, alt_text_hi, folder, false, created_at
FROM public.media_assets
ON CONFLICT (id) DO NOTHING;

-- ---------------------------------------------------------------------------
-- 8. Navigation Menus, SEO Metadata & Activity Logs
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.navigation_menus (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  menu_location text NOT NULL CHECK (menu_location IN ('header', 'footer_services', 'footer_company', 'footer_legal')),
  parent_id uuid REFERENCES public.navigation_menus(id) ON DELETE CASCADE,
  label_en text NOT NULL,
  label_hi text NOT NULL,
  href text NOT NULL,
  open_in_new_tab boolean NOT NULL DEFAULT false,
  display_order integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published', 'archived')),
  deleted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_navigation_menus_loc_order ON public.navigation_menus (menu_location, display_order) WHERE deleted_at IS NULL;

DROP TRIGGER IF EXISTS trg_navigation_menus_updated_at ON public.navigation_menus;
CREATE TRIGGER trg_navigation_menus_updated_at
  BEFORE UPDATE ON public.navigation_menus
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.seo_metadata (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  page_key text NOT NULL UNIQUE,
  route_path text NOT NULL,
  entity_type text NOT NULL DEFAULT 'page',
  entity_id uuid,
  title_en text NOT NULL,
  title_hi text NOT NULL,
  description_en text NOT NULL,
  description_hi text NOT NULL,
  keywords text,
  og_image_url text,
  canonical_url text,
  no_index boolean NOT NULL DEFAULT false,
  structured_data_json jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_seo_metadata_updated_at ON public.seo_metadata;
CREATE TRIGGER trg_seo_metadata_updated_at
  BEFORE UPDATE ON public.seo_metadata
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

INSERT INTO public.seo_metadata (
  id, page_key, route_path, title_en, title_hi, description_en, description_hi,
  keywords, og_image_url, canonical_url, no_index, structured_data_json, updated_at
)
SELECT
  id, page_key, route_path, title_en, title_hi, description_en, description_hi,
  keywords, og_image_url, canonical_url, no_index, structured_data_json, updated_at
FROM public.seo_configs
ON CONFLICT (page_key) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.activity_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  actor_email text,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id text,
  summary text NOT NULL,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  ip_address text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_activity_logs_created ON public.activity_logs (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_activity_logs_entity ON public.activity_logs (entity_type, entity_id);

-- ---------------------------------------------------------------------------
-- 9. Row Level Security (All Phase 2 Tables)
-- ---------------------------------------------------------------------------

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.page_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_features ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_post_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiry_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.navigation_menus ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.seo_metadata ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

-- Profiles: users can view own active profile; admins can view all; owners/super_admins manage profiles
DROP POLICY IF EXISTS "Admins can view profiles" ON public.profiles;
CREATE POLICY "Admins can view profiles"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "Owners and super admins can manage profiles" ON public.profiles;
CREATE POLICY "Owners and super admins can manage profiles"
  ON public.profiles FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.is_active = true AND p.deleted_at IS NULL AND p.role IN ('owner', 'super_admin')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.is_active = true AND p.deleted_at IS NULL AND p.role IN ('owner', 'super_admin')
    )
  );

-- Pages & Page Sections: published non-deleted only for public; full access for admins
DROP POLICY IF EXISTS "Public can read published pages" ON public.pages;
CREATE POLICY "Public can read published pages"
  ON public.pages FOR SELECT
  TO anon, authenticated
  USING ((status = 'published' AND deleted_at IS NULL) OR public.is_admin());

DROP POLICY IF EXISTS "Admins can manage pages" ON public.pages;
CREATE POLICY "Admins can manage pages"
  ON public.pages FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Public can read published page_sections" ON public.page_sections;
CREATE POLICY "Public can read published page_sections"
  ON public.page_sections FOR SELECT
  TO anon, authenticated
  USING ((status = 'published' AND deleted_at IS NULL) OR public.is_admin());

DROP POLICY IF EXISTS "Admins can manage page_sections" ON public.page_sections;
CREATE POLICY "Admins can manage page_sections"
  ON public.page_sections FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Service Categories & Features
DROP POLICY IF EXISTS "Public can read published service_categories" ON public.service_categories;
CREATE POLICY "Public can read published service_categories"
  ON public.service_categories FOR SELECT
  TO anon, authenticated
  USING ((status = 'published' AND deleted_at IS NULL) OR public.is_admin());

DROP POLICY IF EXISTS "Admins can manage service_categories" ON public.service_categories;
CREATE POLICY "Admins can manage service_categories"
  ON public.service_categories FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Public can read published service_features" ON public.service_features;
CREATE POLICY "Public can read published service_features"
  ON public.service_features FOR SELECT
  TO anon, authenticated
  USING ((status = 'published' AND deleted_at IS NULL) OR public.is_admin());

DROP POLICY IF EXISTS "Admins can manage service_features" ON public.service_features;
CREATE POLICY "Admins can manage service_features"
  ON public.service_features FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Portfolios
DROP POLICY IF EXISTS "Public can read published portfolios" ON public.portfolios;
CREATE POLICY "Public can read published portfolios"
  ON public.portfolios FOR SELECT
  TO anon, authenticated
  USING (((status = 'published' OR is_published = true) AND deleted_at IS NULL) OR public.is_admin());

DROP POLICY IF EXISTS "Admins can manage portfolios" ON public.portfolios;
CREATE POLICY "Admins can manage portfolios"
  ON public.portfolios FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Blog Categories & Tags
DROP POLICY IF EXISTS "Public can read published blog_categories" ON public.blog_categories;
CREATE POLICY "Public can read published blog_categories"
  ON public.blog_categories FOR SELECT
  TO anon, authenticated
  USING ((status = 'published' AND deleted_at IS NULL) OR public.is_admin());

DROP POLICY IF EXISTS "Admins can manage blog_categories" ON public.blog_categories;
CREATE POLICY "Admins can manage blog_categories"
  ON public.blog_categories FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Public can read blog_tags" ON public.blog_tags;
CREATE POLICY "Public can read blog_tags"
  ON public.blog_tags FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admins can manage blog_tags" ON public.blog_tags;
CREATE POLICY "Admins can manage blog_tags"
  ON public.blog_tags FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Public can read blog_post_tags" ON public.blog_post_tags;
CREATE POLICY "Public can read blog_post_tags"
  ON public.blog_post_tags FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admins can manage blog_post_tags" ON public.blog_post_tags;
CREATE POLICY "Admins can manage blog_post_tags"
  ON public.blog_post_tags FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Navigation Menus & SEO Metadata
DROP POLICY IF EXISTS "Public can read published navigation_menus" ON public.navigation_menus;
CREATE POLICY "Public can read published navigation_menus"
  ON public.navigation_menus FOR SELECT
  TO anon, authenticated
  USING ((status = 'published' AND deleted_at IS NULL) OR public.is_admin());

DROP POLICY IF EXISTS "Admins can manage navigation_menus" ON public.navigation_menus;
CREATE POLICY "Admins can manage navigation_menus"
  ON public.navigation_menus FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Public can read seo_metadata" ON public.seo_metadata;
CREATE POLICY "Public can read seo_metadata"
  ON public.seo_metadata FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admins can manage seo_metadata" ON public.seo_metadata;
CREATE POLICY "Admins can manage seo_metadata"
  ON public.seo_metadata FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Enquiry Notes, Media, Activity Logs: Admin Only!
DROP POLICY IF EXISTS "Admins can manage enquiry_notes" ON public.enquiry_notes;
CREATE POLICY "Admins can manage enquiry_notes"
  ON public.enquiry_notes FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can manage media" ON public.media;
CREATE POLICY "Admins can manage media"
  ON public.media FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can view activity_logs" ON public.activity_logs;
CREATE POLICY "Admins can view activity_logs"
  ON public.activity_logs FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admins can insert activity_logs" ON public.activity_logs;
CREATE POLICY "Admins can insert activity_logs"
  ON public.activity_logs FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

-- Tighten enquiries: ONLY server-side endpoint (service role) or active admin should insert,
-- preventing unrestricted anonymous direct PostgREST inserts!
DROP POLICY IF EXISTS "Public can submit enquiries" ON public.enquiries;
CREATE POLICY "Admins can insert enquiries"
  ON public.enquiries FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

-- ---------------------------------------------------------------------------
-- 10. Private Storage Bucket Protection (cgsoft-private)
-- ---------------------------------------------------------------------------

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'cgsoft-private',
  'cgsoft-private',
  false,
  20971520, -- 20 MB
  ARRAY[
    'image/jpeg',
    'image/png',
    'image/webp',
    'application/pdf'
  ]
)
ON CONFLICT (id) DO UPDATE SET
  public = false,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "Admins can view cgsoft-private objects" ON storage.objects;
CREATE POLICY "Admins can view cgsoft-private objects"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (bucket_id = 'cgsoft-private' AND public.is_admin());

DROP POLICY IF EXISTS "Admins can upload cgsoft-private objects" ON storage.objects;
CREATE POLICY "Admins can upload cgsoft-private objects"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'cgsoft-private' AND public.is_admin());

DROP POLICY IF EXISTS "Admins can update cgsoft-private objects" ON storage.objects;
CREATE POLICY "Admins can update cgsoft-private objects"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'cgsoft-private' AND public.is_admin())
  WITH CHECK (bucket_id = 'cgsoft-private' AND public.is_admin());

DROP POLICY IF EXISTS "Admins can delete cgsoft-private objects" ON storage.objects;
CREATE POLICY "Admins can delete cgsoft-private objects"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'cgsoft-private' AND public.is_admin());
