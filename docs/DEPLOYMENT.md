# CGSOFT SOLUTIONS — Production Deployment Guide

## 1. Prerequisites

- Node.js 20+ (verified on Node `24.20.0`)
- Supabase Project (PostgreSQL, Authentication, Storage)
- GitHub Repository
- Vercel Account & Custom Domain (`https://www.cgsoft.in`)

---

## 2. Environment Variables

Configure all variables from [`.env.example`](../.env.example) (detailed descriptions in [ENVIRONMENT_SETUP.md](ENVIRONMENT_SETUP.md)):

| Variable | Scope | Production Value / Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public | `https://www.cgsoft.in` |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | `https://<project-ref>.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Supabase project anon/publishable key |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server-only** | Supabase service-role key (never prefix `NEXT_PUBLIC_`) |
| `NEXT_PUBLIC_SUPABASE_MEDIA_BUCKET` | Public | `cgsoft-media` |
| `SETTINGS_ENCRYPTION_KEY` | **Server-only** | Dedicated 32+ character secret for AES-256-GCM SMTP credential encryption |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, `ENQUIRY_NOTIFY_EMAIL` | **Server-only** | Optional fallback SMTP config (can also be managed securely in `/admin/settings`) |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | Public / **Server-only** | Optional Cloudflare Turnstile spam check |
| `WHATSAPP_CLOUD_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_NOTIFY_TO` | **Server-only** | Optional Meta WhatsApp Cloud API lead alerts |

---

## 3. Supabase Production Database & Storage Setup

> [!CAUTION]
> Never run destructive resets (`supabase db reset`) against a live production database with customer enquiries or published CMS content. Apply incremental SQL migrations only, and take a `pg_dump` backup first (see [BACKUP_STRATEGY.md](BACKUP_STRATEGY.md)).

1. Open **Supabase Dashboard → SQL Editor** and execute all 9 migrations strictly in order:
   1. `supabase/migrations/202612050001_initial_schema.sql`
   2. `supabase/migrations/202612050002_storage_policies.sql`
   3. `supabase/migrations/202612050003_phase2_complete_schema.sql`
   4. `supabase/migrations/202612050004_phase4_public_cms_fields.sql`
   5. `supabase/migrations/202612050005_phase5_services_module.sql`
   6. `supabase/migrations/202612050006_phase7_cms_pages_rbac.sql`
   7. `supabase/migrations/202612050007_phase8_enquiries_crm_upgrade.sql`
   8. `supabase/migrations/202612050008_phase9_media_and_seo.sql`
   9. `supabase/migrations/202612050009_phase10_settings_integrations.sql`
2. On initial provisioning, execute `supabase/seed.sql` to populate verified CGSOFT SOLUTIONS company profile details, all 7 service categories/services, default pages, FAQs, navigation menus, and SEO metadata (0 fake testimonials/projects/posts).
3. Verify Storage Buckets exist in **Storage**:
   - `cgsoft-media` (public read, admin write/update/delete, 10 MB limit, AVIF/WebP/PNG/JPEG/SVG/PDF)
   - `cgsoft-private` (private bucket, admin-only access, 20 MB limit)
4. Configure **Authentication → URL Configuration**:
   - **Site URL:** `https://www.cgsoft.in`
   - **Redirect URLs:** `https://www.cgsoft.in/auth/callback`
5. Provision the initial Owner Admin account (requires `.env.local` pointing to production Supabase):
   ```bash
   node scripts/bootstrap-admin.mjs --email contact@cgsoft.in --name "CGSOFT Owner" --password "StrongUniquePassword12+"
   ```
6. Run the live schema & RLS sanity verifier:
   ```bash
   node scripts/verify-supabase.mjs
   ```

---

## 4. GitHub & Vercel Deployment Setup

1. Create a private/organization GitHub repository and push `main`:
   ```bash
   git remote add origin https://github.com/<your-org>/<your-repo>.git
   git push -u origin main
   ```
2. Log in to [Vercel](https://vercel.com), select **Add New → Project**, and import the GitHub repository.
3. [`vercel.json`](../vercel.json) is preconfigured with:
   - Framework: `nextjs` (`npm ci` + `npm run build`)
   - Canonical `308` permanent redirect: `cgsoft.in/*` → `https://www.cgsoft.in/$1`
   - `Cache-Control: no-store` on `/admin/*` and `/api/admin/*`
   - Immutable long-lived cache on `/_next/static/*`
4. Add all required and optional Environment Variables under **Project → Settings → Environment Variables**.
5. Under **Project → Settings → Domains**:
   - Add **`www.cgsoft.in`** as the primary canonical domain.
   - Add apex **`cgsoft.in`** configured to redirect (`307`/`308`) to `https://www.cgsoft.in`.
   - Point DNS (`A` record for `@` → `76.76.21.21` and `CNAME` for `www` → `cname.vercel-dns.com`, or follow exact Vercel DNS prompts) and wait for automatic Let's Encrypt HTTPS/SSL issuance.
6. Trigger production deployment and confirm `https://www.cgsoft.in/sitemap.xml` and `https://www.cgsoft.in/robots.txt` resolve with `https://www.cgsoft.in` URLs.

---

## 5. Mandatory Post-Deployment Testing Checklist (`https://www.cgsoft.in`)

Execute and sign off every check directly against the live production domain after deployment:

- [ ] **Domain & SSL:** `http://cgsoft.in` and `https://cgsoft.in` redirect cleanly to `https://www.cgsoft.in` over valid HTTPS.
- [ ] **SEO Endpoints:** `https://www.cgsoft.in/robots.txt` and `https://www.cgsoft.in/sitemap.xml` load with HTTP `200` and canonical `www.cgsoft.in` URLs.
- [ ] **Public Pages:** Verify `/`, `/about`, `/services`, all 7 `/services/[slug]` pages, `/portfolio`, `/blog`, `/faq`, `/contact`, `/privacy-policy`, `/terms-and-conditions`, `/disclaimer`, `/refund-policy`.
- [ ] **Language & Theme:** Test `EN` ↔ `HI` switcher (`?lang=hi`), Light/Dark toggle, and Cookie Preferences consent gating GA4.
- [ ] **Forms & WhatsApp:** Submit a test enquiry on `/contact` and a service detail page, verify database persistence + email notification (`SMTP`), and click WhatsApp CTA (`+91 9993030065`).
- [ ] **Admin CRUD & Persistence:** Sign in at `https://www.cgsoft.in/admin/login`, verify Dashboard metrics, edit & revert a test Homepage/Service setting, upload & delete a test media image, update an enquiry status/note, and verify changes persist across reload.
- [ ] **Responsive & Lighthouse:** Test mobile (`360px`/`390px`) and desktop (`1440px`) on live HTTPS, and run remote Google PageSpeed Insights / `npx lighthouse https://www.cgsoft.in`.
