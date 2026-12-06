"use client";

import { useState } from "react";
import { FaqAccordion } from "@/components/public/FaqAccordion";
import type { Faq, Locale } from "@/types/database";

export function FaqExplorer({ faqs, locale }: { faqs: Faq[]; locale: Locale }) {
  const [category, setCategory] = useState("all");
  const categories = Array.from(new Set(faqs.map((f) => f.category)));

  const filtered =
    category === "all" ? faqs : faqs.filter((f) => f.category === category);

  return (
    <div className="space-y-6">
      {categories.length > 1 && (
        <div className="flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => setCategory("all")}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold capitalize ${
              category === "all"
                ? "brand-gradient text-white"
                : "border border-slate-200 dark:border-slate-700"
            }`}
          >
            {locale === "hi" ? "सभी" : "All"}
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold capitalize ${
                category === cat
                  ? "brand-gradient text-white"
                  : "border border-slate-200 dark:border-slate-700"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      <FaqAccordion faqs={filtered} locale={locale} />
    </div>
  );
}
