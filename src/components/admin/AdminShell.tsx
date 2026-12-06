"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  Briefcase,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  FileStack,
  FileText,
  FolderKanban,
  HelpCircle,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  Menu,
  MessageSquareQuote,
  Monitor,
  Moon,
  Search,
  Settings,
  ShieldCheck,
  Sun,
  Tags,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { ROLE_LABELS, normalizeAdminRole } from "@/lib/auth/rbac";
import { useAppPreferences } from "@/components/shared/AppPreferencesProvider";
import { AdminNotifications } from "@/components/admin/AdminNotifications";
import type { AdminUser, ThemePreference } from "@/types/database";

const NAV_LINKS = [
  { href: "/admin", label: "Dashboard", keywords: "overview kpi metrics stats", icon: LayoutDashboard },
  { href: "/admin/homepage", label: "Homepage Management", keywords: "hero sections about process cta", icon: LayoutTemplate },
  { href: "/admin/pages", label: "Pages", keywords: "privacy terms disclaimer refund custom pages", icon: FileStack },
  { href: "/admin/services", label: "Services", keywords: "ai automation digital marketing", icon: Briefcase },
  { href: "/admin/categories", label: "Service Categories", keywords: "groups focus categories", icon: Tags },
  { href: "/admin/portfolio", label: "Portfolio", keywords: "projects gallery case studies", icon: FolderKanban },
  { href: "/admin/testimonials", label: "Testimonials", keywords: "reviews feedback ratings", icon: MessageSquareQuote },
  { href: "/admin/blog", label: "Blog", keywords: "articles posts tags seo", icon: FileText },
  { href: "/admin/faqs", label: "FAQs", keywords: "questions answers accordion", icon: HelpCircle },
  { href: "/admin/enquiries", label: "Enquiries", keywords: "messages contact requests", icon: Inbox },
  { href: "/admin/leads", label: "Leads CRM", keywords: "pipeline follow-up sales", icon: Users },
  { href: "/admin/media", label: "Media Library", keywords: "images uploads assets", icon: ImageIcon },
  { href: "/admin/menus", label: "Navigation Menus", keywords: "header footer dropdown links", icon: Menu },
  { href: "/admin/seo", label: "SEO Management", keywords: "meta title description canonical", icon: Search },
  { href: "/admin/settings", label: "Website Settings", keywords: "business contact social whatsapp", icon: Settings },
  { href: "/admin/users", label: "Admin Users", keywords: "owner admin editor rbac", icon: ShieldCheck },
  { href: "/admin/activity-logs", label: "Activity Logs", keywords: "audit trail history login", icon: Activity },
];

export function AdminShell({
  admin,
  newEnquiriesCount = 0,
  openLeadsCount = 0,
  dueFollowUpsCount = 0,
  children,
}: {
  admin: AdminUser;
  newEnquiriesCount?: number;
  openLeadsCount?: number;
  dueFollowUpsCount?: number;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, setTheme } = useAppPreferences();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setProfileOpen(false);
        setSearchFocused(false);
        setSidebarOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKey);
    };
  }, []);

  const handleSignOut = async () => {
    await fetch("/api/admin/auth-event", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event: "logout" }),
    }).catch(() => {});

    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  };

  const cycleTheme = () => {
    const order: ThemePreference[] = ["system", "light", "dark"];
    setTheme(order[(order.indexOf(theme) + 1) % order.length]);
  };

  const ThemeIcon = theme === "dark" ? Moon : theme === "light" ? Sun : Monitor;
  const canonicalRole = normalizeAdminRole(admin.role);
  const roleLabel = ROLE_LABELS[canonicalRole];

  const activeNav = useMemo(() => {
    if (pathname === "/admin") return NAV_LINKS[0];
    return (
      NAV_LINKS.find(
        (item) => item.href !== "/admin" && pathname.startsWith(item.href)
      ) ?? NAV_LINKS[0]
    );
  }, [pathname]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return NAV_LINKS.slice(0, 6);
    return NAV_LINKS.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q) ||
        item.href.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="space-y-6">
        <Link href="/admin" className="flex items-center gap-3 px-2">
          <Image
            src="/icons/cgsoft-icon.png"
            alt="CGSOFT SOLUTIONS"
            width={36}
            height={36}
            className="h-9 w-9 shrink-0 rounded-full object-contain"
          />
          <div>
            <p className="text-sm font-bold text-[#111827] dark:text-[#F8FAFC]">
              CGSOFT CMS
            </p>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#2563EB] dark:text-[#22D3EE]">
              Admin Panel
            </p>
          </div>
        </Link>

        <nav className="space-y-1" aria-label="Admin Navigation">
          {NAV_LINKS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "brand-gradient text-white shadow-sm shadow-blue-600/20"
                    : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/60"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 border-t border-slate-200 dark:border-slate-800 pt-4">
        <div className="px-2">
          <p className="text-xs font-semibold text-[#111827] dark:text-[#F8FAFC] truncate">
            {admin.full_name}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
            {admin.email} • {roleLabel}
          </p>
        </div>
        <button
          type="button"
          onClick={handleSignOut}
          className="flex w-full items-center gap-2.5 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] dark:bg-[#0B1020]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E152B]">
        <div className="sticky top-0 h-screen overflow-y-auto">{sidebarContent}</div>
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-64 bg-white dark:bg-[#0E152B] h-full shadow-xl overflow-y-auto">
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="absolute right-3 top-4 rounded-lg p-1.5 text-slate-500"
              aria-label="Close Sidebar"
            >
              <X className="h-5 w-5" />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0E152B]/95 backdrop-blur-md px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden rounded-lg border border-slate-200 dark:border-slate-700 p-2"
              aria-label="Open Admin Menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            <nav aria-label="Admin Breadcrumbs" className="hidden sm:flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
              <Link href="/admin" className="hover:text-[#2563EB] dark:hover:text-[#22D3EE]">
                Admin
              </Link>
              {activeNav.href !== "/admin" && (
                <>
                  <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                  <span className="font-semibold text-[#111827] dark:text-[#F8FAFC] truncate">
                    {activeNav.label}
                  </span>
                </>
              )}
              {activeNav.href === "/admin" && (
                <>
                  <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                  <span className="font-semibold text-[#111827] dark:text-[#F8FAFC]">
                    Dashboard
                  </span>
                </>
              )}
            </nav>
          </div>

          <div ref={searchRef} className="relative flex-1 max-w-xs hidden md:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSearchFocused(true);
              }}
              placeholder="Jump to CMS module..."
              aria-label="Search admin modules"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] pl-8 pr-3 py-1.5 text-xs text-[#111827] dark:text-[#F8FAFC] focus:border-[#2563EB] focus:outline-none"
            />
            {searchFocused && (
              <div className="absolute left-0 right-0 mt-1.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-2 shadow-xl z-50 max-h-72 overflow-y-auto">
                {searchResults.length === 0 ? (
                  <p className="px-3 py-2 text-xs text-slate-500">No matching modules.</p>
                ) : (
                  searchResults.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => {
                          setSearchFocused(false);
                          setSearchQuery("");
                        }}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <Icon className="h-3.5 w-3.5 text-[#2563EB] dark:text-[#22D3EE]" />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <AdminNotifications
              newEnquiriesCount={newEnquiriesCount}
              openLeadsCount={openLeadsCount}
              dueFollowUpsCount={dueFollowUpsCount}
            />
            <button
              type="button"
              onClick={cycleTheme}
              aria-label="Switch theme"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <ThemeIcon className="h-3.5 w-3.5" />
              <span className="capitalize hidden xl:inline">{theme}</span>
            </button>
            <Link
              href="/"
              target="_blank"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-semibold text-[#2563EB] dark:text-[#22D3EE] hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <span>View Site</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>

            <div ref={profileRef} className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((prev) => !prev)}
                aria-expanded={profileOpen}
                aria-label="Admin profile menu"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-lg brand-gradient text-[10px] font-bold text-white">
                  {admin.full_name.slice(0, 2).toUpperCase()}
                </span>
                <span className="hidden sm:inline max-w-[110px] truncate">
                  {admin.full_name}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-3 shadow-xl z-50 space-y-2">
                  <div className="border-b border-slate-100 dark:border-slate-800 pb-2.5 px-1">
                    <p className="text-xs font-bold text-[#111827] dark:text-[#F8FAFC] truncate">
                      {admin.full_name}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">{admin.email}</p>
                    <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-blue-50 dark:bg-cyan-500/10 px-2 py-0.5 text-[10px] font-semibold text-[#2563EB] dark:text-[#22D3EE]">
                      <UserCheck className="h-3 w-3" />
                      {roleLabel}
                    </span>
                  </div>
                  <Link
                    href="/admin/users"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>Admin Users & Roles</span>
                  </Link>
                  <Link
                    href="/admin/activity-logs"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <Activity className="h-3.5 w-3.5" />
                    <span>Activity Logs</span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
