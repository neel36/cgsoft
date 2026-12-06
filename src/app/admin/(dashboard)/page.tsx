import Link from "next/link";
import {
  Activity,
  BarChart3,
  Briefcase,
  CalendarClock,
  Clock,
  FileText,
  FolderKanban,
  Inbox,
  LayoutTemplate,
  MailCheck,
  Plus,
} from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getFollowUpWindowBounds } from "@/lib/utils/format";
import { DashboardCard } from "@/components/admin/DashboardCard";
import { StatusBadge } from "@/components/ui/Badge";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const supabase = await createSupabaseServerClient();
  const { nowIso, windowEndIso: weekLaterIso } = getFollowUpWindowBounds(7);

  const [
    totalEnquiriesRes,
    newEnquiriesRes,
    pendingEnquiriesRes,
    confirmedLeadsRes,
    inProgressLeadsRes,
    completedLeadsRes,
    cancelledLeadsRes,
    completedProjectsRes,
    totalServicesRes,
    publishedBlogPostsRes,
    recentEnquiriesRes,
    recentActivitiesRes,
    dueFollowUpsRes,
  ] = await Promise.all([
    supabase
      .from("enquiries")
      .select("id", { count: "exact", head: true })
      .is("deleted_at", null),
    supabase
      .from("enquiries")
      .select("id", { count: "exact", head: true })
      .eq("status", "new")
      .is("deleted_at", null),
    supabase
      .from("enquiries")
      .select("id", { count: "exact", head: true })
      .in("status", ["new", "contacted", "interested", "quotation_sent", "negotiation"])
      .is("deleted_at", null),
    supabase
      .from("enquiries")
      .select("id", { count: "exact", head: true })
      .eq("status", "confirmed")
      .is("deleted_at", null),
    supabase
      .from("enquiries")
      .select("id", { count: "exact", head: true })
      .eq("status", "in_progress")
      .is("deleted_at", null),
    supabase
      .from("enquiries")
      .select("id", { count: "exact", head: true })
      .eq("status", "completed")
      .is("deleted_at", null),
    supabase
      .from("enquiries")
      .select("id", { count: "exact", head: true })
      .eq("status", "cancelled")
      .is("deleted_at", null),
    supabase
      .from("portfolios")
      .select("id", { count: "exact", head: true })
      .eq("is_published", true)
      .is("deleted_at", null),
    supabase
      .from("services")
      .select("id", { count: "exact", head: true })
      .is("deleted_at", null),
    supabase
      .from("blog_posts")
      .select("id", { count: "exact", head: true })
      .eq("is_published", true)
      .is("deleted_at", null),
    supabase
      .from("enquiries")
      .select("id, full_name, phone, service_interest, status, created_at")
      .is("deleted_at", null)
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("activity_logs")
      .select("id, action, entity_type, summary, actor_email, created_at")
      .order("created_at", { ascending: false })
      .limit(6),
    supabase
      .from("enquiries")
      .select("id, full_name, phone, service_interest, follow_up_at, follow_up_status")
      .in("follow_up_status", ["pending", "rescheduled"])
      .lte("follow_up_at", weekLaterIso)
      .is("deleted_at", null)
      .order("follow_up_at", { ascending: true })
      .limit(6),
  ]);

  const totalEnquiries = totalEnquiriesRes.count ?? 0;
  const newEnquiries = newEnquiriesRes.count ?? 0;
  const pendingEnquiries = pendingEnquiriesRes.count ?? 0;
  const confirmedLeads = confirmedLeadsRes.count ?? 0;
  const inProgressLeads = inProgressLeadsRes.count ?? 0;
  const completedLeads = completedLeadsRes.count ?? 0;
  const cancelledLeads = cancelledLeadsRes.count ?? 0;
  const completedProjects = completedProjectsRes.count ?? 0;
  const totalServices = totalServicesRes.count ?? 0;
  const publishedBlogs = publishedBlogPostsRes.count ?? 0;

  const cards = [
    { label: "Total Enquiries", value: totalEnquiries, href: "/admin/enquiries", icon: Inbox },
    { label: "New Enquiries", value: newEnquiries, href: "/admin/enquiries", icon: MailCheck },
    { label: "Pending Enquiries", value: pendingEnquiries, href: "/admin/enquiries", icon: Clock },
    { label: "Completed Projects", value: completedProjects, href: "/admin/portfolio", icon: FolderKanban },
    { label: "Total Services", value: totalServices, href: "/admin/services", icon: Briefcase },
    { label: "Published Blog Posts", value: publishedBlogs, href: "/admin/blog", icon: FileText },
  ];

  const enquiryDistribution = [
    { label: "New", count: newEnquiries, color: "bg-[#2563EB]" },
    {
      label: "Active / Pending",
      count: Math.max(0, pendingEnquiries - newEnquiries),
      color: "bg-[#22D3EE]",
    },
    { label: "Confirmed", count: confirmedLeads, color: "bg-[#6D28D9]" },
    { label: "In Progress", count: inProgressLeads, color: "bg-indigo-500" },
    { label: "Completed", count: completedLeads, color: "bg-emerald-500" },
    { label: "Cancelled", count: cancelledLeads, color: "bg-slate-400" },
  ];

  const maxEnquiryBar = Math.max(1, ...enquiryDistribution.map((d) => d.count));

  const quickActions = [
    { label: "Add Service", href: "/admin/services?action=new", icon: Plus },
    { label: "Add Blog Post", href: "/admin/blog?action=new", icon: FileText },
    { label: "Add Portfolio Project", href: "/admin/portfolio?action=new", icon: FolderKanban },
    { label: "View Enquiries", href: "/admin/enquiries", icon: Inbox },
    { label: "Edit Homepage", href: "/admin/homepage", icon: LayoutTemplate },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111827] dark:text-[#F8FAFC]">
            Dashboard Overview
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Live database metrics, follow-up reminders, quick actions, and audit activity for CGSOFT SOLUTIONS.
          </p>
        </div>
      </div>

      {/* Quick Actions */}
      <section aria-label="Quick Actions" className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-5 space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Quick Actions
        </h2>
        <div className="flex flex-wrap gap-2.5">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.label}
                href={action.href}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] px-3.5 py-2 text-xs font-semibold text-[#111827] dark:text-[#F8FAFC] hover:border-[#2563EB] hover:text-[#2563EB] dark:hover:border-[#22D3EE] dark:hover:text-[#22D3EE] transition-colors"
              >
                <Icon className="h-3.5 w-3.5 text-[#2563EB] dark:text-[#22D3EE]" />
                <span>{action.label}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Live Database KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <DashboardCard
              key={card.label}
              label={card.label}
              value={card.value}
              href={card.href}
              icon={<Icon className="h-4 w-4" />}
            />
          );
        })}
      </div>

      {/* Follow-up Reminders (only when real follow-ups exist) */}
      {dueFollowUpsRes.data && dueFollowUpsRes.data.length > 0 && (
        <section className="rounded-2xl border border-amber-300 dark:border-amber-700 bg-amber-50/70 dark:bg-amber-950/20 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold flex items-center gap-2 text-amber-900 dark:text-amber-200">
              <CalendarClock className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              <span>Upcoming & Overdue Follow-ups</span>
            </h2>
            <Link
              href="/admin/enquiries"
              className="text-xs font-semibold text-[#2563EB] dark:text-[#22D3EE]"
            >
              Open Lead CRM
            </Link>
          </div>
          <div className="divide-y divide-amber-200 dark:divide-amber-800/50">
            {dueFollowUpsRes.data.map((f) => {
              const overdue = f.follow_up_at && f.follow_up_at < nowIso;
              return (
                <div
                  key={f.id}
                  className="py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <p className="font-bold text-[#111827] dark:text-[#F8FAFC]">
                      {f.full_name} • {f.phone}
                    </p>
                    <p className="text-slate-600 dark:text-slate-300">
                      {f.service_interest || "General Enquiry"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        overdue
                          ? "bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300"
                          : "bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200"
                      }`}
                    >
                      {overdue ? "Overdue" : "Upcoming"}:{" "}
                      {f.follow_up_at
                        ? new Date(f.follow_up_at).toLocaleString("en-IN")
                        : "Scheduled"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Conditional Real-Data Enquiry Chart */}
      {totalEnquiries > 0 && (
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-[#2563EB] dark:text-[#22D3EE]" />
              <span>Enquiry Pipeline Distribution (Live Data)</span>
            </h2>
            <span className="text-xs text-slate-500">
              {totalEnquiries} total enquiries
            </span>
          </div>
          <div className="space-y-3">
            {enquiryDistribution.map((bar) => (
              <div key={bar.label} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span>{bar.label}</span>
                  <span>{bar.count}</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${bar.color}`}
                    style={{
                      width: `${Math.round((bar.count / maxEnquiryBar) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold">Recent Enquiries</h2>
            <Link
              href="/admin/enquiries"
              className="text-xs font-semibold text-[#2563EB] dark:text-[#22D3EE]"
            >
              Manage All
            </Link>
          </div>
          {!recentEnquiriesRes.data || recentEnquiriesRes.data.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">No enquiries received yet.</p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {recentEnquiriesRes.data.map((item) => (
                <div key={item.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold truncate">{item.full_name}</p>
                    <p className="text-xs text-slate-500 truncate">
                      {item.phone} • {item.service_interest || "General"}
                    </p>
                  </div>
                  <StatusBadge status={item.status} />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold flex items-center gap-2">
              <Activity className="h-4 w-4 text-[#2563EB] dark:text-[#22D3EE]" />
              <span>Recent Admin Activities</span>
            </h2>
            <Link
              href="/admin/activity-logs"
              className="text-xs font-semibold text-[#2563EB] dark:text-[#22D3EE]"
            >
              View Audit Log
            </Link>
          </div>
          {!recentActivitiesRes.data || recentActivitiesRes.data.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">
              No admin activities logged yet. Content updates and sign-ins appear here.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {recentActivitiesRes.data.map((entry) => (
                <div key={entry.id} className="py-3 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-block rounded-full bg-blue-50 dark:bg-cyan-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase text-[#2563EB] dark:text-[#22D3EE]">
                      {entry.action.replace(/_/g, " ")}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {new Date(entry.created_at).toLocaleString("en-IN")}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-slate-700 dark:text-slate-300 truncate">
                    {entry.summary}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
