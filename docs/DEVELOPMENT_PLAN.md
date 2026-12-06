# CGSOFT SOLUTIONS — Development Plan

## Phase 1: Project Initialization & Architecture (Complete)
- Next.js App Router, TypeScript, Tailwind CSS, ESLint, Lucide Icons, Zod, React Hook Form, Supabase JS & SSR clients.
- Modular folder structure (`src/app`, `src/components/{ui,layout,common,forms,sections}`, `src/features/*`, `src/lib/{supabase,validations,seo,utils}`, `src/hooks`, `src/types`, `src/config`, `supabase`, `public/{images,icons}`, `docs`).
- Complete public route structure (`/`, `/about`, `/services`, `/services/[slug]`, `/portfolio`, `/portfolio/[slug]`, `/blog`, `/blog/[slug]`, `/contact`, `/faq`, `/privacy-policy`, `/terms-and-conditions`, `/disclaimer`, `/refund-policy`).
- Complete protected admin route structure (`/admin/login`, `/admin`, `/admin/pages`, `/admin/homepage`, `/admin/services`, `/admin/categories`, `/admin/portfolio`, `/admin/testimonials`, `/admin/blog`, `/admin/faqs`, `/admin/enquiries`, `/admin/leads`, `/admin/media`, `/admin/menus`, `/admin/seo`, `/admin/settings`, `/admin/users`, `/admin/activity-logs`).
- Environment template (`.env.example`) and core documentation.

## Phase 2: Database Schema, RLS & Verified Seed
- Versioned migrations in `supabase/migrations/` for tables, triggers, `public.is_admin()`, and storage bucket `cgsoft-media`.
- `supabase/seed.sql` prepopulated exclusively with verified CGSOFT SOLUTIONS business profile and all 7 service categories (defaulting to `"Contact for Pricing"`).

## Phase 3: Core Infrastructure, i18n & Theme System
- Bilingual English (`en`) & Hindi (`hi`) UI dictionaries and dynamic field helpers.
- Light (`#F8FAFC`), Dark (`#0B1020`), and System theme persistence.
- Proxy & server-side admin authentication guards.

## Phase 4: Public Website, Enquiries & SEO
- Database-driven public pages, enquiry forms connected to PostgreSQL, WhatsApp integration, dynamic `sitemap.xml`, `robots.txt`, and Schema.org JSON-LD.

## Phase 5: Dynamic Admin CMS, Lead CRM & Media Library
- Full CRUD modules for Services, Portfolio, Blog, Testimonials, FAQs, Enquiries, Lead CRM, Media Library, SEO Manager, and Website Settings.
- Future incremental enhancements: dedicated `cms_pages` and `navigation_menus` database tables if custom arbitrary pages/menus beyond the current dynamic CMS routes are required.

## Phase 6: Automated Verification & Production Deployment
- TypeScript checks (`npm run typecheck`), ESLint (`npm run lint`), Vitest unit suite (`npm test`), Next.js production build (`npm run build`), and Vercel + custom domain (`www.cgsoft.in`) deployment.
