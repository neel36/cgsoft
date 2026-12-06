import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import { CallButton } from "@/components/public/CallButton";

export function CtaSection({
  title,
  subtitle,
  primaryLabel,
  primaryHref = "/contact",
  whatsappHref,
  whatsappLabel,
  phone,
}: {
  title: string;
  subtitle: string;
  primaryLabel: string;
  primaryHref?: string;
  whatsappHref?: string;
  whatsappLabel?: string;
  phone?: string;
}) {
  return (
    <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-3xl brand-gradient p-7 sm:p-12 text-white shadow-lg shadow-blue-600/20">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-2xl space-y-3">
            <h2 className="text-2xl sm:text-3xl font-bold">{title}</h2>
            <p className="text-sm sm:text-base text-blue-100">{subtitle}</p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href={primaryHref}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#2563EB] hover:bg-slate-100 transition-colors"
            >
              <span>{primaryLabel}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            {whatsappHref && whatsappLabel && (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-4 py-3 text-sm font-semibold text-white hover:bg-white/20 transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
                <span>{whatsappLabel}</span>
              </a>
            )}
            {phone && <CallButton phone={phone} variant="light" className="py-3" />}
          </div>
        </div>
      </div>
    </section>
  );
}
