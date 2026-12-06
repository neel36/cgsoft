import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { Breadcrumbs } from "@/components/sections/Breadcrumbs";
import { SafeRichText } from "@/components/common/SafeRichText";
import type { SiteSettings } from "@/types/database";

export function LegalPageTemplate({
  title,
  subtitle,
  content,
  sections,
  settings,
}: {
  title: string;
  subtitle: string;
  content?: string | null;
  sections?: Array<{ heading: string; body: string }>;
  settings: SiteSettings;
}) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <Breadcrumbs items={[{ label: title }]} />

      <header className="space-y-3 border-b border-slate-200 dark:border-slate-800 pb-6">
        <p className="text-xs font-bold uppercase tracking-widest text-[#2563EB] dark:text-[#22D3EE]">
          {settings.business_name}
        </p>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111827] dark:text-[#F8FAFC]">
          {title}
        </h1>
        {subtitle && (
          <p className="text-sm text-slate-600 dark:text-slate-300">{subtitle}</p>
        )}
      </header>

      {content ? (
        <SafeRichText content={content} />
      ) : (
        <div className="space-y-8">
          {(sections || []).map((section) => (
            <section key={section.heading} className="space-y-2">
              <h2 className="text-lg font-bold text-[#111827] dark:text-[#F8FAFC]">
                {section.heading}
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300">
                {section.body}
              </p>
            </section>
          ))}
        </div>
      )}

      <footer className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-6 space-y-3">
        <h2 className="text-base font-bold text-[#111827] dark:text-[#F8FAFC]">
          {settings.business_name} — Contact
        </h2>
        <div className="grid gap-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
          <p className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-[#2563EB] dark:text-[#22D3EE]" />
            <span>
              {settings.address_line1_en}, {settings.address_line2_en}, {settings.state_en} –{" "}
              {settings.postal_code}, {settings.country_en}
            </span>
          </p>
          <p className="flex items-center gap-2">
            <Mail className="h-4 w-4 text-[#2563EB] dark:text-[#22D3EE]" />
            <a href={`mailto:${settings.email}`} className="hover:underline">
              {settings.email}
            </a>
          </p>
          <p className="flex items-center gap-2">
            <Phone className="h-4 w-4 text-[#2563EB] dark:text-[#22D3EE]" />
            <span>{settings.phone}</span>
          </p>
        </div>
        <div className="pt-1">
          <Link
            href="/contact"
            className="text-xs font-semibold text-[#2563EB] dark:text-[#22D3EE] hover:underline"
          >
            Go to Contact Page →
          </Link>
        </div>
      </footer>
    </div>
  );
}
