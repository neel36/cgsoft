import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, MessageCircle, Sparkles } from "lucide-react";
import { CallButton } from "@/components/public/CallButton";

export function HeroSection({
  badge,
  title,
  subtitle,
  description,
  primaryCta,
  secondaryCta,
  whatsappHref,
  whatsappLabel,
  phone,
  rightContent,
}: {
  badge?: string;
  title: string;
  subtitle?: string;
  description?: string;
  primaryCta?: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
  whatsappHref?: string;
  whatsappLabel?: string;
  phone?: string;
  rightContent?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden border-b border-slate-200/80 dark:border-slate-800/80">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,rgba(37,99,235,0.14),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(109,40,217,0.12),transparent_55%)] dark:bg-[radial-gradient(ellipse_at_top_right,rgba(37,99,235,0.22),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(34,211,238,0.12),transparent_55%)]"
      />
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div
          className={
            rightContent
              ? "grid items-center gap-10 lg:grid-cols-12"
              : "max-w-3xl space-y-5"
          }
        >
          <div className={rightContent ? "lg:col-span-7 space-y-5" : "space-y-5"}>
            {badge && (
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 dark:border-cyan-500/30 bg-blue-50/90 dark:bg-blue-950/50 px-3.5 py-1.5 text-xs font-semibold text-[#2563EB] dark:text-[#22D3EE]">
                <Sparkles className="h-3.5 w-3.5 shrink-0" />
                <span>{badge}</span>
              </div>
            )}

            <h1 className="text-3xl font-extrabold tracking-tight text-[#111827] dark:text-[#F8FAFC] sm:text-4xl lg:text-5xl leading-[1.15]">
              <span className="brand-gradient-text">{title}</span>
            </h1>

            {subtitle && (
              <p className="max-w-2xl text-base sm:text-lg leading-relaxed text-slate-600 dark:text-slate-300">
                {subtitle}
              </p>
            )}

            {description && (
              <p className="max-w-2xl text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                {description}
              </p>
            )}

            {(primaryCta || secondaryCta || whatsappHref || phone) && (
              <div className="flex flex-wrap items-center gap-3 pt-2">
                {primaryCta && (
                  <Link
                    href={primaryCta.href}
                    className="inline-flex items-center gap-2 rounded-xl brand-gradient px-5 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/20 hover:opacity-95 transition-opacity"
                  >
                    <span>{primaryCta.label}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                )}

                {secondaryCta && (
                  <Link
                    href={secondaryCta.href}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111936] px-5 py-3 text-sm font-semibold text-[#111827] dark:text-[#F8FAFC] hover:border-[#2563EB] dark:hover:border-[#22D3EE] transition-colors"
                  >
                    <span>{secondaryCta.label}</span>
                  </Link>
                )}

                {whatsappHref && whatsappLabel && (
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-3 text-sm font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition-colors"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>{whatsappLabel}</span>
                  </a>
                )}

                {phone && <CallButton phone={phone} className="py-3" />}
              </div>
            )}
          </div>

          {rightContent && <div className="lg:col-span-5 space-y-4">{rightContent}</div>}
        </div>
      </div>
    </section>
  );
}
