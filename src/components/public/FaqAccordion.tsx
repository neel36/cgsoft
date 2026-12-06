"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { localized } from "@/lib/i18n/locale";
import type { Faq, Locale } from "@/types/database";

export function FaqAccordion({ faqs, locale }: { faqs: Faq[]; locale: Locale }) {
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id ?? null);

  return (
    <div className="space-y-3">
      {faqs.map((faq) => {
        const isOpen = openId === faq.id;
        return (
          <div
            key={faq.id}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] overflow-hidden transition-colors"
          >
            <button
              type="button"
              onClick={() => setOpenId(isOpen ? null : faq.id)}
              className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left font-semibold text-[#111827] dark:text-[#F8FAFC]"
              aria-expanded={isOpen}
            >
              <span className="text-sm sm:text-base">
                {localized(faq as unknown as Record<string, unknown>, "question", locale)}
              </span>
              <ChevronDown
                className={`h-5 w-5 shrink-0 text-[#2563EB] dark:text-[#22D3EE] transition-transform duration-200 ${
                  isOpen ? "rotate-180" : ""
                }`}
              />
            </button>
            {isOpen && (
              <div className="border-t border-slate-100 dark:border-slate-800 px-6 py-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {localized(faq as unknown as Record<string, unknown>, "answer", locale)}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
