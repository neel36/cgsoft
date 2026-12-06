-- CGSOFT SOLUTIONS - Explicit PostgreSQL Role Table Grants (Least-Privilege + RLS Defense-in-Depth)

GRANT USAGE ON SCHEMA public TO anon, authenticated;

-- Strip unintended default privileges (TRUNCATE/TRIGGER/REFERENCES)
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon;
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM authenticated;

-- Anonymous visitors: SELECT ONLY on public content tables (additionally filtered by RLS policies)
GRANT SELECT ON
  public.site_settings,
  public.services,
  public.service_categories,
  public.service_features,
  public.pages,
  public.page_sections,
  public.portfolios,
  public.portfolio_projects,
  public.blog_posts,
  public.blog_categories,
  public.blog_tags,
  public.blog_post_tags,
  public.testimonials,
  public.faqs,
  public.navigation_menus,
  public.seo_metadata,
  public.seo_configs
TO anon;

-- Authenticated sessions: CRUD controlled strictly by Row Level Security (public.is_admin())
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;
