# Changelog

## Phase 1 & 2 — Foundation, Architecture, Schema, RLS & Seed
- Scaffolded Next.js 16 App Router + TypeScript + Tailwind CSS v4 + ESLint project with modular `components/{ui,layout,common,forms,sections}`, `features/*`, `lib/{supabase,validations,seo,utils}`, `hooks`, `types`, `config`, and `public/{images,icons}` structure.
- Added all Phase 1 public routes (including `/portfolio/[slug]`, `/privacy-policy`, `/terms-and-conditions`, `/disclaimer`, `/refund-policy`) and admin routes (`/admin/pages`, `/admin/homepage`, `/admin/categories`, `/admin/menus`, `/admin/users`, `/admin/activity-logs`).
- Configured `next.config.ts` image remote patterns for Supabase Storage.
- Added `.env.example` (Supabase, Site URL, and SMTP variables), `README.md`, `docs/ARCHITECTURE.md`, `docs/DEVELOPMENT_PLAN.md`, `docs/ENVIRONMENT_SETUP.md`, `docs/DATABASE.md`, and `docs/DEPLOYMENT.md`.
- Created Supabase migrations (`202612050001_initial_schema.sql`, `202612050002_storage_policies.sql`, `202612050003_phase2_complete_schema.sql`) covering all 19 Phase 2 tables + CRM tables, soft deletes, draft/published states, `public.is_admin()`, private `cgsoft-private` bucket, and strict Row Level Security.
- Implemented Auth Forgot Password (`/admin/forgot-password`), Password Reset (`/admin/reset-password`), PKCE/OTP callback (`/auth/callback`), sliding-window rate limiting, CORS origin validation, and security headers.
- Added `scripts/bootstrap-admin.mjs` (owner-admin provisioning) and `scripts/verify-supabase.mjs` (live table & RLS verification).

## Phase 3 & 4 — Core Architecture, Public Website & SEO
- Implemented Supabase browser, server, public, and service-role clients plus Next 16 `src/proxy.ts` admin session & role guard.
- Implemented bilingual English (`en`) & Hindi (`hi`) localization (`dictionaries.ts`, `locale.ts`) and Light / Dark / System theme switching (`AppPreferencesProvider.tsx`) with brand palette (`#2563EB`, `#6D28D9`, `#0B1020`, `#F8FAFC`, `#22D3EE`).
- Built all public routes (`/`, `/services`, `/services/[slug]`, `/about`, `/portfolio`, `/blog`, `/blog/[slug]`, `/faq`, `/contact`), `POST /api/enquiries`, `sitemap.ts`, `robots.ts`, and Schema.org JSON-LD.

## Phase 5 & 6 — Admin CMS, Lead CRM, Testing & Build Verification
- Built Supabase Auth login (`/admin/login`) and protected `/admin/*` layout and Server Actions (`src/lib/actions/admin.ts`).
- Implemented complete Admin modules: Dashboard, Services, Portfolio, Blog, Testimonials, FAQs, Enquiries (with one-click Convert to Lead), Lead Management CRM (with activity timeline), Media Library (`/api/admin/media`), SEO Manager, and Website Configuration.
- Added Vitest suite (`tests/*.test.ts`) and verified `typecheck`, `lint`, `test` (18/18 passed), and `next build`.

## Phase 3 — Complete Design System & UI Components
- Enhanced `src/app/globals.css` with consistent brand tokens (`#2563EB`, `#6D28D9`, `#0B1020`, `#F8FAFC`, `#22D3EE`, `#111827`), Devanagari font fallbacks (`Noto Sans Devanagari`), `overflow-x: clip` horizontal overflow protection, and `:focus-visible` keyboard rings.
- Built complete reusable UI component library in `src/components/ui/`: `Button`, `IconButton`, `Card` (`CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`), `ServiceCard`, `SectionHeading`, `Badge`, `StatusBadge`, `Input`, `Textarea`, `Select`, `Checkbox`, `RadioGroup`, `Modal`/`Dialog`, `ConfirmDialog`, `Dropdown`, `Tabs`, `Accordion`, `Tooltip`, `ToastProvider`/`useToast`, `Pagination`, `DataTable`, `Skeleton`/`CardSkeleton`/`TableSkeleton`, `EmptyState`, and `ErrorState`.
- Built public section & CTA components: `HeroSection`, `CtaSection`, `Breadcrumbs`, and `CallButton`.
- Built admin components: `DashboardCard`, `SearchFilterBar`, `FormLayout`/`FormSection`, `RichTextEditor`, `ImageUploadDropzone`, and `AdminNotifications`.
- Integrated design-system components across `RootLayout`, Home, Service/Blog/Portfolio detail pages, Admin Dashboard, `BlogManager`, `MediaManager`, and `EnquiriesManager`.
- Added `tests/design-system.test.ts` (25/25 Vitest tests passing) and verified `tsc --noEmit`, `eslint`, and `next build`.

## Phase 4 — Public Website & Complete Dynamic Homepage
- Added migration `202612050004_phase4_public_cms_fields.sql` and extended `seed.sql` for homepage `section_order`, visibility toggles, hero image/CTA links, 6 Why Choose items, 5 Working Process steps, 8 About sub-sections, Business Hours, Google Maps URLs, Footer copy, and `enquiries.project_budget`.
- Updated `Navbar.tsx` to load header links dynamically from `navigation_menus`, render a Services dropdown with all published services, sticky header, `Get a Quote` CTA, and mobile hamburger menu.
- Built complete dynamic 10-section Homepage (`src/app/(public)/page.tsx`), 8-section `/about`, Contact page with Google Maps embed/directions & click-to-call/email/WhatsApp, `CookieNotice.tsx`, custom `not-found.tsx`, `error.tsx`, and `loading.tsx`.
- Built Admin Homepage Hero, Visibility & Section Reordering editor (`/admin/homepage`) and expanded `SettingsManager.tsx`.

## Phase 5 — Complete Service Management & Service Detail Pages
- Added migration `202612050005_phase5_services_module.sql` adding `benefits_en/hi`, `sub_services_en/hi`, and `pricing_mode` (`fixed`, `starting`, `custom_quotation`, `contact_for_pricing`) to `public.services`.
- Populated all 7 service categories and every specified sub-service in English and Hindi in `defaults.ts` and `seed.sql` (defaulting to `contact_for_pricing`).
- Upgraded `/services` listing page (highlighting AI Automation Services and Digital Marketing Services prominently) and `/services/[slug]` detail pages (Hero Banner, Overview, Sub-services, Features, Benefits, Deliverables, 5-step Working Process, FAQs, Related Services, Get a Quote, and contextual WhatsApp Enquiry message).
- Upgraded Admin `/admin/services` and `/admin/categories` with full CRUD, Up/Down reordering, Publish/Unpublish toggles, Featured toggles, and bilingual editing.


## Phase 6 — Portfolio, Blog, Testimonials, FAQ & Editable Legal Pages
- Hardened rich-text sanitization (`sanitizeRichContent` & `parseSafeRichBlocks`) and added `SafeRichText` for secure Markdown/rich-content rendering without `dangerouslySetInnerHTML`.
- Completed `/portfolio` and `/portfolio/[slug]` with 6 bilingual categories (`PortfolioExplorer`), breadcrumbs, multi-image `gallery_urls` viewer, and genuine-only empty states (zero fake projects).
- Completed `/blog` and `/blog/[slug]` with search, category & tag filtering, pagination (`BlogExplorer`), reading time, `SocialShareBar` (WhatsApp, LinkedIn, X/Twitter, Copy Link), related posts, and publish-date support in Admin.
- Completed dynamic Testimonials & FAQ management (`TestimonialsManager`, `FaqsManager`, `FaqExplorer`) with display-order reordering, publish toggles, confirmation dialogs, and automatic homepage hiding when zero testimonials are published.
- Added database-backed editable Legal & CMS pages (`/privacy-policy`, `/terms-and-conditions`, `/disclaimer`, `/refund-policy`) via `public.pages`, seeded review templates in `supabase/seed.sql`, and built `/admin/pages` (`PagesManager`).

## Phase 7 — Complete Admin Dashboard, Dynamic CMS, RBAC & Audit Logs
- Added SQL migration `supabase/migrations/202612050006_phase7_cms_pages_rbac.sql` adding `featured_image_url` and page-level SEO fields to `public.pages`, initializing the `home` system page row, and locking system page flags (`is_system`).
- Upgraded `AdminShell` with responsive top-bar breadcrumbs, searchable quick-module jump command dropdown, interactive Admin Profile Menu (Owner/Administrator/Editor role badge), and `/admin/(dashboard)/loading.tsx` skeleton state.
- Upgraded `/admin` Dashboard with live KPI metrics (Total Enquiries, New Enquiries, Pending Enquiries, Completed Projects, Total Services, Published Blog Posts), Quick Actions bar, conditional live-data Enquiry Pipeline Distribution chart, Recent Enquiries, and Recent Admin Activities.
- Expanded `HomepageManager` into structured forms for Hero, About, Why Choose Us (`page_sections`), Working Process (`page_sections`), Bottom CTA, Footer Content, section visibility toggles, and display ordering.
- Upgraded `PagesManager` and added dynamic public `[slug]` custom page rendering with featured image, SEO metadata, draft/publish toggles, custom page deletion confirmation, and server-side protected system route locks (`home`, `about`, `services`, `portfolio`, `blog`, `contact`, `faq`, legal pages).
- Built database-backed `MenusManager` for `/admin/menus` (`header`, dropdown `parent_id` items, `footer_services`, `footer_company`, `footer_legal`) synced with `Navbar` dropdowns and `Footer`.
- Added RBAC helpers (`src/lib/auth/rbac.ts`, `assertAdminPermission`), role & active-status management in `/admin/users` (`AdminUsersManager`), sanitized audit logging (`src/lib/auth/activity.ts` + `/api/admin/auth-event`), and searchable/paginated `ActivityLogsViewer`.
- Added search, status/category filters, sorting, and pagination across `ServicesManager`, `ServiceCategoriesManager`, `PortfolioManager`, `BlogManager`, `TestimonialsManager`, and `FaqsManager`.

## Phase 8 — Enquiry Management, 9-Stage Lead CRM, Follow-ups, CSV Export & Notifications
- Added SQL migration `supabase/migrations/202612050007_phase8_enquiries_crm_upgrade.sql` making `enquiries.email` optional, adding `follow_up_at` and `follow_up_status`, and updating statuses to the 9 canonical Phase 8 stages (`new`, `contacted`, `interested`, `quotation_sent`, `negotiation`, `confirmed`, `in_progress`, `completed`, `cancelled`).
- Updated `enquirySubmissionSchema` and `EnquiryForm` so Full Name, Mobile Number, Interested Service, and Message are required while Email, Business Name, and Project Budget are optional; added quote tracking (`/contact?type=quote`), portfolio project enquiries (`/portfolio/[slug]`), optional Turnstile CAPTCHA widget, and non-blocking WhatsApp CTA click telemetry (`/api/tracking/whatsapp`).
- Added duplicate submission deduplication (`src/lib/security/spam.ts`), SMTP transactional email notifications (`src/lib/notifications/enquiry.ts`), and optional Official Meta WhatsApp Cloud API notification support.
- Upgraded `/admin/enquiries` (`EnquiriesManager`) with 9-stage status updates, private `enquiry_notes` (Add, Edit, History), follow-up scheduling & overdue/upcoming reminders (`AdminNotifications` & `/admin` Dashboard), multi-criteria search/filters/sorting/pagination, click-to-call & WhatsApp shortcuts, and authenticated RFC-4180 formula-safe CSV export (`/api/admin/enquiries/export`).

## Phase 9 — Media Library, Image Optimization, Technical SEO & Local SEO
- Added SQL migration `supabase/migrations/202612050008_phase9_media_and_seo.sql` adding `google_site_verification` & `google_business_profile_url` to `site_settings`, `focus_keyword` & Open Graph title/description overrides to `seo_metadata` / `seo_configs`, and `image/avif` support in Supabase Storage buckets.
- Built server-side media validation (`src/lib/security/media.ts`) checking executable extension blacklists, binary executable signatures (MZ/ELF/shebang/Mach-O), magic-byte headers (JPEG, PNG, WebP, AVIF, GIF, PDF), and XSS-safe SVG sanitization; enabled `images.formats: ["image/avif", "image/webp"]` in `next.config.ts`.
- Upgraded `/api/admin/media` and `/api/admin/media/[id]` with `PATCH` rename, active published-content reference scanning prior to deletion (`409 Conflict` warning unless `?force=true`), and upgraded `MediaManager` + `ImageUploadDropzone` with client-side WebP optimization, preview modal, search, file-type filters, size/date metadata, and Next.js `<Image>`.
- Upgraded `src/lib/seo/metadata.ts`, `Breadcrumbs` (`BreadcrumbList` JSON-LD), `(public)/layout.tsx` (`Organization` + `LocalBusiness` & `WebSite` JSON-LD), root `layout.tsx` (`google_site_verification`), `src/app/sitemap.ts` (dynamic custom pages + `noindex` filtering), `SeoManager`, and `SettingsManager` Local SEO NAP & GBP settings.

## Phase 10 — Website Settings, Language, Brand Themes & Integrations
- Added SQL migration `supabase/migrations/202612050009_phase10_settings_integrations.sql` extending `public.site_settings` with dynamic brand colors (`primary_color`, `secondary_color`, `accent_color`), analytics IDs (`ga4_measurement_id`, `other_analytics_id`), structured Business Hours (`working_days_en/hi`, `opening_time`, `closing_time`, `weekly_off_en/hi`, `holiday_notice_en/hi`), and configurable Cookie Notice fields, plus RLS-protected admin-only `public.integration_settings`.
- Implemented AES-256-GCM secret encryption (`src/lib/security/crypto.ts`) for Admin-managed SMTP credentials in `integration_settings`, runtime env-var fallback (`resolveSmtpRuntimeConfig()`), `saveSmtpIntegrationAction()`, and `sendTestEmailAction()` with a Test Email trigger in `SettingsManager`.
- Wired dynamic CSS brand color variables (`--brand-primary`, `--brand-secondary`, `--brand-accent`) onto `<html>` in `src/app/layout.tsx` and `src/app/globals.css`, plus color pickers and default-theme controls in `/admin/settings`.
- Upgraded URL language preservation (`?lang=en|hi` in `src/proxy.ts`, `x-cgsoft-locale` SSR forwarding in `getRequestPreferences()`, URL sync in `AppPreferencesProvider`, and `fallbackLocale` in `localized()`).
- Upgraded `CookieNotice` with granular consent controls (`Accept All`, `Reject Non-Essential`, `Manage Preferences` dialog, and Footer `CookiePreferencesTrigger`) gating GA4 script execution in `ConsentAnalytics` until analytics consent is granted.
- Rendered structured Business Hours, Weekly Off, and optional Holiday/Closed Notice on `/contact` and added `docs/BACKUP_STRATEGY.md` covering Database, Media, Migration, Recovery, and Backup Schedule procedures.

## Phase 11 — Complete Testing, Security Audit & Performance Optimization
- Wrapped all 16 public CMS & preference query helpers in `src/lib/cms/queries.ts` with `React.cache(...)` to eliminate duplicate per-request database lookups across layouts, `generateMetadata()`, and page renders.
- Optimized `next.config.ts` (`poweredByHeader: false`, `compress: true`, `experimental.optimizePackageImports: ["lucide-react"]`) and added responsive `sizes` props to `<Image fill>` elements in `src/app/(public)/page.tsx`.
- Hardened security headers & cookies in `src/proxy.ts` (`Content-Security-Policy`, `Strict-Transport-Security`, `Cross-Origin-Opener-Policy`, `X-Permitted-Cross-Domain-Policies`, HTTPS `secure` flag on `cgsoft_locale`) and added `isOriginAllowed(request)` CSRF origin validation, UUID parameter guards, and sanitized 500 error responses across `/api/admin/auth-event`, `/api/admin/media`, `/api/admin/media/[id]`, and `/api/admin/enquiries/export`.
- Added `<main>` semantic landmarks across `/admin/login`, `/admin/forgot-password`, and `/admin/reset-password`, plus a keyboard skip-to-main-content link and `<main id="main-content">` in `src/app/(public)/layout.tsx`.
- Added `tests/phase11-audit.test.ts` (84/84 total Vitest assertions passing), ran live headless Chromium CDP audits across `360px`–`1440px` viewports, and documented findings in `docs/TESTING_REPORT.md`, `docs/SECURITY_AUDIT.md`, and `docs/PERFORMANCE_REPORT.md`.

## Phase 12 — GitHub, Vercel & Production Deployment Preparation
- Added `vercel.json` with Next.js framework build configuration, non-www (`cgsoft.in`) → `https://www.cgsoft.in` canonical 308 redirect, immutable static asset cache headers, and `no-store` headers for `/admin` and `/api/admin`.
- Aligned `.env.example` and `docs/ENVIRONMENT_SETUP.md` with exact runtime environment variables (`SETTINGS_ENCRYPTION_KEY`, `SMTP_PASS`, `SMTP_FROM`, `ENQUIRY_NOTIFY_EMAIL`, Cloudflare Turnstile, and WhatsApp Cloud API options) with zero committed secrets.
- Updated `docs/DEPLOYMENT.md`, `docs/DATABASE.md`, and `README.md` with all 9 ordered SQL migrations (`202612050001`–`202612050009`), Supabase auth redirect URLs, Vercel DNS/SSL domain steps, and the live `https://www.cgsoft.in` post-deployment verification checklist.
- Authored `docs/ADMIN_USER_GUIDE.md` covering login/password reset, homepage, services, categories, portfolio, blog, enquiries CRM, media uploads, SEO, bilingual EN/HI content, settings, and SMTP testing.
- Added `tests/phase12-deploy.test.ts` verifying `vercel.json`, `.gitignore`, `.env.example`, canonical `https://www.cgsoft.in` robots/sitemap generation, and all Phase 12 deliverables.

### Brand Logo & Icon Integration
- Added `public/images/cgsoft-logo.png` (horizontal wordmark logo) and `public/icons/cgsoft-icon.png`, `src/app/icon.png`, `src/app/apple-icon.png` (circular emblem icon).
- Wired the logo and icon across `Navbar` (mobile icon + desktop horizontal logo), `Footer`, `AdminShell` sidebar, `AdminLoginForm`, `ForgotPasswordForm`, `ResetPasswordForm`, `RootLayout` metadata icons, OpenGraph/JSON-LD canonical resolution (`src/lib/seo/metadata.ts`), `DEFAULT_SITE_SETTINGS`, `supabase/seed.sql`, and `supabase/migrations/202612060010_brand_logo_icon_defaults.sql`.
