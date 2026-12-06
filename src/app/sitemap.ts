import type { MetadataRoute } from "next";
import { getSiteUrl, isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabasePublicClient } from "@/lib/supabase/public";
import {
  getPublishedBlogPosts,
  getPublishedPortfolio,
  getPublishedServices,
} from "@/lib/cms/queries";
import { DEFAULT_SEO_CONFIGS } from "@/lib/cms/defaults";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const [services, projects, posts] = await Promise.all([
    getPublishedServices(),
    getPublishedPortfolio(),
    getPublishedBlogPosts(),
  ]);

  const noIndexRoutes = new Set<string>();
  let customPages: Array<{ slug: string; updated_at: string }> = [];

  if (isSupabaseConfigured()) {
    try {
      const supabase = createSupabasePublicClient();
      const [seoRes, pagesRes] = await Promise.all([
        supabase.from("seo_metadata").select("route_path, no_index"),
        supabase
          .from("pages")
          .select("slug, updated_at")
          .eq("status", "published")
          .eq("is_system", false)
          .is("deleted_at", null),
      ]);

      (seoRes.data ?? []).forEach((row) => {
        if (row.no_index) {
          noIndexRoutes.add(row.route_path);
        }
      });

      customPages = (pagesRes.data ?? []) as Array<{
        slug: string;
        updated_at: string;
      }>;
    } catch {
      // Fallback safely when DB tables aren't queried
    }
  } else {
    Object.values(DEFAULT_SEO_CONFIGS).forEach((cfg) => {
      if (cfg.no_index) noIndexRoutes.add(cfg.route_path);
    });
  }

  const staticPaths = [
    "/",
    "/services",
    "/about",
    "/portfolio",
    "/blog",
    "/faq",
    "/contact",
    "/privacy-policy",
    "/terms-and-conditions",
    "/disclaimer",
    "/refund-policy",
  ].filter((p) => !noIndexRoutes.has(p));

  const staticRoutes: MetadataRoute.Sitemap = staticPaths.map((path) => ({
    url: path === "/" ? siteUrl : `${siteUrl}${path}`,
    lastModified: new Date(),
    changeFrequency: path === "/" ? "weekly" : "monthly",
    priority: path === "/" ? 1.0 : 0.8,
  }));

  const serviceRoutes: MetadataRoute.Sitemap = services
    .filter((s) => !noIndexRoutes.has(`/services/${s.slug}`))
    .map((service) => ({
      url: `${siteUrl}/services/${service.slug}`,
      lastModified: new Date(service.updated_at),
      changeFrequency: "monthly",
      priority: service.is_primary_focus ? 0.9 : 0.75,
    }));

  const portfolioRoutes: MetadataRoute.Sitemap = projects
    .filter((p) => !noIndexRoutes.has(`/portfolio/${p.slug}`))
    .map((project) => ({
      url: `${siteUrl}/portfolio/${project.slug}`,
      lastModified: new Date(project.updated_at),
      changeFrequency: "monthly",
      priority: 0.7,
    }));

  const blogRoutes: MetadataRoute.Sitemap = posts
    .filter((b) => !noIndexRoutes.has(`/blog/${b.slug}`))
    .map((post) => ({
      url: `${siteUrl}/blog/${post.slug}`,
      lastModified: new Date(post.updated_at),
      changeFrequency: "weekly",
      priority: 0.7,
    }));

  const customPageRoutes: MetadataRoute.Sitemap = customPages
    .filter((pg) => !noIndexRoutes.has(`/${pg.slug}`))
    .map((pg) => ({
      url: `${siteUrl}/${pg.slug}`,
      lastModified: new Date(pg.updated_at),
      changeFrequency: "monthly",
      priority: 0.7,
    }));

  return [
    ...staticRoutes,
    ...serviceRoutes,
    ...portfolioRoutes,
    ...blogRoutes,
    ...customPageRoutes,
  ];
}
