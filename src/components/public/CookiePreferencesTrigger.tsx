"use client";

export function CookiePreferencesTrigger({ locale }: { locale: "en" | "hi" }) {
  return (
    <button
      type="button"
      onClick={() => {
        if (typeof window !== "undefined") {
          window.dispatchEvent(new Event("cgsoft-open-cookie-prefs"));
        }
      }}
      className="hover:text-[#2563EB] dark:hover:text-[#22D3EE]"
    >
      {locale === "hi" ? "कुकी प्राथमिकताएं" : "Cookie Preferences"}
    </button>
  );
}
