# Backup & Disaster Recovery Strategy — CGSOFT SOLUTIONS

> [!IMPORTANT]
> This document describes the recommended backup and recovery procedures for the CGSOFT SOLUTIONS production stack (Supabase PostgreSQL, Supabase Storage, and Next.js application deployments). **No automated external backups run inside the Next.js codebase itself** — backups rely on Supabase platform backups and operator-scheduled CLI/Git workflows once provisioned.

---

## 1. Database Backup (PostgreSQL / Supabase)

- **Supabase Managed Backups**: Enable Daily Backups (or Point-in-Time Recovery on eligible paid Supabase plans) in the Supabase Dashboard under *Database → Backups*. Do **not** assume PITR or automated backups are active unless verified directly in the active Supabase project plan.
- **Manual Logical Dump (`pg_dump`)**:
  ```bash
  pg_dump "$SUPABASE_DB_CONNECTION_STRING" \
    --format=custom \
    --no-owner \
    --no-privileges \
    -f "backups/cgsoft-db-$(date +%Y-%m-%d).dump"
  ```
- **What is protected**: All CMS pages, services, categories, portfolios, blog posts, testimonials, FAQs, enquiries, internal notes, leads, navigation menus, SEO metadata, site settings, encrypted integration metadata, and activity logs.

---

## 2. Media Library Backup (`cgsoft-media` & `cgsoft-private`)

- Uploaded images, SVGs, and PDFs reside in Supabase Storage buckets (`cgsoft-media` public, `cgsoft-private` private).
- Because database rows in `public.media` reference `storage_path` and `public_url`, back up both Storage buckets alongside database dumps using `supabase storage` or an automated S3-compatible sync script to secure off-site storage.

---

## 3. Migration & Seed Backup (Infrastructure-as-Code)

- Every schema change, RLS policy, storage bucket rule, and verified default business seed is version-controlled inside:
  - `supabase/migrations/202612050001_initial_schema.sql` through `202612050009_phase10_settings_integrations.sql`
  - `supabase/seed.sql`
- Always tag a Git release commit before applying new migrations.

---

## 4. Recovery Process

1. **Application Rollback**: Re-deploy the last known good Git tag on your hosting provider (e.g., Vercel).
2. **Schema & RLS Recovery**: On a fresh or reset Supabase project, apply migrations in timestamp order (`npx supabase db push`) followed by `supabase/seed.sql`.
3. **Data Restore**:
   ```bash
   pg_restore --clean --if-exists --no-owner -d "$SUPABASE_DB_CONNECTION_STRING" backups/cgsoft-db-YYYY-MM-DD.dump
   ```
4. **Media Restore**: Upload backed-up bucket objects preserving exact `folder/<filename>` keys under `cgsoft-media` and `cgsoft-private`.
5. **Owner Admin Bootstrap**: If `auth.users` or `profiles` needs fresh initialization, run `node scripts/bootstrap-admin.mjs` using environment credentials.

---

## 5. Recommended Backup Schedule

| Asset | Recommended Cadence | Trigger / Owner |
| --- | --- | --- |
| Schema Migrations & Code | Every commit / PR | Git repository (`main`) |
| PostgreSQL Database | Pre-migration + Daily | Operator `pg_dump` / Supabase Managed Backups |
| Storage Media Buckets | Weekly + Before bulk cleanup | Operator storage sync script |
| Recovery Restore Drill | Quarterly | Administrator staging test |
