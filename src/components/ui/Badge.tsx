import type { ReactNode } from "react";
import { cn } from "@/lib/utils/format";

export type BadgeVariant =
  | "brand"
  | "purple"
  | "cyan"
  | "success"
  | "warning"
  | "danger"
  | "neutral";

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  brand: "bg-blue-50 text-[#2563EB] dark:bg-blue-950/60 dark:text-[#22D3EE]",
  purple: "bg-purple-100 text-[#6D28D9] dark:bg-purple-900/40 dark:text-purple-300",
  cyan: "bg-cyan-50 text-cyan-700 dark:bg-cyan-500/15 dark:text-[#22D3EE]",
  success: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300",
  warning: "bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300",
  danger: "bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300",
  neutral: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
};

export function Badge({
  children,
  variant = "brand",
  className,
}: {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
        BADGE_CLASSES[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

const STATUS_VARIANT_MAP: Record<string, BadgeVariant> = {
  published: "success",
  active: "success",
  won: "success",
  confirmed: "success",
  completed: "success",
  converted: "success",
  replied: "cyan",
  interested: "cyan",
  qualified: "cyan",
  in_progress: "brand",
  in_review: "warning",
  contacted: "warning",
  negotiation: "warning",
  quotation_sent: "purple",
  proposal_sent: "purple",
  new: "brand",
  draft: "neutral",
  archived: "neutral",
  inactive: "neutral",
  cancelled: "danger",
  lost: "danger",
  high: "danger",
  medium: "warning",
  low: "neutral",
};

export function StatusBadge({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  const normalized = status.toLowerCase();
  const variant = STATUS_VARIANT_MAP[normalized] ?? "neutral";
  return (
    <Badge variant={variant} className={cn("capitalize", className)}>
      {status.replace(/_/g, " ")}
    </Badge>
  );
}
