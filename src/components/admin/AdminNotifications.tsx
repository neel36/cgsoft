"use client";

import { useState } from "react";
import Link from "next/link";
import { Bell, CalendarClock, Inbox, Users } from "lucide-react";

export function AdminNotifications({
  newEnquiriesCount = 0,
  openLeadsCount = 0,
  dueFollowUpsCount = 0,
}: {
  newEnquiriesCount?: number;
  openLeadsCount?: number;
  dueFollowUpsCount?: number;
}) {
  const [open, setOpen] = useState(false);
  const total = newEnquiriesCount + openLeadsCount + dueFollowUpsCount;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Admin notifications"
        aria-expanded={open}
        className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
      >
        <Bell className="h-4 w-4 text-slate-700 dark:text-slate-200" />
        {total > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#2563EB] px-1 text-[10px] font-bold text-white">
            {total > 99 ? "99+" : total}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-40 mt-2 w-72 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-3 shadow-xl space-y-2">
          <p className="px-2 text-xs font-bold uppercase tracking-wider text-slate-500">
            Notifications
          </p>
          <Link
            href="/admin/enquiries"
            onClick={() => setOpen(false)}
            className="flex items-center justify-between rounded-xl px-3 py-2.5 text-xs hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <span className="inline-flex items-center gap-2 font-semibold">
              <Inbox className="h-4 w-4 text-[#2563EB] dark:text-[#22D3EE]" />
              New Enquiries
            </span>
            <span className="rounded-full bg-blue-50 dark:bg-cyan-500/10 px-2 py-0.5 font-bold text-[#2563EB] dark:text-[#22D3EE]">
              {newEnquiriesCount}
            </span>
          </Link>

          <Link
            href="/admin/enquiries"
            onClick={() => setOpen(false)}
            className="flex items-center justify-between rounded-xl px-3 py-2.5 text-xs hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <span className="inline-flex items-center gap-2 font-semibold">
              <CalendarClock className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              Follow-ups Due / Upcoming
            </span>
            <span className="rounded-full bg-amber-100 dark:bg-amber-900/40 px-2 py-0.5 font-bold text-amber-700 dark:text-amber-300">
              {dueFollowUpsCount}
            </span>
          </Link>

          <Link
            href="/admin/leads"
            onClick={() => setOpen(false)}
            className="flex items-center justify-between rounded-xl px-3 py-2.5 text-xs hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <span className="inline-flex items-center gap-2 font-semibold">
              <Users className="h-4 w-4 text-[#6D28D9] dark:text-purple-300" />
              Active Pipeline Leads
            </span>
            <span className="rounded-full bg-purple-100 dark:bg-purple-900/40 px-2 py-0.5 font-bold text-[#6D28D9] dark:text-purple-300">
              {openLeadsCount}
            </span>
          </Link>
        </div>
      )}
    </div>
  );
}
