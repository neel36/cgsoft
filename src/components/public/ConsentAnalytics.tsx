"use client";

import { useEffect, useState } from "react";
import Script from "next/script";
import {
  CONSENT_UPDATED_EVENT,
  readCookieConsent,
  type CookieConsentPreferences,
} from "@/components/public/CookieNotice";

const GA4_PATTERN = /^G-[A-Z0-9]+$/i;

export function ConsentAnalytics({
  ga4MeasurementId,
}: {
  ga4MeasurementId?: string | null;
}) {
  const [consented, setConsented] = useState(false);
  const validId =
    ga4MeasurementId && GA4_PATTERN.test(ga4MeasurementId.trim())
      ? ga4MeasurementId.trim()
      : null;

  useEffect(() => {
    if (!validId) return;

    const timer = window.setTimeout(() => {
      const existing = readCookieConsent();
      setConsented(Boolean(existing?.analytics));
    }, 0);

    const onConsentChange = (e: Event) => {
      const detail = (e as CustomEvent<CookieConsentPreferences>).detail;
      setConsented(Boolean(detail?.analytics));
    };

    window.addEventListener(CONSENT_UPDATED_EVENT, onConsentChange);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener(CONSENT_UPDATED_EVENT, onConsentChange);
    };
  }, [validId]);

  if (!validId || !consented) {
    return null;
  }

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(validId)}`}
        strategy="afterInteractive"
      />
      <Script id="cgsoft-ga4-init" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${validId}', { anonymize_ip: true });`}
      </Script>
    </>
  );
}
