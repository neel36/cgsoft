import { createHash } from "node:crypto";

interface DuplicateEntry {
  expiresAt: number;
}

const duplicateStore = new Map<string, DuplicateEntry>();

const DEFAULT_DEDUP_WINDOW_MS = 5 * 60 * 1000;

export function buildEnquiryFingerprint(phone: string, message: string): string {
  const normalizedPhone = phone.replace(/\D/g, "");
  const normalizedMessage = message.trim().toLowerCase().replace(/\s+/g, " ");
  return createHash("sha256")
    .update(`${normalizedPhone}:${normalizedMessage}`)
    .digest("hex");
}

/**
 * Prevents duplicate identical enquiry submissions within a rolling window.
 * Returns true if the submission is a duplicate and should be rejected.
 */
export function isDuplicateEnquirySubmission(
  phone: string,
  message: string,
  windowMs = DEFAULT_DEDUP_WINDOW_MS
): boolean {
  const now = Date.now();
  const key = buildEnquiryFingerprint(phone, message);
  const existing = duplicateStore.get(key);

  if (existing && existing.expiresAt > now) {
    return true;
  }

  duplicateStore.set(key, { expiresAt: now + windowMs });

  // Opportunistic cleanup to keep memory bounded
  if (duplicateStore.size > 500) {
    for (const [k, entry] of duplicateStore.entries()) {
      if (entry.expiresAt <= now) {
        duplicateStore.delete(k);
      }
    }
  }

  return false;
}

export function clearDuplicateEnquiryStore() {
  duplicateStore.clear();
}

export interface CaptchaCheckResult {
  ok: boolean;
  mode: "not_configured" | "verified" | "failed";
  error?: string;
}

/**
 * Verifies Cloudflare Turnstile CAPTCHA if TURNSTILE_SECRET_KEY is configured.
 * If CAPTCHA is not configured in environment, cleanly skips verification without failing.
 */
export async function verifyOptionalCaptcha(
  token?: string | null,
  remoteIp?: string
): Promise<CaptchaCheckResult> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    return { ok: true, mode: "not_configured" };
  }

  if (!token || !token.trim()) {
    return {
      ok: false,
      mode: "failed",
      error: "Please complete the security verification check.",
    };
  }

  try {
    const formData = new URLSearchParams();
    formData.set("secret", secret);
    formData.set("response", token.trim());
    if (remoteIp && remoteIp !== "unknown") {
      formData.set("remoteip", remoteIp);
    }

    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: formData.toString(),
      }
    );

    const json = (await res.json()) as { success?: boolean };
    if (!json.success) {
      return {
        ok: false,
        mode: "failed",
        error: "Security verification failed. Please retry.",
      };
    }

    return { ok: true, mode: "verified" };
  } catch {
    return {
      ok: false,
      mode: "failed",
      error: "Unable to verify security check right now.",
    };
  }
}
