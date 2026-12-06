"use client";

import { Search } from "lucide-react";

export function SearchFilterBar({
  searchValue,
  onSearchChange,
  searchPlaceholder = "Search...",
  filters,
  activeFilter,
  onFilterChange,
}: {
  searchValue: string;
  onSearchChange: (val: string) => void;
  searchPlaceholder?: string;
  filters?: Array<{ label: string; value: string; count?: number }>;
  activeFilter?: string;
  onFilterChange?: (val: string) => void;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="relative w-full sm:max-w-xs">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <input
          type="search"
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1020] pl-10 pr-3.5 py-2 text-sm text-[#111827] dark:text-[#F8FAFC] placeholder:text-slate-400 focus:border-[#2563EB] dark:focus:border-[#22D3EE] focus:outline-none"
        />
      </div>

      {filters && onFilterChange && (
        <div className="flex flex-wrap gap-1.5">
          {filters.map((f) => {
            const active = f.value === activeFilter;
            return (
              <button
                key={f.value}
                type="button"
                onClick={() => onFilterChange(f.value)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
                  active
                    ? "brand-gradient text-white"
                    : "border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                {f.label}
                {f.count !== undefined ? ` (${f.count})` : ""}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
