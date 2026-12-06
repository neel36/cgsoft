-- Prepopulate official CGSOFT SOLUTIONS logo and circular emblem icon if unset

UPDATE public.site_settings
SET
  logo_url = COALESCE(NULLIF(logo_url, ''), '/images/cgsoft-logo.png'),
  favicon_url = COALESCE(NULLIF(favicon_url, ''), '/icons/cgsoft-icon.png')
WHERE id = 'default';
