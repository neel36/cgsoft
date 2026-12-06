-- CGSOFT SOLUTIONS - Phase 7 Complete Admin CMS, Custom Pages SEO/Media & RBAC
-- Migration: 202612050006_phase7_cms_pages_rbac.sql

ALTER TABLE public.pages
  ADD COLUMN IF NOT EXISTS featured_image_url text,
  ADD COLUMN IF NOT EXISTS seo_title_en text,
  ADD COLUMN IF NOT EXISTS seo_title_hi text,
  ADD COLUMN IF NOT EXISTS seo_description_en text,
  ADD COLUMN IF NOT EXISTS seo_description_hi text,
  ADD COLUMN IF NOT EXISTS seo_keywords text;

-- Ensure core home system page exists so page_sections (Why Choose & Working Process)
-- can always reference pages(id) cleanly from the Admin Homepage Manager.
INSERT INTO public.pages (
  slug,
  page_key,
  title_en,
  title_hi,
  subtitle_en,
  subtitle_hi,
  status,
  is_system,
  display_order
)
VALUES (
  'home',
  'home',
  'Homepage',
  'होमपेज',
  'Transform Your Business with AI, Automation & Digital Innovation.',
  'एआई, ऑटोमेशन और डिजिटल इनोवेशन के साथ अपने व्यवसाय को आगे बढ़ाएं।',
  'published',
  true,
  1
)
ON CONFLICT (page_key) DO UPDATE SET
  is_system = true;

-- Mark protected legal templates as system pages as well
UPDATE public.pages
SET is_system = true
WHERE page_key IN (
  'home',
  'about',
  'services',
  'portfolio',
  'blog',
  'contact',
  'faq',
  'privacy-policy',
  'terms-and-conditions',
  'disclaimer',
  'refund-policy'
);
