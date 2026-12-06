import { Phone } from "lucide-react";
import { cn } from "@/lib/utils/format";

export function CallButton({
  phone,
  label,
  variant = "outline",
  className,
}: {
  phone: string;
  label?: string;
  variant?: "outline" | "primary" | "light";
  className?: string;
}) {
  const cleanHref = `tel:${phone.replace(/\s+/g, "")}`;
  const styles =
    variant === "primary"
      ? "brand-gradient text-white shadow-sm"
      : variant === "light"
        ? "border border-white/30 bg-white/10 text-white hover:bg-white/20"
        : "border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111936] text-[#111827] dark:text-[#F8FAFC] hover:border-[#2563EB] dark:hover:border-[#22D3EE]";

  return (
    <a
      href={cleanHref}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors",
        styles,
        className
      )}
    >
      <Phone className="h-4 w-4 shrink-0" />
      <span>{label || phone}</span>
    </a>
  );
}
