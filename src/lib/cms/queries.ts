import { cache } from "react";
import { cookies, headers } from "next/headers";
import { createSupabasePublicClient } from "@/lib/supabase/public";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { LOCALE_COOKIE_NAME, THEME_COOKIE_NAME, normalizeLocale } from "@/lib/i18n/locale";
import {
  DEFAULT_FAQS,
  DEFAULT_LEGAL_PAGES,
  DEFAULT_NAVIGATION_MENUS,
  DEFAULT_PROCESS_STEPS,
  DEFAULT_SEO_CONFIGS,
  DEFAULT_SERVICES,
  DEFAULT_SERVICE_CATEGORIES,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_WHY_CHOOSE_ITEMS,
} from "./defaults";
import type {
  BlogPost,
  CmsPage,
  Faq,
  Locale,
  NavigationMenuItem,
  PortfolioProject,
  ProcessStepItem,
  SeoConfig,
  Service,
  ServiceCategory,
  SiteSettings,
  Testimonial,
  ThemePreference,
  WhyChooseItem,
} from "@/types/database";

async function _getSiteSettings(): Promise<SiteSettings> {
  if (!isSupabaseConfigured()) {
    return DEFAULT_SITE_SETTINGS;
  }

  try {
    const supabase = createSupabasePublicClient();
    const { data, error } = await supabase
      .from("site_settings")
      .select("*")
      .eq("id", "default")
      .maybeSingle();

    if (error || !data) {
      return DEFAULT_SITE_SETTINGS;
    }

    return data as SiteSettings;
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

async function _getRequestPreferences(defaultLocale: Locale = "en", defaultTheme: ThemePreference = "system") {
  const [cookieStore, headerStore] = await Promise.all([cookies(), headers()]);
  const urlLocaleHeader = headerStore.get("x-cgsoft-locale");
  const localeCookie = cookieStore.get(LOCALE_COOKIE_NAME)?.value;
  const themeCookie = cookieStore.get(THEME_COOKIE_NAME)?.value;

  const locale: Locale =
    urlLocaleHeader === "en" || urlLocaleHeader === "hi"
      ? urlLocaleHeader
      : localeCookie
        ? normalizeLocale(localeCookie)
        : defaultLocale;
  const theme: ThemePreference =
    themeCookie === "light" || themeCookie === "dark" || themeCookie === "system"
      ? themeCookie
      : defaultTheme;

  return { locale, theme };
}

async function _getPublishedServices(): Promise<Service[]> {
  if (!isSupabaseConfigured()) {
    return DEFAULT_SERVICES;
  }

  try {
    const supabase = createSupabasePublicClient();
    const { data, error } = await supabase
      .from("services")
      .select("*")
      .eq("is_published", true)
      .order("display_order", { ascending: true });

    if (error || !data || data.length === 0) {
      return DEFAULT_SERVICES;
    }

    return data as Service[];
  } catch {
    return DEFAULT_SERVICES;
  }
}

async function _getServiceBySlug(slug: string): Promise<Service | null> {
  if (!isSupabaseConfigured()) {
    return DEFAULT_SERVICES.find((s) => s.slug === slug) ?? null;
  }

  try {
    const supabase = createSupabasePublicClient();
    const { data, error } = await supabase
      .from("services")
      .select("*")
      .eq("slug", slug)
      .eq("is_published", true)
      .maybeSingle();

    if (error) {
      return DEFAULT_SERVICES.find((s) => s.slug === slug) ?? null;
    }

    if (!data) {
      return null;
    }

    return data as Service;
  } catch {
    return DEFAULT_SERVICES.find((s) => s.slug === slug) ?? null;
  }
}

async function _getPublishedPortfolio(): Promise<PortfolioProject[]> {
  if (!isSupabaseConfigured()) {
    return [];
  }

  try {
    const supabase = createSupabasePublicClient();
    const { data, error } = await supabase
      .from("portfolios")
      .select("*")
      .eq("is_published", true)
      .is("deleted_at", null)
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (!error && data) {
      return data as PortfolioProject[];
    }

    const { data: legacy } = await supabase
      .from("portfolio_projects")
      .select("*")
      .eq("is_published", true)
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false });

    return (legacy ?? []) as PortfolioProject[];
  } catch {
    return [];
  }
}

async function _getPortfolioBySlug(
  slug: string
): Promise<PortfolioProject | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }

  try {
    const supabase = createSupabasePublicClient();
    const { data, error } = await supabase
      .from("portfolios")
      .select("*")
      .eq("slug", slug)
      .eq("is_published", true)
      .is("deleted_at", null)
      .maybeSingle();

    if (!error && data) {
      return data as PortfolioProject;
    }

    const { data: legacy } = await supabase
      .from("portfolio_projects")
      .select("*")
      .eq("slug", slug)
      .eq("is_published", true)
      .maybeSingle();

    return (legacy as PortfolioProject | null) ?? null;
  } catch {
    return null;
  }
}

async function _getPublishedBlogPosts(limit?: number): Promise<BlogPost[]> {
  if (!isSupabaseConfigured()) {
    return [];
  }

  try {
    const supabase = createSupabasePublicClient();
    let query = supabase
      .from("blog_posts")
      .select("*")
      .eq("is_published", true)
      .order("published_at", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false });

    if (limit && limit > 0) {
      query = query.limit(limit);
    }

    const { data, error } = await query;
    if (error || !data) {
      return [];
    }

    return data as BlogPost[];
  } catch {
    return [];
  }
}

async function _getBlogPostBySlug(slug: string): Promise<BlogPost | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }

  try {
    const supabase = createSupabasePublicClient();
    const { data, error } = await supabase
      .from("blog_posts")
      .select("*")
      .eq("slug", slug)
      .eq("is_published", true)
      .maybeSingle();

    if (error || !data) {
      return null;
    }

    return data as BlogPost;
  } catch {
    return null;
  }
}

async function _getPublishedTestimonials(): Promise<Testimonial[]> {
  if (!isSupabaseConfigured()) {
    return [];
  }

  try {
    const supabase = createSupabasePublicClient();
    const { data, error } = await supabase
      .from("testimonials")
      .select("*")
      .eq("is_published", true)
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error || !data) {
      return [];
    }

    return data as Testimonial[];
  } catch {
    return [];
  }
}

async function _getPublishedFaqs(serviceId?: string): Promise<Faq[]> {
  if (!isSupabaseConfigured()) {
    return serviceId ? DEFAULT_FAQS.filter((f) => f.service_id === serviceId) : DEFAULT_FAQS;
  }

  try {
    const supabase = createSupabasePublicClient();
    let query = supabase
      .from("faqs")
      .select("*")
      .eq("is_published", true)
      .order("display_order", { ascending: true });

    if (serviceId) {
      query = query.eq("service_id", serviceId);
    }

    const { data, error } = await query;
    if (error || !data) {
      return serviceId ? [] : DEFAULT_FAQS;
    }

    return data as Faq[];
  } catch {
    return serviceId ? [] : DEFAULT_FAQS;
  }
}

async function _getSeoConfig(pageKey: string): Promise<SeoConfig> {
  const fallback = DEFAULT_SEO_CONFIGS[pageKey] ?? DEFAULT_SEO_CONFIGS.home;

  if (!isSupabaseConfigured()) {
    return fallback;
  }

  try {
    const supabase = createSupabasePublicClient();
    const { data: meta, error: metaErr } = await supabase
      .from("seo_metadata")
      .select("*")
      .eq("page_key", pageKey)
      .maybeSingle();

    if (!metaErr && meta) {
      return meta as SeoConfig;
    }

    const { data, error } = await supabase
      .from("seo_configs")
      .select("*")
      .eq("page_key", pageKey)
      .maybeSingle();

    if (error || !data) {
      return fallback;
    }

    return data as SeoConfig;
  } catch {
    return fallback;
  }
}

async function _getNavigationMenus(): Promise<NavigationMenuItem[]> {
  if (!isSupabaseConfigured()) {
    return DEFAULT_NAVIGATION_MENUS;
  }

  try {
    const supabase = createSupabasePublicClient();
    const { data, error } = await supabase
      .from("navigation_menus")
      .select("*")
      .eq("status", "published")
      .is("deleted_at", null)
      .order("display_order", { ascending: true });

    if (error || !data || data.length === 0) {
      return DEFAULT_NAVIGATION_MENUS;
    }

    return data as NavigationMenuItem[];
  } catch {
    return DEFAULT_NAVIGATION_MENUS;
  }
}

async function _getHomepageSectionsData(): Promise<{
  whyChoose: {
    title_en: string;
    title_hi: string;
    subtitle_en: string;
    subtitle_hi: string;
    items: WhyChooseItem[];
  };
  workingProcess: {
    title_en: string;
    title_hi: string;
    subtitle_en: string;
    subtitle_hi: string;
    steps: ProcessStepItem[];
  };
}> {
  const defaults = {
    whyChoose: {
      title_en: "Why Choose CGSOFT SOLUTIONS",
      title_hi: "CGSOFT SOLUTIONS क्यों चुनें",
      subtitle_en:
        "Practical digital engineering and automation designed around real business outcomes.",
      subtitle_hi:
        "वास्तविक व्यावसायिक परिणामों के लिए डिज़ाइन की गई व्यावहारिक डिजिटल इंजीनियरिंग और ऑटोमेशन।",
      items: DEFAULT_WHY_CHOOSE_ITEMS,
    },
    workingProcess: {
      title_en: "Our Working Process",
      title_hi: "हमारी कार्यप्रणाली",
      subtitle_en:
        "A transparent five-step delivery workflow from discovery to continuous improvement.",
      subtitle_hi:
        "आवश्यकता समझने से लेकर निरंतर सुधार तक एक पारदर्शी 5-चरणीय प्रक्रिया।",
      steps: DEFAULT_PROCESS_STEPS,
    },
  };

  if (!isSupabaseConfigured()) {
    return defaults;
  }

  try {
    const supabase = createSupabasePublicClient();
    const { data: homePage } = await supabase
      .from("pages")
      .select("id")
      .eq("page_key", "home")
      .maybeSingle();

    if (!homePage?.id) return defaults;

    const { data: sections } = await supabase
      .from("page_sections")
      .select("*")
      .eq("page_id", homePage.id)
      .eq("status", "published")
      .is("deleted_at", null);

    if (!sections || sections.length === 0) return defaults;

    const whyRow = sections.find((s) => s.section_key === "why_choose");
    const processRow = sections.find((s) => s.section_key === "working_process");

    return {
      whyChoose: whyRow
        ? {
            title_en: whyRow.title_en || defaults.whyChoose.title_en,
            title_hi: whyRow.title_hi || defaults.whyChoose.title_hi,
            subtitle_en: whyRow.subtitle_en || defaults.whyChoose.subtitle_en,
            subtitle_hi: whyRow.subtitle_hi || defaults.whyChoose.subtitle_hi,
            items:
              Array.isArray(whyRow.content_json) && whyRow.content_json.length > 0
                ? (whyRow.content_json as WhyChooseItem[])
                : defaults.whyChoose.items,
          }
        : defaults.whyChoose,
      workingProcess: processRow
        ? {
            title_en: processRow.title_en || defaults.workingProcess.title_en,
            title_hi: processRow.title_hi || defaults.workingProcess.title_hi,
            subtitle_en: processRow.subtitle_en || defaults.workingProcess.subtitle_en,
            subtitle_hi: processRow.subtitle_hi || defaults.workingProcess.subtitle_hi,
            steps:
              Array.isArray(processRow.content_json) &&
              processRow.content_json.length > 0
                ? (processRow.content_json as ProcessStepItem[])
                : defaults.workingProcess.steps,
          }
        : defaults.workingProcess,
    };
  } catch {
    return defaults;
  }
}

async function _getPublishedServiceCategories(): Promise<ServiceCategory[]> {
  if (!isSupabaseConfigured()) {
    return DEFAULT_SERVICE_CATEGORIES;
  }

  try {
    const supabase = createSupabasePublicClient();
    const { data, error } = await supabase
      .from("service_categories")
      .select("*")
      .eq("status", "published")
      .is("deleted_at", null)
      .order("display_order", { ascending: true });

    if (error || !data || data.length === 0) {
      return DEFAULT_SERVICE_CATEGORIES;
    }

    return data as ServiceCategory[];
  } catch {
    return DEFAULT_SERVICE_CATEGORIES;
  }
}

async function _getLegalPageByKey(pageKey: string): Promise<CmsPage | null> {
  const fallback = DEFAULT_LEGAL_PAGES[pageKey] ?? null;
  if (!isSupabaseConfigured()) {
    return fallback;
  }

  try {
    const supabase = createSupabasePublicClient();
    const { data, error } = await supabase
      .from("pages")
      .select("*")
      .eq("page_key", pageKey)
      .eq("status", "published")
      .is("deleted_at", null)
      .maybeSingle();

    if (error || !data) {
      return fallback;
    }

    return data as CmsPage;
  } catch {
    return fallback;
  }
}

async function _getPublishedCustomPageBySlug(slug: string): Promise<CmsPage | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }

  try {
    const supabase = createSupabasePublicClient();
    const { data, error } = await supabase
      .from("pages")
      .select("*")
      .eq("slug", slug)
      .eq("status", "published")
      .is("deleted_at", null)
      .maybeSingle();

    if (error || !data) {
      return null;
    }

    return data as CmsPage;
  } catch {
    return null;
  }
}

export const getSiteSettings = cache(_getSiteSettings);
export const getRequestPreferences = cache(_getRequestPreferences);
export const getPublishedServices = cache(_getPublishedServices);
export const getServiceBySlug = cache(_getServiceBySlug);
export const getPublishedPortfolio = cache(_getPublishedPortfolio);
export const getPortfolioBySlug = cache(_getPortfolioBySlug);
export const getPublishedBlogPosts = cache(_getPublishedBlogPosts);
export const getBlogPostBySlug = cache(_getBlogPostBySlug);
export const getPublishedTestimonials = cache(_getPublishedTestimonials);
export const getPublishedFaqs = cache(_getPublishedFaqs);
export const getSeoConfig = cache(_getSeoConfig);
export const getNavigationMenus = cache(_getNavigationMenus);
export const getHomepageSectionsData = cache(_getHomepageSectionsData);
export const getPublishedServiceCategories = cache(_getPublishedServiceCategories);
export const getLegalPageByKey = cache(_getLegalPageByKey);
export const getPublishedCustomPageBySlug = cache(_getPublishedCustomPageBySlug);
