import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth/admin";
import { ResetPasswordForm } from "@/components/admin/ResetPasswordForm";

export const metadata: Metadata = {
  title: "Reset Password | CGSOFT Admin",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function ResetPasswordPage() {
  await requireAdmin();
  return (
    <main className="min-h-screen flex items-center justify-center bg-[#F8FAFC] dark:bg-[#0B1020] px-4 py-12">
      <ResetPasswordForm />
    </main>
  );
}
