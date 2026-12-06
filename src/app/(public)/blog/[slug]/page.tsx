import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, Calendar, Clock } from "lucide-react";
import {
  getBlogPostBySlug,
  getPublishedBlogPosts,
  getRequestPreferences,
  getSeoConfig,
  getSiteSettings,
} from "@/lib/cms/queries";
import { getSiteUrl } from "@/lib/supabase/env";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { localized } from "@/lib/i18n/locale";
import { buildBlogPostJsonLd, buildPageMetadata } from "@/lib/seo/metadata";
import { JsonLd } from "@/components/shared/JsonLd";
import { Breadcrumbs } from "@/components/sections/Breadcrumbs";
import { SafeRichText } from "@/components/common/SafeRichText";
import { SocialShareBar } from "@/components/public/SocialShareBar";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [settings, seo, post] = await Promise.all([
    getSiteSettings(),
    getSeoConfig("blog"),
    getBlogPostBySlug(slug),
  ]);
  const { locale } = await getRequestPreferences(
    settings.default_locale,
    settings.default_theme
  );

  if (!post) {
    return buildPageMetadata(seo, settings, locale);
  }

  return buildPageMetadata(seo, settings, locale, {
    title:
      localized(post as unknown as Record<string, unknown>, "seo_title", locale) ||
      `${localized(post as unknown as Record<string, unknown>, "title", locale)} | ${settings.business_name}`,
    description:
      localized(post as unknown as Record<string, unknown>, "seo_description", locale) ||
      localized(post as unknown as Record<string, unknown>, "excerpt", locale),
    keywords: post.seo_keywords,
    path: `/blog/${post.slug}`,
    ogImage: post.cover_image_url,
  });
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [settings, post, allPosts] = await Promise.all([
    getSiteSettings(),
    getBlogPostBySlug(slug),
    getPublishedBlogPosts(10),
  ]);

  if (!post) {
    notFound();
  }

  const { locale } = await getRequestPreferences(
    settings.default_locale,
    settings.default_theme
  );
  const dict = getDictionary(locale);

  const title = localized(post as unknown as Record<string, unknown>, "title", locale);
  const content = localized(post as unknown as Record<string, unknown>, "content", locale);
  const articleUrl = `${getSiteUrl()}/blog/${post.slug}`;

  const relatedPosts = allPosts
    .filter((p) => p.id !== post.id)
    .sort((a, b) =>
      a.category_en === post.category_en && b.category_en !== post.category_en
        ? -1
        : 0
    )
    .slice(0, 3);

  return (
    <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <JsonLd data={buildBlogPostJsonLd(post, settings, locale)} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Breadcrumbs
          items={[
            { label: dict.nav.blog, href: "/blog" },
            { label: title },
          ]}
        />
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] dark:text-[#22D3EE] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{dict.common.backToBlog}</span>
        </Link>
      </div>

      <header className="space-y-4">
        <span className="inline-flex rounded-full bg-blue-50 dark:bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-[#2563EB] dark:text-[#22D3EE]">
          {localized(post as unknown as Record<string, unknown>, "category", locale)}
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111827] dark:text-[#F8FAFC]">
          {title}
        </h1>
        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-medium text-slate-700 dark:text-slate-200">
            {post.author_name}
          </span>
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" />
            {new Date(post.published_at || post.created_at).toLocaleDateString(
              locale === "hi" ? "hi-IN" : "en-IN",
              { dateStyle: "medium" }
            )}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {post.reading_time_minutes} {dict.common.minRead}
          </span>
        </div>
      </header>

      {post.cover_image_url && (
        <div className="relative h-72 sm:h-96 w-full overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
          <Image
            src={post.cover_image_url}
            alt={title}
            fill
            className="object-cover"
          />
        </div>
      )}

      <SafeRichText content={content} />

      {Array.isArray(post.tags) && post.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-2">
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-lg bg-slate-100 dark:bg-slate-800 px-3 py-1 text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      <SocialShareBar url={articleUrl} title={title} locale={locale} />

      {relatedPosts.length > 0 && (
        <section className="space-y-4 pt-4">
          <h2 className="text-xl font-bold text-[#111827] dark:text-[#F8FAFC]">
            {locale === "hi" ? "संबंधित लेख" : "Related Articles"}
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {relatedPosts.map((rel) => (
              <Link
                key={rel.id}
                href={`/blog/${rel.slug}`}
                className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-5 hover:border-[#2563EB] dark:hover:border-[#22D3EE] transition-colors space-y-2"
              >
                <span className="text-[11px] font-semibold text-[#2563EB] dark:text-[#22D3EE]">
                  {localized(rel as unknown as Record<string, unknown>, "category", locale)}
                </span>
                <h3 className="text-sm font-bold group-hover:text-[#2563EB]">
                  {localized(rel as unknown as Record<string, unknown>, "title", locale)}
                </h3>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                  <span>{dict.common.readArticle}</span>
                  <ArrowRight className="h-3 w-3" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
