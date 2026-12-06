# CGSOFT SOLUTIONS — Complete Business Website & Dynamic CMS

**Tagline:** SMART DIGITAL. SMARTER BUSINESS.  
**Brand Positioning:** AI Automation & Digital Growth Agency  
**Website:** [https://www.cgsoft.in](https://www.cgsoft.in)  
**Email:** contact@cgsoft.in  
**Phone / WhatsApp:** +91 9993030065  
**Address:** Barbhatha Mohalla Main Road, Devri, District Janjgir-Champa, Chhattisgarh – 495687, India.

---

## Overview

Unified Next.js App Router application containing:
1. **Public Business Website:** `/`, `/about`, `/services`, `/services/[slug]`, `/portfolio`, `/portfolio/[slug]`, `/blog`, `/blog/[slug]`, `/contact`, `/faq`, `/privacy-policy`, `/terms-and-conditions`, `/disclaimer`, `/refund-policy`.
2. **Dynamic Admin CMS & Lead CRM:** `/admin/login`, `/admin`, `/admin/pages`, `/admin/homepage`, `/admin/services`, `/admin/categories`, `/admin/portfolio`, `/admin/testimonials`, `/admin/blog`, `/admin/faqs`, `/admin/enquiries`, `/admin/leads`, `/admin/media`, `/admin/menus`, `/admin/seo`, `/admin/settings`, `/admin/users`, `/admin/activity-logs`.

## Core Capabilities

- **Database-Driven Content:** Powered by Supabase PostgreSQL with Row Level Security (RLS).
- **Bilingual Support:** Full English (`en`) and Hindi (`hi`) localization for UI labels and CMS content.
- **Theme System:** Light (`#F8FAFC`), Dark (`#0B1020`), and System Default modes.
- **Pricing Policy:** Configurable pricing per service; automatically renders `"Contact for Pricing"` / `"मूल्य के लिए संपर्क करें"` when no price is configured.
- **Content Integrity:** Prepopulated strictly with verified CGSOFT SOLUTIONS business profile and all 7 service categories—zero invented testimonials, clients, projects, or metrics.
- **Lead & Enquiry Pipeline:** Public contact and service enquiry forms persist directly to PostgreSQL and support conversion into CRM leads with stage tracking and activity logs.
- **SEO & Structured Data:** Dynamic Next.js Metadata API, per-page SEO configuration from Admin, `sitemap.xml`, `robots.txt`, and Schema.org JSON-LD.

## Technology Stack

- **Framework:** Next.js App Router, React, TypeScript
- **Styling & Icons:** Tailwind CSS, Lucide Icons
- **Backend & Database:** Next.js Server Components, Server Actions, Route Handlers, Supabase PostgreSQL, Supabase Auth, Supabase Storage
- **Validation & Forms:** Zod, React Hook Form
- **Testing:** Vitest

## Documentation

- [Architecture Guide](docs/ARCHITECTURE.md)
- [Development Plan](docs/DEVELOPMENT_PLAN.md)
- [Environment Setup](docs/ENVIRONMENT_SETUP.md)
- [Database Schema & RLS](docs/DATABASE.md)
- [Deployment & Setup Guide](docs/DEPLOYMENT.md)
- [Admin User Guide](docs/ADMIN_USER_GUIDE.md)
- [Backup & Recovery Strategy](docs/BACKUP_STRATEGY.md)
- [Testing Report](docs/TESTING_REPORT.md)
- [Security Audit](docs/SECURITY_AUDIT.md)
- [Performance Report](docs/PERFORMANCE_REPORT.md)
- [Changelog](docs/CHANGELOG.md)

## Quick Start

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy environment variables:
   ```bash
   cp .env.example .env.local
   ```
3. Run all 9 Supabase migrations (`supabase/migrations/202612050001` through `202612050009`) and `supabase/seed.sql` in your Supabase project, then create your first admin user with `node scripts/bootstrap-admin.mjs` (see [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)).
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Run checks:
   ```bash
   npm run typecheck
   npm run lint
   npm test
   npm run build
   ```
