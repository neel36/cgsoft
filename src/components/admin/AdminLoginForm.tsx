"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AlertTriangle, ArrowLeft, Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export function AdminLoginForm({
  supabaseConfigured,
  initialError,
  nextPath,
}: {
  supabaseConfigured: boolean;
  initialError?: string;
  nextPath: string;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(
    initialError === "unauthorized"
      ? "Your account does not have active administrator access."
      : null
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabaseConfigured) {
      setError(
        "Supabase environment variables are not configured yet. Please configure .env.local first."
      );
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const supabase = createSupabaseBrowserClient();
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError || !data.user) {
        setError(signInError?.message || "Invalid email or password.");
        setLoading(false);
        return;
      }

      let hasAdminAccess = false;
      const { data: profileRecord } = await supabase
        .from("profiles")
        .select("id, is_active, deleted_at")
        .eq("id", data.user.id)
        .eq("is_active", true)
        .is("deleted_at", null)
        .maybeSingle();

      if (profileRecord) {
        hasAdminAccess = true;
      } else {
        const { data: legacyAdmin } = await supabase
          .from("admin_users")
          .select("id, is_active")
          .eq("id", data.user.id)
          .eq("is_active", true)
          .maybeSingle();
        hasAdminAccess = Boolean(legacyAdmin);
      }

      if (!hasAdminAccess) {
        await supabase.auth.signOut();
        setError("This account is not registered as an active CGSOFT admin.");
        setLoading(false);
        return;
      }

      await fetch("/api/admin/auth-event", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ event: "login" }),
      }).catch(() => {});

      const safeNext = nextPath.startsWith("/admin") ? nextPath : "/admin";
      router.push(safeNext);
      router.refresh();
    } catch {
      setError("Unable to sign in right now. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md space-y-6">
      <div className="text-center space-y-2">
        <Image
          src="/icons/cgsoft-icon.png"
          alt="CGSOFT SOLUTIONS"
          width={56}
          height={56}
          className="mx-auto h-14 w-14 rounded-full object-contain shadow-md shadow-blue-600/20"
          priority
        />
        <h1 className="text-2xl font-extrabold text-[#111827] dark:text-[#F8FAFC]">
          CGSOFT SOLUTIONS Admin
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Sign in to manage website content, enquiries, leads, and SEO.
        </p>
      </div>

      {!supabaseConfigured && (
        <div className="rounded-2xl border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 p-4 text-xs text-amber-800 dark:text-amber-200 flex gap-3">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          <div>
            <p className="font-semibold">Supabase Not Configured</p>
            <p className="mt-1">
              Set <code>NEXT_PUBLIC_SUPABASE_URL</code>,{" "}
              <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, and run{" "}
              <code>supabase/migrations</code> + <code>scripts/bootstrap-admin.mjs</code>.
            </p>
          </div>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-6 sm:p-8 shadow-sm space-y-5"
      >
        {error && (
          <div className="rounded-xl border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-xs font-medium text-red-700 dark:text-red-300">
            {error}
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
            Admin Email
          </label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="contact@cgsoft.in"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1020] pl-10 pr-4 py-2.5 text-sm text-[#111827] dark:text-[#F8FAFC] focus:border-[#2563EB] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
            Password
          </label>
          <div className="relative">
            <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1020] pl-10 pr-10 py-2.5 text-sm text-[#111827] dark:text-[#F8FAFC] focus:border-[#2563EB] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-2.5 rounded-md p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-end">
          <Link
            href="/admin/forgot-password"
            className="text-xs font-semibold text-[#2563EB] dark:text-[#22D3EE] hover:underline"
          >
            Forgot Password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl brand-gradient px-5 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/20 hover:opacity-95 disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Signing in...</span>
            </>
          ) : (
            <span>Sign In to CMS</span>
          )}
        </button>
      </form>

      <div className="text-center">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#2563EB] dark:hover:text-[#22D3EE]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Public Website</span>
        </Link>
      </div>
    </div>
  );
}
