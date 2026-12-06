"use client";

import { useMemo, useState } from "react";
import { Activity } from "lucide-react";
import { SearchFilterBar } from "@/components/admin/SearchFilterBar";
import { Pagination } from "@/components/ui/Pagination";
import type { ActivityLogEntry } from "@/types/database";

const PAGE_SIZE = 15;

export function ActivityLogsViewer({
  initialLogs,
}: {
  initialLogs: ActivityLogEntry[];
}) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialLogs.filter((entry) => {
      const action = entry.action.toLowerCase();
      const matchesCat =
        category === "all" ||
        (category === "auth" && (action.includes("login") || action.includes("logout"))) ||
        (category === "content" &&
          ["services", "service_categories", "portfolios", "blog_posts", "testimonials", "faqs", "pages", "navigation_menus"].includes(
            entry.entity_type
          )) ||
        (category === "crm" &&
          ["enquiries", "leads", "lead_activities"].includes(entry.entity_type)) ||
        (category === "system" &&
          ["site_settings", "seo_metadata", "page_sections", "profiles"].includes(
            entry.entity_type
          ));

      const matchesSearch =
        !q ||
        entry.summary.toLowerCase().includes(q) ||
        entry.action.toLowerCase().includes(q) ||
        entry.entity_type.toLowerCase().includes(q) ||
        (entry.actor_email || "").toLowerCase().includes(q);

      return matchesCat && matchesSearch;
    });
  }, [initialLogs, search, category]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold">Activity Logs</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Security-sanitized audit timeline recording logins, logouts, content changes, deletions, settings, and lead status updates.
        </p>
      </div>

      <SearchFilterBar
        searchValue={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        searchPlaceholder="Search logs by action, summary, or admin email..."
        activeFilter={category}
        onFilterChange={(val) => {
          setCategory(val);
          setPage(1);
        }}
        filters={[
          { label: "All", value: "all", count: initialLogs.length },
          { label: "Auth", value: "auth" },
          { label: "Content", value: "content" },
          { label: "Enquiries & Leads", value: "crm" },
          { label: "Settings & Roles", value: "system" },
        ]}
      />

      {pageItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111936] p-12 text-center space-y-2">
          <Activity className="mx-auto h-10 w-10 text-slate-400" />
          <p className="font-bold">No activity logs found</p>
          <p className="text-sm text-slate-500">
            Admin sign-ins, content updates, settings changes, and lead updates are automatically logged here.
          </p>
        </div>
      ) : (
        <>
          <div className="space-y-3">
            {pageItems.map((entry) => (
              <div
                key={entry.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-block rounded-full bg-blue-50 dark:bg-cyan-500/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-[#2563EB] dark:text-[#22D3EE]">
                      {entry.action.replace(/_/g, " ")}
                    </span>
                    <span className="text-[11px] font-mono text-slate-500">
                      {entry.entity_type}
                    </span>
                    {entry.actor_email && (
                      <span className="text-[11px] text-slate-500">
                        by {entry.actor_email}
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-sm font-medium">{entry.summary}</p>
                </div>
                <span className="text-xs text-slate-500 shrink-0">
                  {new Date(entry.created_at).toLocaleString("en-IN")}
                </span>
              </div>
            ))}
          </div>

          {totalPages > 1 && (
            <Pagination
              page={safePage}
              totalPages={totalPages}
              onPageChange={setPage}
            />
          )}
        </>
      )}
    </div>
  );
}
