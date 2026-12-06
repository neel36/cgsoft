import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getCurrentAdmin } from "@/lib/auth/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export const metadata: Metadata = {
  title: "Admin Sign In",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  const admin = await getCurrentAdmin();
  if (admin) {
    redirect("/admin");
  }

  const params = await searchParams;
  const configured = isSupabaseConfigured();

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#F8FAFC] dark:bg-[#0B1020] px-4 py-12">
      <AdminLoginForm
        supabaseConfigured={configured}
        initialError={params.error}
        nextPath={params.next || "/admin"}
      />
    </main>
  );
}
