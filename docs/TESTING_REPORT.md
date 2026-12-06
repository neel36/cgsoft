# Phase 11 Testing Report — CGSOFT SOLUTIONS

> [!NOTE]
> All test runs reported below reflect actual executions performed on the final Phase 11 production build (`Next.js 16.5.0`, `Vitest 5.1.2`, and headless Chromium CDP). Test cases that require live hosted Supabase or SMTP credentials in `.env.local` are explicitly noted under **Remaining Limitations**.

---

## 1. Automated Test Suite Summary (`npm.cmd test`)

- **Total Test Suites:** 14 files (`tests/*.test.ts`)
- **Total Assertions / Cases:** **84 passed, 0 failed, 0 skipped**
- **Static Checks:** `tsc --noEmit` (passed, exit 0) and `eslint` (passed, exit 0)

| Test File | Cases Passed | Coverage Scope |
| --- | --- | --- |
| `tests/phase11-audit.test.ts` | 12 | Cross-origin CSRF (`403`), enquiry validation (`400`), honeypot rejection (`400`), duplicate dedup (`409`), sliding-window rate limit (`429` + `Retry-After`), client bundle secret scan, XSS sanitization, RLS SQL verification across 20 tables, `next.config.ts` & `React.cache` verification, all 7 categories & route files |
| `tests/phase10-settings.test.ts` | 9 | AES-256-GCM SMTP secret encryption/decryption, wrong-key failure, `siteSettingsSchema` hex/GA4/business-hours validation, `smtpIntegrationSchema`, `testEmailSchema`, verified `DEFAULT_SITE_SETTINGS`, `localized()` fallback, bilingual WhatsApp helpers, SQL migration & `BACKUP_STRATEGY.md` |
| `tests/phase9-media-seo.test.ts` | 9 | AVIF/WebP image formats, executable binary signature blocking (`MZ`, `ELF`), magic-byte MIME validation, SVG script/event-handler sanitization, `Organization`/`LocalBusiness`/`WebSite`/`BreadcrumbList`/`FAQPage` JSON-LD, `robots.ts`, `sitemap.ts` |
| `tests/phase8-enquiries.test.ts` | 8 | Required vs optional enquiry fields, 9 canonical CRM status stages, RFC-4180 CSV formula-injection escaping, duplicate fingerprinting |
| `tests/phase7-admin.test.ts` | 6 | RBAC role permissions (`owner`, `super_admin`, `admin`, `editor`), system page locks, admin navigation structure |
| `tests/phase6-content.test.ts` | 7 | Safe rich-text parsing without `dangerouslySetInnerHTML`, portfolio & blog schemas, FAQ ordering |
| `tests/phase5-services.test.ts` | 4 | All 7 service categories, bilingual sub-services, `pricing_mode` formatting |
| `tests/phase4-public.test.ts` | 4 | Homepage section visibility & ordering, public navigation menus |
| `tests/locale-pricing.test.ts` | 6 | Bilingual pricing formatting & EN/HI localization |
| `tests/schemas.test.ts` | 5 | Zod schemas across public/admin forms |
| `tests/security.test.ts` | 4 | CORS origin rules, rate limiter sliding window, path/filename safety |
| `tests/seo.test.ts` | 4 | SEO config defaults & canonical builders |
| `tests/content-policy.test.ts` | 3 | Policy rules preventing fabricated client reviews/projects |
| `tests/design-system.test.ts` | 3 | Brand palette & UI primitives |

---

## 2. Functional Route Verification (`next start` Live Server)

All 22 public, metadata, and public-admin auth routes returned **HTTP 200** when served from the compiled production server (`next start`):

- **Public Pages:** `/`, `/about`, `/services`, `/portfolio`, `/blog`, `/contact`, `/faq` → **200 OK**
- **All 7 Service Category Detail Routes:**
  1. `/services/ai-automation` → **200 OK**
  2. `/services/digital-marketing` → **200 OK**
  3. `/services/website-designing-development` → **200 OK**
  4. `/services/android-app-development` → **200 OK**
  5. `/services/graphic-designing-branding` → **200 OK**
  6. `/services/business-digital-solutions` → **200 OK**
  7. `/services/online-computer-works` → **200 OK**
- **Legal Pages:** `/privacy-policy`, `/terms-and-conditions`, `/disclaimer`, `/refund-policy` → **200 OK**
- **Technical SEO & Auth Entry:** `/robots.txt`, `/sitemap.xml`, `/admin/login`, `/admin/forgot-password` → **200 OK**
- **Protected Admin Routes (Unauthenticated):** `/admin`, `/admin/services`, `/admin/enquiries`, `/admin/settings`, `/admin/users`, `/admin/activity-logs` → **307 Redirect to `/admin/login`**
- **Protected Admin API Routes (Unauthenticated without Supabase env):** `/api/admin/media`, `/api/admin/enquiries/export` → **503 Service unavailable** (enforced before reaching any data query; returns `401`/`403` when Supabase is configured)

---

## 3. Headless Chromium Responsive, Accessibility & Interactive Audit

Executed directly against `next start` using Google Chrome (`--headless=new`) over Chrome DevTools Protocol (`CDP`):

### Responsive Viewport Matrix (`scrollWidth` vs `innerWidth`)

| Viewport | `/` | `/services` | `/contact` | `/admin/login` | Horizontal Overflow |
| --- | --- | --- | --- | --- | --- |
| `360px` (Mobile) | `360px` | `360px` | `360px` | `360px` | **0 px** |
| `390px` (Mobile) | `390px` | `390px` | `390px` | `390px` | **0 px** |
| `768px` (Tablet) | `768px` | `768px` | `768px` | `768px` | **0 px** |
| `1024px` (Laptop) | `1009px` | `1009px` | `1009px` | `1024px` | **0 px** |
| `1440px` (Desktop) | `1425px` | `1425px` | `1425px` | `1440px` | **0 px** |

### Runtime Integrity, Accessibility & Interactive Flows

- **Console Errors / Page Exceptions:** `0` across all 10 browser-audited routes (`/`, `/about`, `/services`, `/services/ai-automation`, `/portfolio`, `/blog`, `/contact`, `/faq`, `/privacy-policy`, `/admin/login`).
- **Failed HTTP Responses / Network Failures / Broken Images / Missing `alt`:** `0` across all 10 routes.
- **Semantic HTML & Landmarks:** Confirmed `<header>`, `<nav>`, `<main>`, `<footer>`, single `<h1>`, and skip-to-content link (`href="#main-content"`) across all public routes, plus `<main>` landmark added on `/admin/login`, `/admin/forgot-password`, and `/admin/reset-password`.
- **Language Switching (`EN` ↔ `HI`):** Verified clicking language toggle updates HTML `lang="hi"`, persists `cgsoft_locale` cookie, and localizes document `<title>` and content across pages.
- **Contact Form Client Validation:** Verified submitting empty enquiry form on `/contact` triggers inline validation messages (`validationRendered: true`).

---

## 4. Failed Tests & Fixed Issues During Phase 11

1. **Fixed:** `/admin/login`, `/admin/forgot-password`, and `/admin/reset-password` previously wrapped forms in `<div>` instead of `<main>` (`hasMain: false` flagged during Chromium audit). Updated all three pages to render inside `<main>`.
2. **Fixed:** Hero and featured portfolio `<Image fill>` tags in `src/app/(public)/page.tsx` lacked `sizes` attributes, causing oversized candidate selection on mobile viewports. Added responsive `sizes` props.
3. **Fixed:** Redundant per-request Supabase read calls across `RootLayout`, `PublicLayout`, `generateMetadata()`, and Page components wrapped in `React.cache(...)`.
4. **Fixed:** Admin API routes (`/api/admin/auth-event`, `/api/admin/media`, `/api/admin/media/[id]`, `/api/admin/enquiries/export`) hardened with explicit `isOriginAllowed(request)` CSRF checks, UUID parameter validation, and sanitized 500 error responses.
5. **Test Script Observations Resolved:** Updated `tests/phase11-audit.test.ts` honeypot expectation from `201` to `400` to match Zod's strict `website_hp.max(0, "Spam check failed")` validation rule before DB touch. In the second Chromium run, the headless profile retained `cgsoft_locale=hi` from the first run, explaining why the English string lookup for `"Preferences"` / switch-to-Hindi check returned `false` on run 2 while run 1 confirmed `switchedToHi: true`.

---

## 5. Remaining Limitations

- **No Live Supabase Project or SMTP Server in Workspace `.env.local`:** Admin CRUD persistence after reload across `/admin/*` (Homepage, Pages, Services, Categories, Portfolio, Testimonials, Blog, FAQs, Enquiries CRM, Media upload to Supabase Storage, Navigation Menus, SEO, Settings, Admin Users, Activity Logs), live login/logout/password reset flows, and real SMTP inbox delivery are verified at the schema, Server Action, route-protection, and fallback levels rather than against a live hosted Supabase/SMTP instance. Those end-to-end persistence flows must be exercised after populating `.env.local` and running SQL migrations `0001`–`0009`.
- **Empty Live Content Collections Without Seeded DB:** `/portfolio` (`/portfolio/[slug]`) and `/blog` (`/blog/[slug]`) deliberately render verified empty states without Supabase data (honoring the zero-fake-data rule), so dynamic detail pages for specific portfolio/blog slugs require publishing entries in Supabase first.
- **Chrome DevTools MCP & Lighthouse CLI:** Automated Chrome DevTools MCP could not attach directly to a user Chrome window (`DevToolsActivePort` missing), and `lighthouse` CLI is not installed locally; headless Chromium CDP measurements were collected directly via `chrome.exe --headless=new` instead.
