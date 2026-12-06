import Link from "next/link";
import type { ReactNode } from "react";

export function DashboardCard({
  label,
  value,
  href,
  icon,
  hint,
}: {
  label: string;
  value: number | string;
  href?: string;
  icon?: ReactNode;
  hint?: string;
}) {
  const inner = (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-5 hover:border-[#2563EB] dark:hover:border-[#22D3EE] transition-colors">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {label}
        </span>
        {icon && <span className="text-[#2563EB] dark:text-[#22D3EE]">{icon}</span>}
      </div>
      <p className="mt-2 text-3xl font-extrabold text-[#111827] dark:text-[#F8FAFC]">
        {value}
      </p>
      {hint && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{hint}</p>}
    </div>
  );

  return href ? <Link href={href}>{inner}</Link> : inner;
}
