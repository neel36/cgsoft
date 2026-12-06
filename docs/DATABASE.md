# CGSOFT SOLUTIONS — Database Architecture, ERD, Migrations & RLS

## 1. Entity-Relationship Diagram (ERD)

```mermaid
erDiagram
  profiles ||--o{ media : uploads
  profiles ||--o{ enquiries : assigned_to
  profiles ||--o{ enquiry_notes : authors
  profiles ||--o{ activity_logs : performs

  pages ||--o{ page_sections : contains
  navigation_menus ||--o{ navigation_menus : parent_child

  service_categories ||--o{ services : categorizes
  service_categories ||--o{ portfolios : categorizes
  services ||--o{ service_features : has
  services ||--o{ portfolios : showcases
  services ||--o{ testimonials : references
  services ||--o{ faqs : answers
  services ||--o{ enquiries : requested_for

  blog_categories ||--o{ blog_posts : categorizes
  blog_posts ||--o{ blog_post_tags : tagged
  blog_tags ||--o{ blog_post_tags : applied_to

  enquiries ||--o{ enquiry_notes : has
  enquiries ||--o| leads : converts_to
  leads ||--o{ lead_activities : tracks
```

## 2. Database Tables (All 19 Core Tables + CRM Tables)

| Table | Purpose | Public Read | Public Write | Admin Access |
|---|---|---|---|---|
| `profiles` | Admin & owner accounts linked to `auth.users(id)` | No | No | Owner/Super Admin manages; Admins view |
| `site_settings` | Singleton (`id='default'`) business profile, bilingual copy, defaults | Yes | No | Full CRUD |
| `pages` | Dynamic CMS page definitions (`en`/`hi`, `draft`/`published`, soft delete) | Published only | No | Full CRUD |
| `page_sections` | Modular sections for homepage & dynamic pages (`content_json` JSONB) | Published only | No | Full CRUD |
| `service_categories` | 7 business service categories (`is_primary_focus`, ordering) | Published only | No | Full CRUD |
| `services` | Service details, features, deliverables, optional pricing | Published only | No | Full CRUD |
| `service_features` | Normalized features & deliverables per service | Published only | No | Full CRUD |
| `portfolios` | Portfolio projects (starts empty per Content Policy) | Published only | No | Full CRUD |
| `testimonials` | Client testimonials (starts empty per Content Policy) | Published only | No | Full CRUD |
| `blog_categories` | Blog topic categories | Published only | No | Full CRUD |
| `blog_posts` | Bilingual articles (starts empty per Content Policy) | Published only | No | Full CRUD |
| `blog_tags` | Blog tags + `blog_post_tags` join table | Yes | No | Full CRUD |
| `faqs` | Bilingual FAQs | Published only | No | Full CRUD |
| `enquiries` | Website contact & service enquiries | No | **No direct anon insert** (Server-only via `/api/enquiries`) | Read/Update/Delete |
| `enquiry_notes` | Internal notes, calls & status logs per enquiry | No | No | Full CRUD |
| `media` | Media metadata registry across public & private buckets | No | No | Full CRUD |
| `navigation_menus` | Header & footer navigation links (`en`/`hi`) | Published only | No | Full CRUD |
| `seo_metadata` | Per-page & entity SEO titles, descriptions, OG, canonical, JSON-LD | Yes | No | Full CRUD |
| `integration_settings` | Admin-only encrypted SMTP credentials (`smtp_password_encrypted`) | No | No | Full CRUD (`is_admin()`) |
| `activity_logs` | Security & CMS/CRM audit log | No | No | Read & Insert |

*(Plus `leads` & `lead_activities` for Lead Management CRM.)*

## 3. Storage Bucket Protection

- **`cgsoft-media` (Public Bucket):** Stores published website images/PDFs (`10 MB` max, strict MIME allowlist). Public read allowed; upload/update/delete restricted to `public.is_admin()`.
- **`cgsoft-private` (Private Bucket):** `public = false`, `20 MB` max. Strictly `public.is_admin()` for `SELECT`, `INSERT`, `UPDATE`, and `DELETE`.

## 4. Migration Instructions

Run all 9 SQL migrations strictly in timestamp order in **Supabase Dashboard -> SQL Editor** (or via Supabase CLI `supabase db push`):

1. `supabase/migrations/202612050001_initial_schema.sql`
2. `supabase/migrations/202612050002_storage_policies.sql`
3. `supabase/migrations/202612050003_phase2_complete_schema.sql`
4. `supabase/migrations/202612050004_phase4_public_cms_fields.sql`
5. `supabase/migrations/202612050005_phase5_services_module.sql`
6. `supabase/migrations/202612050006_phase7_cms_pages_rbac.sql`
7. `supabase/migrations/202612050007_phase8_enquiries_crm_upgrade.sql`
8. `supabase/migrations/202612050008_phase9_media_and_seo.sql`
9. `supabase/migrations/202612050009_phase10_settings_integrations.sql`

## 5. Seed Instructions

Run `supabase/seed.sql` in **Supabase SQL Editor** after all migrations succeed.

- Seeds `site_settings` with CGSOFT SOLUTIONS' verified business profile (`SMART DIGITAL. SMARTER BUSINESS.`, `contact@cgsoft.in`, `+91 9993030065`, `https://www.cgsoft.in`, Devri, Janjgir-Champa, Chhattisgarh – 495687, India).
- Seeds all 7 `service_categories`, all 7 `services` (with **AI Automation** and **Digital Marketing** as `is_primary_focus = true`, and `price_amount = NULL` so `"Contact for Pricing"` is displayed), `service_features`, `pages`, `page_sections`, `navigation_menus`, `blog_categories`, factual `faqs`, and `seo_metadata`.
- Seeds **0** testimonials, **0** portfolios, and **0** blog posts (strictly adhering to the Content Policy).

## 6. Row Level Security (RLS) Documentation

- Every table enables `ROW LEVEL SECURITY`.
- `public.is_admin()` is a `SECURITY DEFINER` function (`SET search_path = public`) verifying that `auth.uid()` exists in `public.profiles` with `is_active = true AND deleted_at IS NULL` (or legacy `public.admin_users`).
- Anonymous visitors (`anon`) can read only published, non-deleted content (`status = 'published' AND deleted_at IS NULL` / `is_published = true`).
- Anonymous visitors **cannot** read `profiles`, `enquiries`, `enquiry_notes`, `leads`, `lead_activities`, `media`, or `activity_logs`, and **cannot** insert directly into `enquiries` via PostgREST. Enquiries go exclusively through `/api/enquiries`, which applies CORS checks, sliding-window rate limiting, Zod validation, honeypot filtering, and server-side service-role insertion.

## 7. Owner-Admin Initialization & Auth Flows

1. **No public registration:** There is no public signup route.
2. **Initialize Owner-Admin (no hardcoded password):**
   ```bash
   node scripts/bootstrap-admin.mjs --email contact@cgsoft.in --name "CGSOFT Owner" --password "YourStrongPassword12+"
   ```
3. **Auth Routes:**
   - Login: `/admin/login`
   - Forgot Password: `/admin/forgot-password` (sends Supabase recovery email to `/auth/callback?next=/admin/reset-password`)
   - Reset Password: `/admin/reset-password` (requires verified recovery session + active profile)
   - Logout: Sign Out button in Admin Sidebar (`supabase.auth.signOut()`)
4. **Verify Live Supabase Setup:**
   ```bash
   node scripts/verify-supabase.mjs
   ```
