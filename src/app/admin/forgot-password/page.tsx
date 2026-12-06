import type { Metadata } from "next";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { ForgotPasswordForm } from "@/components/admin/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "Forgot Password | CGSOFT Admin",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default function ForgotPasswordPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-[#F8FAFC] dark:bg-[#0B1020] px-4 py-12">
      <ForgotPasswordForm supabaseConfigured={isSupabaseConfigured()} />
    </main>
  );
}
