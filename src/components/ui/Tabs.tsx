"use client";

import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils/format";

export interface TabItem {
  id: string;
  label: string;
  content: ReactNode;
  badge?: string | number;
}

export function Tabs({
  tabs,
  defaultTabId,
}: {
  tabs: TabItem[];
  defaultTabId?: string;
}) {
  const [activeId, setActiveId] = useState(defaultTabId || tabs[0]?.id);
  const current = tabs.find((t) => t.id === activeId) ?? tabs[0];

  return (
    <div className="space-y-4">
      <div
        role="tablist"
        className="flex flex-wrap gap-1.5 border-b border-slate-200 dark:border-slate-800 pb-2"
      >
        {tabs.map((tab) => {
          const active = tab.id === current?.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveId(tab.id)}
              className={cn(
                "inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors",
                active
                  ? "brand-gradient text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              )}
            >
              <span>{tab.label}</span>
              {tab.badge !== undefined && (
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[10px]",
                    active ? "bg-white/20 text-white" : "bg-slate-200 dark:bg-slate-700"
                  )}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {current && <div role="tabpanel">{current.content}</div>}
    </div>
  );
}
