# CGSOFT SOLUTIONS — System Architecture

## 1. Unified Application Architecture

CGSOFT SOLUTIONS runs as a single Next.js App Router application deployed to Vercel and backed by Supabase (PostgreSQL, Auth, Storage).

- **Public Website:**
  - `/`, `/about`, `/services`, `/services/[slug]`, `/portfolio`, `/portfolio/[slug]`, `/blog`, `/blog/[slug]`, `/contact`, `/faq`, `/privacy-policy`, `/terms-and-conditions`, `/disclaimer`, `/refund-policy`.
  - Server Components query published data from Supabase PostgreSQL (with graceful fallback to verified default business profile/services when database env vars are not yet configured).
  - Supports bilingual rendering (`en` and `hi`) via cookie (`cgsoft_locale`) plus `light`, `dark`, and `system` themes (`cgsoft_theme`).
  - Dynamic SEO via Next.js Metadata API, `sitemap.ts`, `robots.ts`, and Schema.org JSON-LD.

- **Admin Panel (`/admin/*`):**
  - `/admin/login`, `/admin`, `/admin/pages`, `/admin/homepage`, `/admin/services`, `/admin/categories`, `/admin/portfolio`, `/admin/testimonials`, `/admin/blog`, `/admin/faqs`, `/admin/enquiries`, `/admin/leads`, `/admin/media`, `/admin/menus`, `/admin/seo`, `/admin/settings`, `/admin/users`, `/admin/activity-logs`.
  - Protected by Next.js Proxy (`src/proxy.ts`) AND server-side `requireAdmin()` checks on every layout, page, Server Action, and `/api/admin/*` route.
  - Authentication uses Supabase Auth (`@supabase/ssr`), verified against `public.admin_users` (`is_active = true`).

## 2. Directory Layout

```text
src/
  app/
    (public)/          # Public website & legal routes
    admin/             # Login + protected Admin CMS & CRM routes
    api/               # Route handlers (enquiries, admin media)
    robots.ts
    sitemap.ts
  components/
    ui/                # Reusable UI primitives (Card, Badge)
    layout/            # Layout exports (Navbar, Footer, AdminShell)
    common/            # Shared utilities (DynamicIcon, JsonLd, Theme/Locale Provider, WhatsApp)
    forms/             # Validated form components (EnquiryForm, AdminLoginForm)
    sections/          # Page section templates (LegalPageTemplate)
    public/            # Public components
    admin/             # Admin CMS & CRM managers
  features/
    services/          # Service domain exports
    portfolio/         # Portfolio domain exports
    blog/              # Blog domain exports
    enquiries/         # Enquiry & CRM domain exports
    settings/          # Settings & SEO domain exports
  lib/
    actions/           # Protected Admin Server Actions
    auth/              # Admin session & role guards
    cms/               # Typed CMS queries & verified defaults
    i18n/              # EN/HI dictionaries & pricing/WhatsApp helpers
    seo/               # Metadata & Schema.org JSON-LD builders
    supabase/          # Browser, Server, Public, and Service Role clients
    utils/             # Formatting & classname helpers
    validations/       # Zod validation schemas
  hooks/               # Client hooks (usePreferences)
  types/               # Domain & database TypeScript interfaces
  config/              # Brand palette, site config, route constants
supabase/
  migrations/          # Versioned PostgreSQL schema & RLS policies
  seed.sql             # Verified CGSOFT SOLUTIONS business profile & 7 services seed
public/
  images/
  icons/
docs/                  # Architecture, development plan, database, environment, and deployment docs
```

## 3. Security Model

1. **Row Level Security (RLS)** is enabled on every table in `public`.
2. **Public read access** is scoped to published records (`is_published = true`) plus `site_settings` and `seo_configs`.
3. **Public insert access** is allowed only for `enquiries` with server-side Zod validation and honeypot checks.
4. **Admin access** requires an authenticated Supabase user present in `public.admin_users` (`is_active = true`), verified by `public.is_admin()` in SQL and `requireAdmin()` in TypeScript.
5. **No secrets on client:** `SUPABASE_SERVICE_ROLE_KEY` and `SMTP_*` are strictly server-only.
