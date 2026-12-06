"use client";

import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

export interface AccordionItemData {
  id: string;
  title: string;
  content: ReactNode;
}

export function Accordion({
  items,
  defaultOpenId,
}: {
  items: AccordionItemData[];
  defaultOpenId?: string | null;
}) {
  const [openId, setOpenId] = useState<string | null>(
    defaultOpenId === undefined ? items[0]?.id ?? null : defaultOpenId
  );

  return (
    <div className="space-y-3">
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div
            key={item.id}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] overflow-hidden"
          >
            <button
              type="button"
              onClick={() => setOpenId(isOpen ? null : item.id)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left font-semibold text-[#111827] dark:text-[#F8FAFC]"
            >
              <span className="text-sm sm:text-base">{item.title}</span>
              <ChevronDown
                className={`h-5 w-5 shrink-0 text-[#2563EB] dark:text-[#22D3EE] transition-transform duration-200 ${
                  isOpen ? "rotate-180" : ""
                }`}
              />
            </button>
            {isOpen && (
              <div className="border-t border-slate-100 dark:border-slate-800 px-6 py-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {item.content}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
