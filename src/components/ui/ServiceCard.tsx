import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { formatServicePrice, localized, localizedArray } from "@/lib/i18n/locale";
import { DynamicIcon } from "@/components/shared/DynamicIcon";
import { Badge } from "@/components/ui/Badge";
import type { Locale, Service } from "@/types/database";

export function ServiceCard({
  service,
  locale,
  maxFeatures = 3,
}: {
  service: Service;
  locale: Locale;
  maxFeatures?: number;
}) {
  const dict = getDictionary(locale);
  const features = localizedArray(
    service as unknown as Record<string, unknown>,
    "features",
    locale
  ).slice(0, maxFeatures);
  const price = formatServicePrice(service, locale);

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-6 shadow-sm hover:border-[#2563EB]/60 dark:hover:border-[#22D3EE]/60 transition-colors">
      <div>
        <div className="flex items-center justify-between gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-[#22D3EE]">
            <DynamicIcon name={service.icon_name} className="h-5 w-5" />
          </div>
          {service.is_primary_focus && (
            <Badge variant="purple">{dict.common.primaryFocus}</Badge>
          )}
        </div>

        <h3 className="mt-4 text-lg font-bold text-[#111827] dark:text-[#F8FAFC]">
          {localized(service as unknown as Record<string, unknown>, "title", locale)}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {localized(
            service as unknown as Record<string, unknown>,
            "short_description",
            locale
          )}
        </p>

        {features.length > 0 && (
          <ul className="mt-4 space-y-1.5">
            {features.map((feat, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300"
              >
                <CheckCircle2 className="h-3.5 w-3.5 mt-0.5 shrink-0 text-[#2563EB] dark:text-[#22D3EE]" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800 pt-4">
        <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
          {price.text}
        </span>
        <Link
          href={`/services/${service.slug}`}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] dark:text-[#22D3EE] hover:underline"
        >
          <span>{dict.common.learnMore}</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
