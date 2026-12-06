# Performance Audit & Optimization Report — CGSOFT SOLUTIONS

> [!NOTE]
> All timings and bundle measurements below were observed directly from the compiled `next build` (`Next.js 16.5.0` Turbopack) output and headless Chromium (`chrome.exe --headless=new`) CDP execution against `http://127.0.0.1:3201`. **Lighthouse CLI was not installed locally**, so numerical Lighthouse 0–100 composite scores are intentionally omitted rather than fabricated.

---

## 1. Phase 11 Performance Optimizations Applied

1. **Per-Request Database Query Deduplication (`src/lib/cms/queries.ts`):**
   - `RootLayout`, `PublicLayout`, `generateMetadata()`, and individual route components previously invoked `getSiteSettings()`, `getRequestPreferences()`, `getPublishedServices()`, and `getSeoConfig()` multiple times within a single SSR render pass.
   - Wrapped all 16 CMS/preference read helpers in React's `cache(...)` (`import { cache } from "react"`), eliminating duplicate Supabase round trips per request while keeping live CMS edits immediately visible without stale cache windows.
2. **Next.js Production Compiler & Asset Configuration (`next.config.ts`):**
   - Enabled `images: { formats: ["image/avif", "image/webp"] }` for automatic modern image compression.
   - Enabled `experimental: { optimizePackageImports: ["lucide-react"] }` to aggressively tree-shake icon imports.
   - Enabled `compress: true` and `poweredByHeader: false`.
3. **Responsive Image `sizes` Hints (`src/app/(public)/page.tsx`):**
   - Added explicit `sizes="(max-width: 1024px) 100vw, 42vw"` to the priority hero image (`priority`) and `sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"` to portfolio card `<Image fill>` elements.
4. **Fonts, CSS & Third-Party Scripts:**
   - Verified zero render-blocking external CSS `@import` requests or unbundled webfont fetches (`globals.css` uses native system + Devanagari font fallbacks).
   - Verified `ConsentAnalytics.tsx` defers loading `https://www.googletagmanager.com/gtag/js` (`strategy="afterInteractive"`) until explicit visitor analytics consent is granted, preserving initial paint and TBT performance.

---

## 2. Measured Production Build & Chromium CDP Telemetry

### Static Asset Output (`.next/static`)
- **Total Compiled Client JS (all public + admin chunks combined):** `1590.6 KB` (`63.9 KB` total compiled CSS)
- **Secret Leaks in Client Chunks:** `0`

### Headless Chromium Core Web Vitals & Navigation Timing (Live `next start`)

Observed via Chrome DevTools Protocol (`1440×900` desktop, local production server):

- **Homepage `/` Core Web Vitals:**
  - **LCP (Largest Contentful Paint):** **`200 ms` – `224 ms`** (target `<= 2500 ms`)
  - **CLS (Cumulative Layout Shift):** **`0.0014` – `0.0022`** (target `<= 0.1`)
- **Per-Route Navigation Timing (TTFB / DOMContentLoaded / Load):**

| Route | TTFB | DOMContentLoaded | Load Complete | Broken Images |
| --- | --- | --- | --- | --- |
| `/` | `122–123 ms` | `636–670 ms` | `637–796 ms` | `0` |
| `/about` | `124–157 ms` | `279–418 ms` | `280–419 ms` | `0` |
| `/services` | `53–67 ms` | `141–186 ms` | `142–187 ms` | `0` |
| `/services/ai-automation` | `166–200 ms` | `276–366 ms` | `296–369 ms` | `0` |
| `/portfolio` | `43–49 ms` | `106–115 ms` | `122–136 ms` | `0` |
| `/blog` | `41–51 ms` | `107–126 ms` | `120–134 ms` | `0` |
| `/contact` | `44–57 ms` | `153–213 ms` | `1289–2663 ms` *(includes Google Maps `<iframe>` embed)* | `0` |
| `/faq` | `46–53 ms` | `118–146 ms` | `142–166 ms` | `0` |
| `/privacy-policy` | `40–52 ms` | `128–130 ms` | `128–132 ms` | `0` |
| `/admin/login` | `59–81 ms` | `127–149 ms` | `168–237 ms` | `0` |

---

## 3. Remaining Performance Notes & Recommendations

1. **Production Network Latency:** Local loopback timings reflect fallback/cached SSR without Supabase remote network RTT. When connected to Supabase PostgreSQL in production, `React.cache()` ensures each route performs at most one lookup per entity per request.
2. **Future Optional ISR/Tag Revalidation:** Public routes currently use `export const dynamic = "force-dynamic"` so language cookies, query params (`?lang=hi`), and admin CMS updates reflect instantaneously. If high traffic requires edge HTML caching later, migrating non-cookie metadata queries to `unstable_cache` with `revalidateTag` can reduce DB load further.
3. **Lighthouse Verification on Deployed URL:** Run PageSpeed Insights or `npx lighthouse <production-url>` once deployed to HTTPS hosting with live Supabase media assets to record remote CDN-backed Lighthouse Performance and SEO scores.
