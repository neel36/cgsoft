"use client";

import { useEffect, useState } from "react";
import Script from "next/script";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2, MessageCircle, Send } from "lucide-react";
import { useAppPreferences } from "@/components/shared/AppPreferencesProvider";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { buildWhatsAppUrl, localized } from "@/lib/i18n/locale";
import { enquirySubmissionSchema } from "@/lib/validations/schemas";
import type { Service, SiteSettings } from "@/types/database";
import type { z } from "zod";

type EnquiryFormInput = z.input<typeof enquirySubmissionSchema>;

export function EnquiryForm({
  services,
  settings,
  defaultServiceSlug,
  sourcePage = "/contact",
}: {
  services: Service[];
  settings: SiteSettings;
  defaultServiceSlug?: string;
  sourcePage?: string;
}) {
  const { locale } = useAppPreferences();
  const dict = getDictionary(locale);
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const turnstileSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  const matchedService = defaultServiceSlug
    ? services.find((s) => s.slug === defaultServiceSlug)
    : undefined;

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EnquiryFormInput>({
    resolver: zodResolver(enquirySubmissionSchema),
    defaultValues: {
      full_name: "",
      email: "",
      phone: "",
      company_name: "",
      service_id: matchedService?.id || "",
      service_interest: matchedService
        ? localized(matchedService as unknown as Record<string, unknown>, "title", locale)
        : "",
      project_budget: "",
      subject: "",
      message: "",
      preferred_contact_method: "whatsapp",
      locale,
      source_page: sourcePage,
      website_hp: "",
    },
  });

  useEffect(() => {
    if (!turnstileSiteKey || typeof window === "undefined") return;
    (window as unknown as Record<string, (token: string) => void>).onCgsoftTurnstile = (
      token: string
    ) => {
      setValue("captcha_token", token);
    };
  }, [turnstileSiteKey, setValue]);

  const onSubmit = async (values: EnquiryFormInput) => {
    setServerError(null);
    const chosenService = services.find((s) => s.id === values.service_id);
    const payload = {
      ...values,
      locale,
      source_page: sourcePage,
      service_id: chosenService ? chosenService.id : "",
      service_interest: chosenService
        ? localized(chosenService as unknown as Record<string, unknown>, "title", locale)
        : values.service_interest || "",
    };

    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setServerError(body.error || dict.contactForm.errorGeneric);
        return;
      }

      setSubmitted(true);
      reset();
    } catch {
      setServerError(dict.contactForm.errorGeneric);
    }
  };

  if (submitted) {
    return (
      <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 p-8 text-center space-y-4">
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600 dark:text-emerald-400" />
        <h3 className="text-xl font-bold text-[#111827] dark:text-[#F8FAFC]">
          {dict.contactForm.successTitle}
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto">
          {dict.contactForm.successBody}
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => setSubmitted(false)}
            className="rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {dict.contactForm.title}
          </button>
          {settings.whatsapp_enabled && (
            <a
              href={buildWhatsAppUrl(
                settings.whatsapp_number,
                localized(
                  settings as unknown as Record<string, unknown>,
                  "whatsapp_default_message",
                  locale
                )
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              <MessageCircle className="h-4 w-4" />
              <span>{dict.common.chatOnWhatsApp}</span>
            </a>
          )}
        </div>
      </div>
    );
  }

  const inputClass =
    "w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1020] px-4 py-2.5 text-sm text-[#111827] dark:text-[#F8FAFC] placeholder:text-slate-400 focus:border-[#2563EB] dark:focus:border-[#22D3EE] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20";

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      <div className="hidden" aria-hidden="true">
        <input type="text" tabIndex={-1} autoComplete="off" {...register("website_hp")} />
      </div>

      {serverError && (
        <div className="rounded-xl border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          {serverError}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-300">
            {dict.contactForm.fullName} *
          </label>
          <input
            type="text"
            placeholder={dict.contactForm.fullNamePlaceholder}
            className={inputClass}
            {...register("full_name")}
          />
          {errors.full_name && (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.full_name.message}</p>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-300">
            {dict.contactForm.phone} *
          </label>
          <input
            type="tel"
            placeholder={dict.contactForm.phonePlaceholder}
            className={inputClass}
            {...register("phone")}
          />
          {errors.phone && (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.phone.message}</p>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-300">
            {dict.contactForm.email} ({locale === "hi" ? "वैकल्पिक" : "Optional"})
          </label>
          <input
            type="email"
            placeholder={dict.contactForm.emailPlaceholder}
            className={inputClass}
            {...register("email")}
          />
          {errors.email && (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.email.message}</p>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-300">
            {dict.contactForm.companyName}
          </label>
          <input
            type="text"
            placeholder={dict.contactForm.companyPlaceholder}
            className={inputClass}
            {...register("company_name")}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-300">
            {dict.contactForm.serviceInterest} *
          </label>
          <select
            className={inputClass}
            defaultValue={matchedService?.id || ""}
            onChange={(e) => {
              const val = e.target.value;
              if (val === "other") {
                setValue("service_id", "", { shouldValidate: true });
                setValue(
                  "service_interest",
                  locale === "hi"
                    ? "कस्टम डिजिटल समाधान / अन्य"
                    : "Custom Digital Solution / Other",
                  { shouldValidate: true }
                );
              } else {
                const svc = services.find((s) => s.id === val);
                setValue("service_id", val, { shouldValidate: true });
                setValue(
                  "service_interest",
                  svc
                    ? localized(svc as unknown as Record<string, unknown>, "title", locale)
                    : "",
                  { shouldValidate: true }
                );
              }
            }}
          >
            <option value="">{dict.contactForm.selectService}</option>
            {services.map((service) => (
              <option key={service.id} value={service.id}>
                {localized(service as unknown as Record<string, unknown>, "title", locale)}
              </option>
            ))}
            <option value="other">
              {locale === "hi"
                ? "कस्टम डिजिटल समाधान / अन्य"
                : "Custom Digital Solution / Other"}
            </option>
          </select>
          {errors.service_id && (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400">
              {errors.service_id.message}
            </p>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-300">
            {dict.contactForm.preferredMethod}
          </label>
          <select className={inputClass} {...register("preferred_contact_method")}>
            <option value="whatsapp">{dict.contactForm.methodWhatsApp}</option>
            <option value="phone">{dict.contactForm.methodPhone}</option>
            <option value="email">{dict.contactForm.methodEmail}</option>
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-300">
            {locale === "hi" ? "प्रोजेक्ट बजट (वैकल्पिक)" : "Project Budget (Optional)"}
          </label>
          <input
            type="text"
            placeholder={locale === "hi" ? "जैसे: ₹15,000 - ₹50,000 या चर्चा करें" : "e.g. ₹15,000 - ₹50,000 or Discuss"}
            className={inputClass}
            {...register("project_budget")}
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-300">
            {dict.contactForm.subject}
          </label>
          <input
            type="text"
            placeholder={dict.contactForm.subjectPlaceholder}
            className={inputClass}
            {...register("subject")}
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-300">
          {dict.contactForm.message} *
        </label>
        <textarea
          rows={4}
          placeholder={dict.contactForm.messagePlaceholder}
          className={inputClass}
          {...register("message")}
        />
        {errors.message && (
          <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.message.message}</p>
        )}
      </div>

      {turnstileSiteKey && (
        <div className="pt-1">
          <Script
            src="https://challenges.cloudflare.com/turnstile/v0/api.js"
            strategy="lazyOnload"
          />
          <div
            className="cf-turnstile"
            data-sitekey={turnstileSiteKey}
            data-callback="onCgsoftTurnstile"
          />
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl brand-gradient px-6 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/25 hover:opacity-95 disabled:opacity-60 transition-all"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>{dict.contactForm.submitting}</span>
          </>
        ) : (
          <>
            <Send className="h-4 w-4" />
            <span>{dict.contactForm.submit}</span>
          </>
        )}
      </button>
    </form>
  );
}
