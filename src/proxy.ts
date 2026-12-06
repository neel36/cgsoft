import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

function applySecurityHeaders(response: NextResponse, isHttps = false) {
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=()"
  );
  response.headers.set("Cross-Origin-Opener-Policy", "same-origin-allow-popups");
  response.headers.set("X-Permitted-Cross-Domain-Policies", "none");
  response.headers.set(
    "Content-Security-Policy",
    "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none';"
  );
  if (isHttps || process.env.NODE_ENV === "production") {
    response.headers.set(
      "Strict-Transport-Security",
      "max-age=31536000; includeSubDomains"
    );
  }
  return response;
}

const PUBLIC_ADMIN_AUTH_ROUTES = new Set([
  "/admin/login",
  "/admin/forgot-password",
]);

export async function proxy(request: NextRequest) {
  const langParam = request.nextUrl.searchParams.get("lang");
  const requestHeaders = new Headers(request.headers);
  if (langParam === "en" || langParam === "hi") {
    requestHeaders.set("x-cgsoft-locale", langParam);
  }

  const isHttps =
    request.nextUrl.protocol === "https:" ||
    request.headers.get("x-forwarded-proto") === "https";

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
  applySecurityHeaders(response, isHttps);

  const pathname = request.nextUrl.pathname;
  if (langParam === "en" || langParam === "hi") {
    response.cookies.set("cgsoft_locale", langParam, {
      path: "/",
      maxAge: 31536000,
      sameSite: "lax",
      secure: isHttps,
    });
  }

  const isAdminRoute = pathname.startsWith("/admin");
  const isAdminApiRoute = pathname.startsWith("/api/admin");
  const isPublicAdminAuth = PUBLIC_ADMIN_AUTH_ROUTES.has(pathname);

  if (!isAdminRoute && !isAdminApiRoute) {
    return response;
  }

  if (!isSupabaseConfigured()) {
    if (isAdminRoute && !isPublicAdminAuth) {
      return applySecurityHeaders(
        NextResponse.redirect(new URL("/admin/login", request.url))
      );
    }
    if (isAdminApiRoute) {
      return applySecurityHeaders(
        NextResponse.json({ error: "Service unavailable" }, { status: 503 })
      );
    }
    return response;
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  async function isActiveAdmin(userId: string): Promise<boolean> {
    const { data: profile } = await supabase
      .from("profiles")
      .select("id")
      .eq("id", userId)
      .eq("is_active", true)
      .is("deleted_at", null)
      .maybeSingle();

    if (profile) return true;

    const { data: legacy } = await supabase
      .from("admin_users")
      .select("id")
      .eq("id", userId)
      .eq("is_active", true)
      .maybeSingle();

    return Boolean(legacy);
  }

  if ((isAdminRoute && !isPublicAdminAuth) || isAdminApiRoute) {
    if (!user) {
      if (isAdminApiRoute) {
        return applySecurityHeaders(
          NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        );
      }
      const loginUrl = new URL("/admin/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return applySecurityHeaders(NextResponse.redirect(loginUrl));
    }

    const authorized = await isActiveAdmin(user.id);
    if (!authorized) {
      if (isAdminApiRoute) {
        return applySecurityHeaders(
          NextResponse.json({ error: "Forbidden" }, { status: 403 })
        );
      }
      const loginUrl = new URL("/admin/login", request.url);
      loginUrl.searchParams.set("error", "unauthorized");
      return applySecurityHeaders(NextResponse.redirect(loginUrl));
    }
  }

  if (pathname === "/admin/login" && user) {
    const authorized = await isActiveAdmin(user.id);
    if (authorized) {
      return applySecurityHeaders(
        NextResponse.redirect(new URL("/admin", request.url))
      );
    }
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
