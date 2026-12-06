import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-md text-center space-y-5">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl brand-gradient text-white shadow-md">
          <Compass className="h-8 w-8" />
        </div>
        <p className="text-xs font-bold uppercase tracking-widest text-[#2563EB] dark:text-[#22D3EE]">
          404 — Page Not Found
        </p>
        <h1 className="text-3xl font-extrabold text-[#111827] dark:text-[#F8FAFC]">
          We couldn&apos;t find that page
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          The page you requested may have been moved or does not exist. Explore our services or return to the homepage.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl brand-gradient px-5 py-2.5 text-sm font-semibold text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Home</span>
          </Link>
          <Link
            href="/services"
            className="inline-flex items-center rounded-xl border border-slate-300 dark:border-slate-700 px-5 py-2.5 text-sm font-semibold"
          >
            Explore Services
          </Link>
        </div>
      </div>
    </div>
  );
}
