export const ALLOWED_MEDIA_MIME_EXTENSIONS: Record<string, string[]> = {
  "image/jpeg": ["jpg", "jpeg"],
  "image/png": ["png"],
  "image/webp": ["webp"],
  "image/avif": ["avif"],
  "image/svg+xml": ["svg"],
  "image/gif": ["gif"],
  "application/pdf": ["pdf"],
};

const BLOCKED_EXECUTABLE_EXTENSIONS = new Set([
  "exe",
  "dll",
  "bat",
  "cmd",
  "com",
  "msi",
  "ps1",
  "psm1",
  "vbs",
  "vbe",
  "js",
  "mjs",
  "cjs",
  "jsx",
  "ts",
  "tsx",
  "sh",
  "bash",
  "zsh",
  "php",
  "py",
  "rb",
  "pl",
  "jar",
  "html",
  "htm",
  "hta",
  "scr",
  "pif",
  "cpl",
  "elf",
  "app",
]);

/**
 * Sanitizes uploaded SVG XML markup to eliminate XSS vectors (<script>, <foreignObject>,
 * embedded <iframe>/<object>/<embed>, inline on* handlers, and javascript: / data:text/html URIs).
 */
export function sanitizeSvgContent(rawSvg: string): string {
  return rawSvg
    .replace(/<\s*(script|foreignObject|iframe|object|embed|form|input|meta|link)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, "")
    .replace(/<\s*(script|foreignObject|iframe|object|embed|form|input|meta|link)[^>]*\/?\s*>/gi, "")
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/(href|xlink:href|src)\s*=\s*(["'])\s*(javascript:|data:text\/html)[\s\S]*?\2/gi, '$1=$2#$2')
    .trim();
}

export interface MediaValidationResult {
  ok: boolean;
  error?: string;
  sanitizedBuffer?: Buffer;
}

function hasExecutableSignature(bytes: Buffer): boolean {
  if (bytes.length >= 2 && bytes[0] === 0x4d && bytes[1] === 0x5a) {
    // PE/DOS executable (MZ)
    return true;
  }
  if (
    bytes.length >= 4 &&
    bytes[0] === 0x7f &&
    bytes[1] === 0x45 &&
    bytes[2] === 0x4c &&
    bytes[3] === 0x46
  ) {
    // ELF executable
    return true;
  }
  if (bytes.length >= 2 && bytes[0] === 0x23 && bytes[1] === 0x21) {
    // Unix script shebang (#!)
    return true;
  }
  if (
    bytes.length >= 4 &&
    ((bytes[0] === 0xfe && bytes[1] === 0xed && bytes[2] === 0xfa && (bytes[3] === 0xce || bytes[3] === 0xcf)) ||
      (bytes[0] === 0xca && bytes[1] === 0xfe && bytes[2] === 0xba && bytes[3] === 0xbe))
  ) {
    // Mach-O / Java class executable
    return true;
  }
  return false;
}

/**
 * Validates file name extension, executable blacklists, magic-byte file headers,
 * and sanitizes SVG files cleanly on the server before upload to Supabase Storage.
 */
export function validateAndPrepareMediaFile(
  rawBuffer: Buffer,
  mimeType: string,
  fileName: string
): MediaValidationResult {
  const cleanName = fileName.trim();
  const ext = cleanName.split(".").pop()?.toLowerCase() || "";

  if (!ext || BLOCKED_EXECUTABLE_EXTENSIONS.has(ext)) {
    return {
      ok: false,
      error: "Executable or script files are strictly prohibited.",
    };
  }

  const allowedExts = ALLOWED_MEDIA_MIME_EXTENSIONS[mimeType];
  if (!allowedExts || !allowedExts.includes(ext)) {
    return {
      ok: false,
      error:
        "Unsupported file type or mismatched extension. Allowed: JPEG, PNG, WebP, AVIF, SVG, GIF, PDF.",
    };
  }

  if (rawBuffer.length === 0) {
    return { ok: false, error: "Uploaded file is empty." };
  }

  if (hasExecutableSignature(rawBuffer)) {
    return {
      ok: false,
      error: "File binary signature matches an executable and was rejected.",
    };
  }

  if (mimeType === "image/jpeg") {
    if (
      rawBuffer.length < 3 ||
      rawBuffer[0] !== 0xff ||
      rawBuffer[1] !== 0xd8 ||
      rawBuffer[2] !== 0xff
    ) {
      return { ok: false, error: "File contents do not match a valid JPEG image." };
    }
    return { ok: true, sanitizedBuffer: rawBuffer };
  }

  if (mimeType === "image/png") {
    const pngSig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
    if (
      rawBuffer.length < 8 ||
      !pngSig.every((byte, idx) => rawBuffer[idx] === byte)
    ) {
      return { ok: false, error: "File contents do not match a valid PNG image." };
    }
    return { ok: true, sanitizedBuffer: rawBuffer };
  }

  if (mimeType === "image/webp") {
    if (
      rawBuffer.length < 12 ||
      rawBuffer.subarray(0, 4).toString("ascii") !== "RIFF" ||
      rawBuffer.subarray(8, 12).toString("ascii") !== "WEBP"
    ) {
      return { ok: false, error: "File contents do not match a valid WebP image." };
    }
    return { ok: true, sanitizedBuffer: rawBuffer };
  }

  if (mimeType === "image/avif") {
    const headerAscii = rawBuffer.subarray(0, Math.min(rawBuffer.length, 32)).toString("ascii");
    if (!headerAscii.includes("ftyp") || (!headerAscii.includes("avif") && !headerAscii.includes("avis") && !headerAscii.includes("mif1"))) {
      return { ok: false, error: "File contents do not match a valid AVIF image." };
    }
    return { ok: true, sanitizedBuffer: rawBuffer };
  }

  if (mimeType === "image/gif") {
    const sig = rawBuffer.subarray(0, 6).toString("ascii");
    if (sig !== "GIF87a" && sig !== "GIF89a") {
      return { ok: false, error: "File contents do not match a valid GIF image." };
    }
    return { ok: true, sanitizedBuffer: rawBuffer };
  }

  if (mimeType === "application/pdf") {
    if (rawBuffer.subarray(0, 5).toString("ascii") !== "%PDF-") {
      return { ok: false, error: "File contents do not match a valid PDF document." };
    }
    return { ok: true, sanitizedBuffer: rawBuffer };
  }

  if (mimeType === "image/svg+xml") {
    const text = rawBuffer.toString("utf8").trim();
    if (!text.includes("<svg")) {
      return { ok: false, error: "File contents do not contain valid <svg> markup." };
    }
    const cleanSvg = sanitizeSvgContent(text);
    if (!cleanSvg.includes("<svg")) {
      return { ok: false, error: "SVG file rejected after security sanitization." };
    }
    return { ok: true, sanitizedBuffer: Buffer.from(cleanSvg, "utf8") };
  }

  return { ok: false, error: "Unsupported file format." };
}
