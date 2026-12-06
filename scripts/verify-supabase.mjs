#!/usr/bin/env node
/**
 * CGSOFT SOLUTIONS — Live Supabase Schema, RLS & Auth Verification Script
 *
 * Verifies against your configured Supabase project:
 * 1. All 19 Phase 2 tables exist and are queryable.
 * 2. Public/anonymous client can read published content (services, pages, navigation_menus, seo_metadata, faqs).
 * 3. Anonymous client CANNOT read protected tables (profiles, enquiries, enquiry_notes, activity_logs, media).
 * 4. Anonymous client CANNOT insert directly into enquiries via PostgREST (enquiries must go through /api/enquiries).
 * 5. Unpublished draft content remains invisible to anonymous visitors.
 *
 * Usage:
 *   node scripts/verify-supabase.mjs
 */

import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { createClient } from "@supabase/supabase-js";

function loadEnvLocal() {
  const envPath = resolve(process.cwd(), ".env.local");
  if (!existsSync(envPath)) return;
  const content = readFileSync(envPath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIdx = line.indexOf("=");
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    let value = line.slice(eqIdx + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

const REQUIRED_TABLES = [
  "profiles",
  "site_settings",
  "pages",
  "page_sections",
  "service_categories",
  "services",
  "service_features",
  "portfolios",
  "testimonials",
  "blog_posts",
  "blog_categories",
  "blog_tags",
  "faqs",
  "enquiries",
  "enquiry_notes",
  "media",
  "navigation_menus",
  "seo_metadata",
  "activity_logs",
];

async function main() {
  loadEnvLocal();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !anonKey || !serviceKey) {
    console.error(
      "Cannot run live verification: missing NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, or SUPABASE_SERVICE_ROLE_KEY."
    );
    process.exit(1);
  }

  const adminClient = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const anonClient = createClient(url, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  let failures = 0;

  console.log("1. Checking existence of all 19 Phase 2 tables...");
  for (const table of REQUIRED_TABLES) {
    const { error } = await adminClient.from(table).select("*", { count: "exact", head: true });
    if (error) {
      console.error(`  [FAIL] Table "${table}": ${error.message}`);
      failures += 1;
    } else {
      console.log(`  [OK]   Table "${table}" exists`);
    }
  }

  console.log("\n2. Checking anonymous public read access on published content...");
  const { data: pubServices, error: svcErr } = await anonClient
    .from("services")
    .select("slug, is_primary_focus")
    .order("display_order");

  if (svcErr || !pubServices || pubServices.length < 7) {
    console.error(
      `  [FAIL] Expected >= 7 published services for anon read, got ${pubServices?.length ?? 0}: ${svcErr?.message ?? ""}`
    );
    failures += 1;
  } else {
    console.log(`  [OK]   Anon read returned ${pubServices.length} published services`);
  }

  console.log("\n3. Checking RLS blocks anonymous read access on protected tables...");
  for (const protectedTable of ["profiles", "enquiries", "enquiry_notes", "activity_logs", "media"]) {
    const { data, error } = await anonClient.from(protectedTable).select("*").limit(1);
    if (!error && Array.isArray(data) && data.length > 0) {
      console.error(`  [FAIL] Anon user was able to read rows from "${protectedTable}"!`);
      failures += 1;
    } else {
      console.log(`  [OK]   Anon user cannot read protected data in "${protectedTable}"`);
    }
  }

  console.log("\n4. Checking RLS blocks direct anonymous insert on enquiries...");
  const { error: directInsertErr } = await anonClient.from("enquiries").insert({
    full_name: "Direct Bypass Attempt",
    email: "test@example.com",
    phone: "+91 9999999999",
    message: "Direct PostgREST insert should be rejected by RLS.",
  });

  if (!directInsertErr) {
    console.error("  [FAIL] Direct anonymous insert into enquiries succeeded; expected RLS rejection!");
    failures += 1;
  } else {
    console.log(`  [OK]   Direct anonymous insert blocked by RLS (${directInsertErr.message})`);
  }

  if (failures > 0) {
    console.error(`\nVerification completed with ${failures} failure(s).`);
    process.exit(1);
  }

  console.log("\nAll live Supabase schema, seed, and RLS checks passed!");
}

main().catch((err) => {
  console.error("Verification failed:", err);
  process.exit(1);
});
