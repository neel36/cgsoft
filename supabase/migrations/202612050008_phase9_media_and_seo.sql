-- CGSOFT SOLUTIONS - Phase 9 Media Library (AVIF + SVG Sanitization) & SEO / Local SEO
-- Migration: 202612050008_phase9_media_and_seo.sql

-- 1. Add Search Console verification & Google Business Profile fields to site_settings
ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS google_site_verification text,
  ADD COLUMN IF NOT EXISTS google_business_profile_url text;

-- 2. Add Focus Keyword & Open Graph specific overrides to seo_metadata and seo_configs
ALTER TABLE public.seo_metadata
  ADD COLUMN IF NOT EXISTS focus_keyword text,
  ADD COLUMN IF NOT EXISTS og_title_en text,
  ADD COLUMN IF NOT EXISTS og_title_hi text,
  ADD COLUMN IF NOT EXISTS og_description_en text,
  ADD COLUMN IF NOT EXISTS og_description_hi text;

ALTER TABLE public.seo_configs
  ADD COLUMN IF NOT EXISTS focus_keyword text,
  ADD COLUMN IF NOT EXISTS og_title_en text,
  ADD COLUMN IF NOT EXISTS og_title_hi text,
  ADD COLUMN IF NOT EXISTS og_description_en text,
  ADD COLUMN IF NOT EXISTS og_description_hi text;

-- 3. Allow AVIF alongside JPEG, PNG, WebP, SVG, GIF, PDF in Supabase Storage buckets
UPDATE storage.buckets
SET allowed_mime_types = ARRAY[
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/svg+xml',
  'image/gif',
  'application/pdf'
]
WHERE id = 'cgsoft-media';

UPDATE storage.buckets
SET allowed_mime_types = ARRAY[
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
  'application/pdf'
]
WHERE id = 'cgsoft-private';
