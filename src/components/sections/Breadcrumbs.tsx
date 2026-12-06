import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import { buildBreadcrumbJsonLd } from "@/lib/seo/metadata";
import { JsonLd } from "@/components/shared/JsonLd";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(items)} />
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400"
      >
        <Link
          href="/"
          className="inline-flex items-center gap-1 hover:text-[#2563EB] dark:hover:text-[#22D3EE] transition-colors"
        >
          <Home className="h-3.5 w-3.5" />
          <span className="sr-only">Home</span>
        </Link>
        {items.map((item, idx) => (
          <span key={idx} className="inline-flex items-center gap-1.5">
            <ChevronRight className="h-3.5 w-3.5 opacity-60" />
            {item.href ? (
              <Link
                href={item.href}
                className="hover:text-[#2563EB] dark:hover:text-[#22D3EE] transition-colors font-medium"
              >
                {item.label}
              </Link>
            ) : (
              <span
                aria-current="page"
                className="font-semibold text-[#111827] dark:text-[#F8FAFC] truncate max-w-[200px] sm:max-w-none"
              >
                {item.label}
              </span>
            )}
          </span>
        ))}
      </nav>
    </>
  );
}
