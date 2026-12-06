import { createSupabaseServerClient } from "@/lib/supabase/server";

const SENSITIVE_KEY_PATTERN =
  /password|token|secret|authorization|cookie|api[-_]?key|service[-_]?role/i;

/**
 * Strips any credentials, tokens, or secrets from metadata before writing audit logs.
 */
export function sanitizeActivityMetadata(
  input: Record<string, unknown> | undefined
): Record<string, unknown> {
  if (!input || typeof input !== "object") {
    return {};
  }

  const sanitized: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(input)) {
    if (SENSITIVE_KEY_PATTERN.test(key)) {
      continue;
    }
    if (value && typeof value === "object" && !Array.isArray(value)) {
      sanitized[key] = sanitizeActivityMetadata(value as Record<string, unknown>);
    } else if (typeof value === "string") {
      sanitized[key] = value.slice(0, 300);
    } else if (
      typeof value === "number" ||
      typeof value === "boolean" ||
      value === null
    ) {
      sanitized[key] = value;
    } else if (Array.isArray(value)) {
      sanitized[key] = value.slice(0, 20);
    }
  }
  return sanitized;
}

export interface RecordActivityParams {
  actorId?: string | null;
  actorEmail?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  summary: string;
  metadata?: Record<string, unknown>;
}

/**
 * Best-effort audit logger writing into public.activity_logs.
 * Never throws so content mutations succeed cleanly even if audit table isn't migrated yet.
 */
export async function recordAdminActivity(
  params: RecordActivityParams
): Promise<void> {
  try {
    const supabase = await createSupabaseServerClient();
    await supabase.from("activity_logs").insert({
      actor_id: params.actorId ?? null,
      actor_email: params.actorEmail ?? null,
      action: params.action,
      entity_type: params.entityType,
      entity_id: params.entityId ?? null,
      summary: params.summary.slice(0, 400),
      metadata: sanitizeActivityMetadata(params.metadata),
    });
  } catch {
    // Audit logging must not crash user mutations
  }
}
