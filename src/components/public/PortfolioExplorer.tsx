"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ExternalLink, FolderKanban } from "lucide-react";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { localized } from "@/lib/i18n/locale";
import { PORTFOLIO_CATEGORIES } from "@/lib/cms/defaults";
import type { Locale, PortfolioProject } from "@/types/database";

export function PortfolioExplorer({
  projects,
  locale,
}: {
  projects: PortfolioProject[];
  locale: Locale;
}) {
  const dict = getDictionary(locale);
  const [selectedCategory, setSelectedCategory] = useState("all");

  const filtered = useMemo(() => {
    if (selectedCategory === "all") return projects;
    return projects.filter((p) => p.category_en === selectedCategory);
  }, [projects, selectedCategory]);

  if (projects.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111936] p-12 text-center space-y-4">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-[#22D3EE]">
          <FolderKanban className="h-7 w-7" />
        </div>
        <h2 className="text-xl font-bold text-[#111827] dark:text-[#F8FAFC]">
          {dict.sections.portfolioEmptyTitle}
        </h2>
        <p className="mx-auto max-w-xl text-sm text-slate-600 dark:text-slate-300">
          {dict.sections.portfolioEmptyBody}
        </p>
        <div className="pt-2">
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 rounded-xl brand-gradient px-5 py-3 text-sm font-semibold text-white"
          >
            <span>{dict.common.requestQuote}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSelectedCategory("all")}
          className={`rounded-xl px-3.5 py-2 text-xs font-semibold ${
            selectedCategory === "all"
              ? "brand-gradient text-white"
              : "border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
          }`}
        >
          {locale === "hi" ? "सभी" : "All"} ({projects.length})
        </button>
        {PORTFOLIO_CATEGORIES.map((cat) => {
          const count = projects.filter((p) => p.category_en === cat.en).length;
          return (
            <button
              key={cat.en}
              type="button"
              onClick={() => setSelectedCategory(cat.en)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold ${
                selectedCategory === cat.en
                  ? "brand-gradient text-white"
                  : "border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              {locale === "hi" ? cat.hi : cat.en} ({count})
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-10 text-center text-sm text-slate-500">
          {locale === "hi"
            ? "इस श्रेणी में अभी कोई प्रकाशित प्रोजेक्ट नहीं है।"
            : "No published projects in this category yet."}
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((project) => (
            <article
              key={project.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] overflow-hidden shadow-sm"
            >
              <div>
                {project.cover_image_url && (
                  <div className="relative h-52 w-full">
                    <Image
                      src={project.cover_image_url}
                      alt={localized(
                        project as unknown as Record<string, unknown>,
                        "title",
                        locale
                      )}
                      fill
                      className="object-cover"
                    />
                  </div>
                )}
                <div className="p-6 space-y-3">
                  <span className="inline-flex rounded-full bg-blue-50 dark:bg-cyan-500/10 px-2.5 py-0.5 text-xs font-semibold text-[#2563EB] dark:text-[#22D3EE]">
                    {localized(
                      project as unknown as Record<string, unknown>,
                      "category",
                      locale
                    )}
                  </span>
                  <h2 className="text-xl font-bold text-[#111827] dark:text-[#F8FAFC]">
                    <Link
                      href={`/portfolio/${project.slug}`}
                      className="hover:text-[#2563EB] dark:hover:text-[#22D3EE] transition-colors"
                    >
                      {localized(
                        project as unknown as Record<string, unknown>,
                        "title",
                        locale
                      )}
                    </Link>
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    {localized(
                      project as unknown as Record<string, unknown>,
                      "summary",
                      locale
                    )}
                  </p>
                  {Array.isArray(project.tech_stack) && project.tech_stack.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-2">
                      {project.tech_stack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:text-slate-300"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800 px-6 py-4">
                <Link
                  href={`/portfolio/${project.slug}`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] dark:text-[#22D3EE] hover:underline"
                >
                  <span>{dict.common.learnMore}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                {project.project_url && (
                  <a
                    href={project.project_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-[#2563EB]"
                  >
                    <span>Live</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
