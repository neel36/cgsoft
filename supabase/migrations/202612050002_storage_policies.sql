-- CGSOFT SOLUTIONS - Supabase Storage Bucket & Policies
-- Migration: 202612050002_storage_policies.sql

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'cgsoft-media',
  'cgsoft-media',
  true,
  10485760, -- 10 MB per asset
  ARRAY[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/svg+xml',
    'image/gif',
    'application/pdf'
  ]
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Public read access for published website media
CREATE POLICY "Public can view cgsoft-media objects"
  ON storage.objects FOR SELECT
  TO public
  USING (bucket_id = 'cgsoft-media');

-- Authenticated active admins can upload, update, and delete media
CREATE POLICY "Admins can upload cgsoft-media objects"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'cgsoft-media' AND public.is_admin());

CREATE POLICY "Admins can update cgsoft-media objects"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'cgsoft-media' AND public.is_admin())
  WITH CHECK (bucket_id = 'cgsoft-media' AND public.is_admin());

CREATE POLICY "Admins can delete cgsoft-media objects"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'cgsoft-media' AND public.is_admin());
