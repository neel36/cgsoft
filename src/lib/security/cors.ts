import { getSiteUrl } from "@/lib/supabase/env";

export function getAllowedOrigins(): string[] {
  const configured = getSiteUrl();
  const origins = new Set<string>([configured]);
  if (configured.includes("://www.")) {
    origins.add(configured.replace("://www.", "://"));
  }
  if (process.env.NODE_ENV !== "production") {
    origins.add("http://localhost:3000");
    origins.add("http://127.0.0.1:3000");
  }
  return Array.from(origins);
}

export function isOriginAllowed(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true; // Same-origin or server-to-server requests without Origin header

  const requestHost = request.headers.get("host");
  try {
    const parsedOrigin = new URL(origin);
    if (requestHost && parsedOrigin.host === requestHost) {
      return true;
    }
  } catch {
    return false;
  }

  return getAllowedOrigins().includes(origin);
}

export function buildCorsHeaders(origin: string | null): Record<string, string> {
  const allowed = origin && getAllowedOrigins().includes(origin) ? origin : getSiteUrl();
  return {
    "Access-Control-Allow-Origin": allowed,
    "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    Vary: "Origin",
  };
}
