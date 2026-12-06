import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";

function deriveKey(overrideKey?: string): Buffer | null {
  const raw =
    overrideKey ||
    process.env.SETTINGS_ENCRYPTION_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!raw || raw.trim().length < 16) {
    return null;
  }
  return createHash("sha256").update(raw).digest();
}

export function canEncryptSecrets(overrideKey?: string): boolean {
  return deriveKey(overrideKey) !== null;
}

/**
 * Encrypts sensitive configuration values using AES-256-GCM keyed from environment secrets.
 */
export function encryptSecret(plaintext: string, overrideKey?: string): string {
  const key = deriveKey(overrideKey);
  if (!key) {
    throw new Error(
      "Missing SETTINGS_ENCRYPTION_KEY or SUPABASE_SERVICE_ROLE_KEY in environment to encrypt SMTP credentials."
    );
  }
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([
    cipher.update(plaintext, "utf8"),
    cipher.final(),
  ]);
  const authTag = cipher.getAuthTag();
  return `${iv.toString("base64")}:${authTag.toString("base64")}:${encrypted.toString("base64")}`;
}

export function decryptSecret(payload: string, overrideKey?: string): string | null {
  const key = deriveKey(overrideKey);
  if (!key || !payload) return null;

  const parts = payload.split(":");
  if (parts.length !== 3) return null;

  try {
    const iv = Buffer.from(parts[0], "base64");
    const authTag = Buffer.from(parts[1], "base64");
    const encrypted = Buffer.from(parts[2], "base64");
    const decipher = createDecipheriv("aes-256-gcm", key, iv);
    decipher.setAuthTag(authTag);
    const decrypted = Buffer.concat([
      decipher.update(encrypted),
      decipher.final(),
    ]);
    return decrypted.toString("utf8");
  } catch {
    return null;
  }
}
