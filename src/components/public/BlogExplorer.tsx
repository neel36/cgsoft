"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, BookOpen, Clock, Search } from "lucide-react";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { localized } from "@/lib/i18n/locale";
import { Pagination } from "@/components/ui/Pagination";
import type { BlogPost, Locale } from "@/types/database";

const PAGE_SIZE = 6;

export function BlogExplorer({
  posts,
  locale,
}: {
  posts: BlogPost[];
  locale: Locale;
}) {
  const dict = getDictionary(locale);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedTag, setSelectedTag] = useState("all");
  const [page, setPage] = useState(1);

  const categories = useMemo(() => {
    const map = new Map<string, string>();
    posts.forEach((p) => {
      const label = localized(
        p as unknown as Record<string, unknown>,
        "category",
        locale
      );
      map.set(p.category_en, label);
    });
    return Array.from(map.entries());
  }, [posts, locale]);

  const tags = useMemo(() => {
    const set = new Set<string>();
    posts.forEach((p) => {
      (p.tags || []).forEach((t) => set.add(t));
    });
    return Array.from(set);
  }, [posts]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return posts.filter((p) => {
      const catOk =
        selectedCategory === "all" || p.category_en === selectedCategory;
      const tagOk =
        selectedTag === "all" || (p.tags || []).includes(selectedTag);
      const searchOk =
        !q ||
        p.title_en.toLowerCase().includes(q) ||
        p.title_hi.toLowerCase().includes(q) ||
        p.excerpt_en.toLowerCase().includes(q) ||
        p.excerpt_hi.toLowerCase().includes(q) ||
        (p.tags || []).some((t) => t.toLowerCase().includes(q));
      return catOk && tagOk && searchOk;
    });
  }, [posts, search, selectedCategory, selectedTag]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  if (posts.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111936] p-12 text-center space-y-4">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-[#22D3EE]">
          <BookOpen className="h-7 w-7" />
        </div>
        <h2 className="text-xl font-bold text-[#111827] dark:text-[#F8FAFC]">
          {dict.sections.blogEmptyTitle}
        </h2>
        <p className="mx-auto max-w-xl text-sm text-slate-600 dark:text-slate-300">
          {dict.sections.blogEmptyBody}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative w-full sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder={
                locale === "hi" ? "लेख खोजें..." : "Search articles, topics, or tags..."
              }
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1020] pl-10 pr-4 py-2 text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("all");
                setPage(1);
              }}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${
                selectedCategory === "all"
                  ? "brand-gradient text-white"
                  : "border border-slate-200 dark:border-slate-700"
              }`}
            >
              {locale === "hi" ? "सभी" : "All"}
            </button>
            {categories.map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setSelectedCategory(key);
                  setPage(1);
                }}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${
                  selectedCategory === key
                    ? "brand-gradient text-white"
                    : "border border-slate-200 dark:border-slate-700"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {tags.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-100 dark:border-slate-800 pt-3">
            <span className="text-xs font-semibold text-slate-500 mr-1">
              {locale === "hi" ? "टैग:" : "Tags:"}
            </span>
            <button
              type="button"
              onClick={() => {
                setSelectedTag("all");
                setPage(1);
              }}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-medium ${
                selectedTag === "all"
                  ? "bg-blue-100 text-[#2563EB] dark:bg-cyan-500/15 dark:text-[#22D3EE]"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
              }`}
            >
              {locale === "hi" ? "सभी" : "All"}
            </button>
            {tags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => {
                  setSelectedTag(tag);
                  setPage(1);
                }}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-medium ${
                  selectedTag === tag
                    ? "bg-blue-100 text-[#2563EB] dark:bg-cyan-500/15 dark:text-[#22D3EE]"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                }`}
              >
                #{tag}
              </button>
            ))}
          </div>
        )}
      </div>

      {paged.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-10 text-center text-sm text-slate-500">
          {locale === "hi"
            ? "चयनित फ़िल्टर से कोई लेख नहीं मिला।"
            : "No articles match your search or selected filters."}
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {paged.map((post) => (
            <Link
              key={post.id}
              href={`/blog/${post.slug}`}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] overflow-hidden hover:border-[#2563EB] dark:hover:border-[#22D3EE] transition-colors"
            >
              <div>
                {post.cover_image_url && (
                  <div className="relative h-48 w-full">
                    <Image
                      src={post.cover_image_url}
                      alt={localized(
                        post as unknown as Record<string, unknown>,
                        "title",
                        locale
                      )}
                      fill
                      className="object-cover"
                    />
                  </div>
                )}
                <div className="p-6 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#2563EB] dark:text-[#22D3EE]">
                      {localized(
                        post as unknown as Record<string, unknown>,
                        "category",
                        locale
                      )}
                    </span>
                    <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                      <Clock className="h-3.5 w-3.5" />
                      {post.reading_time_minutes} {dict.common.minRead}
                    </span>
                  </div>
                  <h2 className="text-xl font-bold text-[#111827] dark:text-[#F8FAFC] group-hover:text-[#2563EB] dark:group-hover:text-[#22D3EE]">
                    {localized(
                      post as unknown as Record<string, unknown>,
                      "title",
                      locale
                    )}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-3">
                    {localized(
                      post as unknown as Record<string, unknown>,
                      "excerpt",
                      locale
                    )}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800 px-6 py-4 text-xs font-semibold text-[#2563EB] dark:text-[#22D3EE]">
                <span>{dict.common.readArticle}</span>
                <ArrowRight className="h-4 w-4" />
              </div>
            </Link>
          ))}
        </div>
      )}

      <Pagination page={safePage} totalPages={totalPages} onPageChange={setPage} />
    </div>
  );
}
