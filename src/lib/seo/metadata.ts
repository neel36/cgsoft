import type { Metadata } from "next";
import { getSiteUrl } from "@/lib/supabase/env";
import { localized } from "@/lib/i18n/locale";
import type { BlogPost, Faq, Locale, SeoConfig, Service, SiteSettings } from "@/types/database";

function toAbsoluteMediaUrl(url: string | null | undefined, siteUrl: string): string | undefined {
  if (!url) return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `${siteUrl}${trimmed.startsWith("/") ? trimmed : `/${trimmed}`}`;
}

export function buildPageMetadata(
  seo: SeoConfig,
  settings: SiteSettings,
  locale: Locale,
  overrides?: {
    title?: string;
    description?: string;
    keywords?: string | null;
    path?: string;
    ogImage?: string | null;
  }
): Metadata {
  const siteUrl = getSiteUrl();
  const title =
    overrides?.title ||
    localized(seo as unknown as Record<string, unknown>, "title", locale);
  const description =
    overrides?.description ||
    localized(seo as unknown as Record<string, unknown>, "description", locale);

  const ogTitle =
    overrides?.title ||
    (locale === "hi" ? seo.og_title_hi : seo.og_title_en) ||
    title;
  const ogDescription =
    overrides?.description ||
    (locale === "hi" ? seo.og_description_hi : seo.og_description_en) ||
    description;

  const canonical = overrides?.path
    ? `${siteUrl}${overrides.path.startsWith("/") ? overrides.path : `/${overrides.path}`}`
    : seo.canonical_url || `${siteUrl}${seo.route_path === "/" ? "" : seo.route_path}`;
  const ogImage = toAbsoluteMediaUrl(
    overrides?.ogImage || seo.og_image_url || settings.logo_url,
    siteUrl
  );
  const keywords = overrides?.keywords ?? seo.keywords ?? undefined;

  return {
    title,
    description,
    keywords: keywords
      ? keywords
          .split(",")
          .map((k) => k.trim())
          .filter(Boolean)
      : undefined,
    alternates: {
      canonical,
    },
    robots: seo.no_index
      ? { index: false, follow: false }
      : { index: true, follow: true },
    openGraph: {
      title: ogTitle,
      description: ogDescription,
      url: canonical,
      siteName: settings.business_name,
      type: "website",
      locale: locale === "hi" ? "hi_IN" : "en_IN",
      ...(ogImage ? { images: [{ url: ogImage }] } : {}),
    },
    twitter: {
      card: ogImage ? "summary_large_image" : "summary",
      title: ogTitle,
      description: ogDescription,
      ...(ogImage ? { images: [ogImage] } : {}),
    },
  };
}

export function buildOrganizationJsonLd(settings: SiteSettings) {
  const siteUrl = getSiteUrl();
  const absoluteLogoUrl = toAbsoluteMediaUrl(settings.logo_url, siteUrl);
  const sameAs = [
    ...(settings.google_business_profile_url
      ? [settings.google_business_profile_url]
      : []),
    ...Object.values(settings.social_links || {}).filter(
      (v): v is string => typeof v === "string" && v.trim().length > 0
    ),
  ];

  return {
    "@context": "https://schema.org",
    "@type": ["Organization", "LocalBusiness"],
    name: settings.business_name,
    description: settings.intro_en,
    url: settings.website_url || siteUrl,
    email: settings.email,
    telephone: settings.phone,
    ...(absoluteLogoUrl ? { logo: absoluteLogoUrl, image: absoluteLogoUrl } : {}),
    ...(sameAs.length > 0 ? { sameAs } : {}),
    address: {
      "@type": "PostalAddress",
      streetAddress: [settings.address_line1_en, settings.address_line2_en]
        .filter(Boolean)
        .join(", "),
      addressLocality: settings.city_en,
      addressRegion: settings.state_en,
      postalCode: settings.postal_code,
      addressCountry: "IN",
    },
    areaServed: [
      { "@type": "AdministrativeArea", name: "Janjgir-Champa" },
      { "@type": "State", name: "Chhattisgarh" },
      { "@type": "Country", name: "India" },
    ],
  };
}

export function buildWebSiteJsonLd(settings: SiteSettings) {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: settings.business_name,
    url: settings.website_url || siteUrl,
    inLanguage: ["en-IN", "hi-IN"],
  };
}

export function buildBreadcrumbJsonLd(
  items: Array<{ label: string; href?: string }>
) {
  const siteUrl = getSiteUrl();
  const listItems = [
    {
      "@type": "ListItem",
      position: 1,
      name: "Home",
      item: siteUrl,
    },
    ...items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 2,
      name: item.label,
      ...(item.href
        ? {
            item: `${siteUrl}${item.href.startsWith("/") ? item.href : `/${item.href}`}`,
          }
        : {}),
    })),
  ];

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: listItems,
  };
}

export function buildServiceJsonLd(
  service: Service,
  settings: SiteSettings,
  locale: Locale
) {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: localized(service as unknown as Record<string, unknown>, "title", locale),
    description: localized(
      service as unknown as Record<string, unknown>,
      "short_description",
      locale
    ),
    provider: {
      "@type": "Organization",
      name: settings.business_name,
      url: settings.website_url || siteUrl,
    },
    areaServed: "IN",
    url: `${siteUrl}/services/${service.slug}`,
  };
}

/**
 * Generates FAQPage Schema.org JSON-LD only when at least 2 valid Q&A items exist.
 */
export function buildFaqJsonLd(
  faqs: Faq[],
  locale: Locale
) {
  const validEntities = faqs
    .map((faq) => ({
      question: localized(
        faq as unknown as Record<string, unknown>,
        "question",
        locale
      ).trim(),
      answer: localized(
        faq as unknown as Record<string, unknown>,
        "answer",
        locale
      ).trim(),
    }))
    .filter((q) => q.question.length >= 5 && q.answer.length >= 10);

  if (validEntities.length < 2) {
    return null;
  }

  return {
    "@context": "https://schema.org",
    "@type": "FAQPage" as const,
    mainEntity: validEntities.map((item) => ({
      "@type": "Question" as const,
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer" as const,
        text: item.answer,
      },
    })),
  };
}

export function buildBlogPostJsonLd(
  post: BlogPost,
  settings: SiteSettings,
  locale: Locale
) {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: localized(post as unknown as Record<string, unknown>, "title", locale),
    description: localized(
      post as unknown as Record<string, unknown>,
      "excerpt",
      locale
    ),
    ...(post.cover_image_url ? { image: [post.cover_image_url] } : {}),
    author: {
      "@type": "Organization",
      name: post.author_name || settings.business_name,
    },
    publisher: {
      "@type": "Organization",
      name: settings.business_name,
      url: settings.website_url || siteUrl,
    },
    datePublished: post.published_at || post.created_at,
    dateModified: post.updated_at,
    mainEntityOfPage: `${siteUrl}/blog/${post.slug}`,
  };
}
