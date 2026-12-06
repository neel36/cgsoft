#!/usr/bin/env node
/**
 * CGSOFT SOLUTIONS — Secure Owner-Admin Initialization Script
 *
 * Usage:
 *   node scripts/bootstrap-admin.mjs --email contact@cgsoft.in --name "CGSOFT Owner" --password "<StrongPassword>"
 * Or pass password via ADMIN_BOOTSTRAP_PASSWORD environment variable (never hardcode passwords in repo).
 *
 * Requires NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local or environment.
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

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token.startsWith("--")) {
      const key = token.slice(2);
      const val = argv[i + 1];
      if (val && !val.startsWith("--")) {
        args[key] = val;
        i += 1;
      } else {
        args[key] = "true";
      }
    }
  }
  return args;
}

async function main() {
  loadEnvLocal();
  const args = parseArgs(process.argv.slice(2));

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    console.error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in environment / .env.local."
    );
    process.exit(1);
  }

  const email = args.email || process.env.ADMIN_BOOTSTRAP_EMAIL;
  const password = args.password || process.env.ADMIN_BOOTSTRAP_PASSWORD;
  const fullName = args.name || "CGSOFT Owner";
  const role = args.role === "super_admin" || args.role === "admin" ? args.role : "owner";

  if (!email || !password || password.length < 10) {
    console.error(
      'Usage: node scripts/bootstrap-admin.mjs --email <email> --password "<min 10 chars>" [--name "Owner Name"]'
    );
    process.exit(1);
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data: listData, error: listError } = await supabase.auth.admin.listUsers({
    page: 1,
    perPage: 1000,
  });
  if (listError) {
    console.error("Failed to list auth users:", listError.message);
    process.exit(1);
  }

  let authUser = listData.users.find(
    (u) => u.email?.toLowerCase() === email.toLowerCase()
  );

  if (!authUser) {
    const { data: created, error: createError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName },
    });
    if (createError || !created.user) {
      console.error("Failed to create auth user:", createError?.message);
      process.exit(1);
    }
    authUser = created.user;
    console.log(`Created Supabase Auth user: ${authUser.email} (${authUser.id})`);
  } else {
    console.log(`Found existing Supabase Auth user: ${authUser.email} (${authUser.id})`);
    if (args.password || process.env.ADMIN_BOOTSTRAP_PASSWORD) {
      const { error: updateError } = await supabase.auth.admin.updateUserById(
        authUser.id,
        {
          password,
          email_confirm: true,
          user_metadata: { full_name: fullName },
        }
      );
      if (updateError) {
        console.error("Failed to update password for existing auth user:", updateError.message);
        process.exit(1);
      }
      console.log(`Updated password (${password.length} chars) and confirmed email for ${authUser.email}.`);
    }
  }

  const { error: profileError } = await supabase.from("profiles").upsert(
    {
      id: authUser.id,
      email: authUser.email ?? email,
      full_name: fullName,
      role,
      is_active: true,
      deleted_at: null,
    },
    { onConflict: "id" }
  );

  if (profileError) {
    console.error("Failed to upsert profiles record:", profileError.message);
    process.exit(1);
  }

  // Keep legacy admin_users table synced if present
  await supabase.from("admin_users").upsert(
    {
      id: authUser.id,
      email: authUser.email ?? email,
      full_name: fullName,
      role: role === "owner" ? "super_admin" : role,
      is_active: true,
    },
    { onConflict: "id" }
  );

  await supabase.from("activity_logs").insert({
    actor_id: authUser.id,
    actor_email: authUser.email ?? email,
    action: "admin_initialized",
    entity_type: "profiles",
    entity_id: authUser.id,
    summary: `Initialized owner-admin account for ${email} (${role})`,
  });

  console.log(`Owner-admin access granted for ${email} (role: ${role}).`);
}

main().catch((err) => {
  console.error("Unexpected bootstrap error:", err);
  process.exit(1);
});
