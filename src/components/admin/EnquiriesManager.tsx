"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CalendarClock,
  Check,
  Download,
  Inbox,
  Loader2,
  Mail,
  MessageCircle,
  Pencil,
  Phone,
  Plus,
  Trash2,
  UserPlus,
} from "lucide-react";
import {
  convertEnquiryToLeadAction,
  deleteEnquiryAction,
  updateEnquiryAction,
  updateEnquiryFollowUpAction,
  upsertEnquiryNoteAction,
} from "@/lib/actions/admin";
import { buildWhatsAppUrl } from "@/lib/i18n/locale";
import { SearchFilterBar } from "@/components/admin/SearchFilterBar";
import { StatusBadge } from "@/components/ui/Badge";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Pagination } from "@/components/ui/Pagination";
import { useToast } from "@/components/ui/Toast";
import type {
  Enquiry,
  EnquiryNote,
  EnquiryStatus,
  FollowUpStatus,
  Service,
} from "@/types/database";

const ALL_STATUSES: EnquiryStatus[] = [
  "new",
  "contacted",
  "interested",
  "quotation_sent",
  "negotiation",
  "confirmed",
  "in_progress",
  "completed",
  "cancelled",
];

const PENDING_GROUP = new Set<EnquiryStatus>([
  "new",
  "contacted",
  "interested",
  "quotation_sent",
  "negotiation",
]);

const FOLLOW_UP_STATUSES: FollowUpStatus[] = [
  "none",
  "pending",
  "completed",
  "rescheduled",
];

const PAGE_SIZE = 8;

type ViewTab =
  | "all"
  | "new"
  | "pending_group"
  | "confirmed"
  | "in_progress"
  | "completed"
  | "cancelled"
  | "followups";

export function EnquiriesManager({
  initialEnquiries,
  initialNotes,
  services,
}: {
  initialEnquiries: Enquiry[];
  initialNotes: EnquiryNote[];
  services: Service[];
}) {
  const router = useRouter();
  const { showToast } = useToast();

  const [tab, setTab] = useState<ViewTab>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [serviceFilter, setServiceFilter] = useState<string>("all");
  const [fromDate, setFromDate] = useState<string>("");
  const [toDate, setToDate] = useState<string>("");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(
    initialEnquiries[0]?.id ?? null
  );

  // Follow-up editor state keyed by enquiry id
  const [followUpDrafts, setFollowUpDrafts] = useState<
    Record<string, { at: string; status: FollowUpStatus }>
  >(() => {
    const map: Record<string, { at: string; status: FollowUpStatus }> = {};
    initialEnquiries.forEach((e) => {
      map[e.id] = {
        at: e.follow_up_at ? e.follow_up_at.slice(0, 16) : "",
        status: e.follow_up_status || "none",
      };
    });
    return map;
  });

  // Private internal notes state
  const [newNoteText, setNewNoteText] = useState<Record<string, string>>({});
  const [newNoteType, setNewNoteType] = useState<
    Record<string, EnquiryNote["note_type"]>
  >({});
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editingNoteText, setEditingNoteText] = useState<string>("");

  const [nowTs] = useState(() => Date.now());

  const { overdueCount, upcomingCount } = useMemo(() => {
    const weekLater = nowTs + 7 * 24 * 60 * 60 * 1000;
    let overdue = 0;
    let upcoming = 0;
    for (const item of initialEnquiries) {
      if (
        item.follow_up_at &&
        (item.follow_up_status === "pending" ||
          item.follow_up_status === "rescheduled")
      ) {
        const ts = new Date(item.follow_up_at).getTime();
        if (ts < nowTs) overdue += 1;
        else if (ts <= weekLater) upcoming += 1;
      }
    }
    return { overdueCount: overdue, upcomingCount: upcoming };
  }, [initialEnquiries, nowTs]);

  const serviceOptions = useMemo(() => {
    const set = new Set<string>();
    services.forEach((s) => set.add(s.title_en));
    initialEnquiries.forEach((e) => {
      if (e.service_interest) set.add(e.service_interest);
    });
    return Array.from(set);
  }, [services, initialEnquiries]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = initialEnquiries.filter((e) => {
      if (tab === "new" && e.status !== "new") return false;
      if (tab === "pending_group" && !PENDING_GROUP.has(e.status)) return false;
      if (tab === "confirmed" && e.status !== "confirmed") return false;
      if (tab === "in_progress" && e.status !== "in_progress") return false;
      if (tab === "completed" && e.status !== "completed") return false;
      if (tab === "cancelled" && e.status !== "cancelled") return false;
      if (
        tab === "followups" &&
        !(
          e.follow_up_at &&
          (e.follow_up_status === "pending" ||
            e.follow_up_status === "rescheduled")
        )
      ) {
        return false;
      }

      if (statusFilter !== "all" && e.status !== statusFilter) return false;
      if (
        serviceFilter !== "all" &&
        (e.service_interest || "") !== serviceFilter
      ) {
        return false;
      }
      if (fromDate && e.created_at.slice(0, 10) < fromDate) return false;
      if (toDate && e.created_at.slice(0, 10) > toDate) return false;

      if (q) {
        const matches =
          e.full_name.toLowerCase().includes(q) ||
          e.phone.toLowerCase().includes(q) ||
          (e.email || "").toLowerCase().includes(q) ||
          (e.company_name || "").toLowerCase().includes(q) ||
          (e.service_interest || "").toLowerCase().includes(q);
        if (!matches) return false;
      }

      return true;
    });

    return [...list].sort((a, b) => {
      const diff =
        new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      return sortOrder === "oldest" ? diff : -diff;
    });
  }, [
    initialEnquiries,
    tab,
    statusFilter,
    serviceFilter,
    fromDate,
    toDate,
    search,
    sortOrder,
  ]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const exportCsvUrl = useMemo(() => {
    const params = new URLSearchParams();
    const effectiveStatus =
      statusFilter !== "all"
        ? statusFilter
        : tab !== "all" && tab !== "followups"
          ? tab
          : "all";
    params.set("status", effectiveStatus);
    if (serviceFilter !== "all") params.set("service", serviceFilter);
    if (search.trim()) params.set("search", search.trim());
    if (fromDate) params.set("from", fromDate);
    if (toDate) params.set("to", toDate);
    params.set("sort", sortOrder);
    return `/api/admin/enquiries/export?${params.toString()}`;
  }, [statusFilter, tab, serviceFilter, search, fromDate, toDate, sortOrder]);

  const handleStatusChange = async (
    enquiry: Enquiry,
    nextStatus: EnquiryStatus
  ) => {
    setBusyId(enquiry.id);
    const res = await updateEnquiryAction({
      id: enquiry.id,
      status: nextStatus,
    });
    setBusyId(null);
    if (!res.ok) {
      showToast({ variant: "error", title: "Status update failed", description: res.error });
    } else {
      showToast({
        variant: "success",
        title: "Lead status updated",
        description: nextStatus.replace(/_/g, " "),
      });
    }
    router.refresh();
  };

  const handleSaveFollowUp = async (enquiryId: string) => {
    const draft = followUpDrafts[enquiryId] ?? { at: "", status: "pending" };
    setBusyId(enquiryId);
    const res = await updateEnquiryFollowUpAction({
      enquiry_id: enquiryId,
      follow_up_at: draft.at ? new Date(draft.at).toISOString() : null,
      follow_up_status: draft.status,
    });
    setBusyId(null);
    if (!res.ok) {
      showToast({ variant: "error", title: "Follow-up save failed", description: res.error });
    } else {
      showToast({ variant: "success", title: "Follow-up schedule saved" });
    }
    router.refresh();
  };

  const handleAddNote = async (enquiryId: string) => {
    const text = (newNoteText[enquiryId] || "").trim();
    if (text.length < 2) return;
    setBusyId(enquiryId);
    const res = await upsertEnquiryNoteAction({
      enquiry_id: enquiryId,
      note: text,
      note_type: newNoteType[enquiryId] || "internal",
    });
    setBusyId(null);
    if (!res.ok) {
      showToast({ variant: "error", title: "Note failed", description: res.error });
      return;
    }
    setNewNoteText((prev) => ({ ...prev, [enquiryId]: "" }));
    showToast({ variant: "success", title: "Internal note saved" });
    router.refresh();
  };

  const handleUpdateNote = async (note: EnquiryNote) => {
    if (editingNoteText.trim().length < 2) return;
    setBusyId(note.enquiry_id);
    const res = await upsertEnquiryNoteAction({
      id: note.id,
      enquiry_id: note.enquiry_id,
      note: editingNoteText.trim(),
      note_type: note.note_type,
    });
    setBusyId(null);
    if (!res.ok) {
      showToast({ variant: "error", title: "Edit note failed", description: res.error });
      return;
    }
    setEditingNoteId(null);
    setEditingNoteText("");
    showToast({ variant: "success", title: "Internal note updated" });
    router.refresh();
  };

  const handleConvert = async (enquiryId: string) => {
    setBusyId(enquiryId);
    const res = await convertEnquiryToLeadAction(enquiryId);
    setBusyId(null);
    if (!res.ok) {
      showToast({ variant: "error", title: "Conversion failed", description: res.error });
      return;
    }
    showToast({ variant: "success", title: "Lead confirmed & added to CRM" });
    router.refresh();
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    setBusyId(deleteId);
    const res = await deleteEnquiryAction(deleteId);
    setBusyId(null);
    if (!res.ok) {
      showToast({ variant: "error", title: "Delete failed", description: res.error });
    } else {
      showToast({ variant: "success", title: "Enquiry deleted" });
    }
    setDeleteId(null);
    router.refresh();
  };

  const inputClass =
    "rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1020] px-3 py-1.5 text-xs";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold">Enquiries & Lead CRM</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Track leads from all forms, schedule follow-ups, manage private internal notes, and export filtered CSVs.
          </p>
        </div>

        <a
          href={exportCsvUrl}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111936] px-4 py-2 text-xs font-semibold hover:border-[#2563EB] dark:hover:border-[#22D3EE]"
        >
          <Download className="h-4 w-4 text-[#2563EB] dark:text-[#22D3EE]" />
          <span>Export Filtered CSV ({filtered.length})</span>
        </a>
      </div>

      {/* Follow-up Reminders Banner */}
      {(overdueCount > 0 || upcomingCount > 0) && (
        <div className="rounded-2xl border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/30 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-xs text-amber-900 dark:text-amber-200">
            <AlertCircle className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
            <div>
              <p className="font-bold">Follow-up Reminders</p>
              <p>
                {overdueCount} overdue • {upcomingCount} upcoming in the next 7 days.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setTab("followups");
              setPage(1);
            }}
            className="rounded-xl bg-amber-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-amber-700"
          >
            View Follow-ups
          </button>
        </div>
      )}

      {/* Dashboard Tabs */}
      <SearchFilterBar
        searchValue={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        searchPlaceholder="Search by name, phone, email, or business..."
        activeFilter={tab}
        onFilterChange={(val) => {
          setTab(val as ViewTab);
          setPage(1);
        }}
        filters={[
          { label: "All Enquiries", value: "all", count: initialEnquiries.length },
          {
            label: "New",
            value: "new",
            count: initialEnquiries.filter((e) => e.status === "new").length,
          },
          {
            label: "Pending",
            value: "pending_group",
            count: initialEnquiries.filter((e) => PENDING_GROUP.has(e.status)).length,
          },
          {
            label: "Confirmed",
            value: "confirmed",
            count: initialEnquiries.filter((e) => e.status === "confirmed").length,
          },
          {
            label: "In Progress",
            value: "in_progress",
            count: initialEnquiries.filter((e) => e.status === "in_progress").length,
          },
          {
            label: "Completed",
            value: "completed",
            count: initialEnquiries.filter((e) => e.status === "completed").length,
          },
          {
            label: "Cancelled",
            value: "cancelled",
            count: initialEnquiries.filter((e) => e.status === "cancelled").length,
          },
          {
            label: "Follow-ups",
            value: "followups",
            count: overdueCount + upcomingCount,
          },
        ]}
      />

      {/* Granular Filters (Status, Service, Date Range, Sort) */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-4">
        <select
          aria-label="Filter by lead status"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className={inputClass}
        >
          <option value="all">All 9 Lead Statuses</option>
          {ALL_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st.replace(/_/g, " ")}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by interested service"
          value={serviceFilter}
          onChange={(e) => {
            setServiceFilter(e.target.value);
            setPage(1);
          }}
          className={inputClass}
        >
          <option value="all">All Services</option>
          {serviceOptions.map((svc) => (
            <option key={svc} value={svc}>
              {svc}
            </option>
          ))}
        </select>

        <div className="flex items-center gap-1.5 text-xs">
          <span className="text-slate-500">From:</span>
          <input
            type="date"
            aria-label="Filter from date"
            value={fromDate}
            onChange={(e) => {
              setFromDate(e.target.value);
              setPage(1);
            }}
            className={inputClass}
          />
        </div>

        <div className="flex items-center gap-1.5 text-xs">
          <span className="text-slate-500">To:</span>
          <input
            type="date"
            aria-label="Filter to date"
            value={toDate}
            onChange={(e) => {
              setToDate(e.target.value);
              setPage(1);
            }}
            className={inputClass}
          />
        </div>

        <select
          aria-label="Sort enquiries"
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value as "newest" | "oldest")}
          className={inputClass}
        >
          <option value="newest">Sort: Newest First</option>
          <option value="oldest">Sort: Oldest First</option>
        </select>
      </div>

      {pageItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111936] p-12 text-center space-y-2">
          <Inbox className="mx-auto h-10 w-10 text-slate-400" />
          <p className="font-bold">No enquiries match your criteria</p>
          <p className="text-sm text-slate-500">
            Submissions from Contact, Get a Quote, Service pages, and Portfolio enquiries appear here.
          </p>
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {pageItems.map((item) => {
              const notes = initialNotes.filter((n) => n.enquiry_id === item.id);
              const draftFollow = followUpDrafts[item.id] ?? {
                at: item.follow_up_at ? item.follow_up_at.slice(0, 16) : "",
                status: item.follow_up_status || "none",
              };
              const isOverdue =
                item.follow_up_at &&
                (item.follow_up_status === "pending" ||
                  item.follow_up_status === "rescheduled") &&
                new Date(item.follow_up_at).getTime() < nowTs;
              const isExpanded = expandedId === item.id;

              return (
                <div
                  key={item.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-5 sm:p-6 space-y-4"
                >
                  {/* Header Summary */}
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-lg font-bold">{item.full_name}</h2>
                        {item.company_name && (
                          <span className="text-xs font-medium text-slate-500">
                            ({item.company_name})
                          </span>
                        )}
                        <StatusBadge status={item.status} />
                        {isOverdue && (
                          <span className="rounded-full bg-red-100 dark:bg-red-950/60 px-2.5 py-0.5 text-[10px] font-bold text-red-700 dark:text-red-300">
                            Overdue Follow-up
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                        <span>{item.phone}</span>
                        {item.email && <span>• {item.email}</span>}
                        <span>• Source: {item.source_page}</span>
                        <span>• {new Date(item.created_at).toLocaleString("en-IN")}</span>
                      </div>

                      <div className="flex flex-wrap gap-3 text-xs pt-0.5">
                        {item.service_interest && (
                          <span className="font-semibold text-[#6D28D9] dark:text-[#22D3EE]">
                            Service: {item.service_interest}
                          </span>
                        )}
                        {item.project_budget && (
                          <span className="font-semibold text-emerald-700 dark:text-emerald-300">
                            Budget: {item.project_budget}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={`tel:${item.phone.replace(/\s+/g, "")}`}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <Phone className="h-3.5 w-3.5 text-[#2563EB] dark:text-[#22D3EE]" />
                        <span>Call</span>
                      </a>

                      <a
                        href={buildWhatsAppUrl(
                          item.phone,
                          `Hello ${item.full_name}, thank you for contacting CGSOFT SOLUTIONS regarding ${
                            item.service_interest || "your enquiry"
                          }.`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        <span>WhatsApp</span>
                      </a>

                      {item.email && (
                        <a
                          href={`mailto:${item.email}`}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          <Mail className="h-3.5 w-3.5" />
                          <span>Email</span>
                        </a>
                      )}

                      {!item.lead_id && (
                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() => handleConvert(item.id)}
                          className="inline-flex items-center gap-1.5 rounded-xl brand-gradient px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-60"
                        >
                          <UserPlus className="h-3.5 w-3.5" />
                          <span>Convert to CRM</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          setExpandedId(isExpanded ? null : item.id)
                        }
                        className="rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold"
                      >
                        {isExpanded ? "Hide Details" : `Details & Notes (${notes.length})`}
                      </button>

                      <button
                        type="button"
                        disabled={busyId === item.id}
                        onClick={() => setDeleteId(item.id)}
                        className="inline-flex items-center rounded-xl border border-red-200 dark:border-red-900 px-2.5 py-1.5 text-xs text-red-600"
                        title="Delete enquiry"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Message */}
                  <p className="rounded-xl bg-slate-50 dark:bg-[#0B1020] p-4 text-sm whitespace-pre-line">
                    {item.message}
                  </p>

                  {/* Status + Follow-up Controls */}
                  <div className="grid gap-3 md:grid-cols-12 items-end">
                    <div className="md:col-span-3">
                      <label className="mb-1 block text-xs font-semibold">
                        Lead Status
                      </label>
                      <select
                        value={item.status}
                        disabled={busyId === item.id}
                        onChange={(e) =>
                          handleStatusChange(item, e.target.value as EnquiryStatus)
                        }
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1020] px-3 py-2 text-xs font-medium capitalize"
                      >
                        {ALL_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st.replace(/_/g, " ")}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="md:col-span-4">
                      <label className="mb-1 flex items-center gap-1 text-xs font-semibold">
                        <CalendarClock className="h-3.5 w-3.5 text-[#2563EB] dark:text-[#22D3EE]" />
                        <span>Follow-up Date & Time</span>
                      </label>
                      <input
                        type="datetime-local"
                        value={draftFollow.at}
                        onChange={(e) =>
                          setFollowUpDrafts((prev) => ({
                            ...prev,
                            [item.id]: {
                              ...draftFollow,
                              at: e.target.value,
                              status:
                                draftFollow.status === "none" && e.target.value
                                  ? "pending"
                                  : draftFollow.status,
                            },
                          }))
                        }
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1020] px-3 py-1.5 text-xs"
                      />
                    </div>

                    <div className="md:col-span-3">
                      <label className="mb-1 block text-xs font-semibold">
                        Follow-up Status
                      </label>
                      <select
                        value={draftFollow.status}
                        onChange={(e) =>
                          setFollowUpDrafts((prev) => ({
                            ...prev,
                            [item.id]: {
                              ...draftFollow,
                              status: e.target.value as FollowUpStatus,
                            },
                          }))
                        }
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1020] px-3 py-2 text-xs capitalize"
                      >
                        {FOLLOW_UP_STATUSES.map((fs) => (
                          <option key={fs} value={fs}>
                            {fs}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="md:col-span-2">
                      <button
                        type="button"
                        disabled={busyId === item.id}
                        onClick={() => handleSaveFollowUp(item.id)}
                        className="w-full inline-flex items-center justify-center gap-1 rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        {busyId === item.id && (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        )}
                        <span>Save Follow-up</span>
                      </button>
                    </div>
                  </div>

                  {/* Expanded Private Internal Notes History */}
                  {isExpanded && (
                    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1020]/70 p-4 space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                          Private Internal Notes ({notes.length})
                        </h3>
                        <span className="text-[11px] text-slate-500">
                          Visible only to authorized admins
                        </span>
                      </div>

                      <div className="flex flex-col sm:flex-row gap-2">
                        <select
                          aria-label="Note type"
                          value={newNoteType[item.id] || "internal"}
                          onChange={(e) =>
                            setNewNoteType((prev) => ({
                              ...prev,
                              [item.id]: e.target.value as EnquiryNote["note_type"],
                            }))
                          }
                          className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111936] px-3 py-2 text-xs"
                        >
                          <option value="internal">Internal Note</option>
                          <option value="call">Phone Call</option>
                          <option value="whatsapp">WhatsApp Chat</option>
                          <option value="email">Email Sent</option>
                        </select>

                        <input
                          value={newNoteText[item.id] || ""}
                          onChange={(e) =>
                            setNewNoteText((prev) => ({
                              ...prev,
                              [item.id]: e.target.value,
                            }))
                          }
                          placeholder="Add private note (calls, quote discussion, client preferences)..."
                          className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111936] px-3 py-2 text-xs"
                        />

                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() => handleAddNote(item.id)}
                          className="inline-flex items-center justify-center gap-1 rounded-xl brand-gradient px-4 py-2 text-xs font-semibold text-white"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Add Note</span>
                        </button>
                      </div>

                      {notes.length === 0 ? (
                        <p className="text-xs text-slate-500">
                          No internal notes added for this enquiry yet.
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {notes.map((n) => (
                            <div
                              key={n.id}
                              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-3 text-xs space-y-1.5"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-semibold uppercase">
                                  {n.note_type.replace(/_/g, " ")}
                                </span>
                                <div className="flex items-center gap-2 text-slate-400">
                                  <span>
                                    {new Date(n.created_at).toLocaleString("en-IN")}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingNoteId(n.id);
                                      setEditingNoteText(n.note);
                                    }}
                                    className="text-slate-500 hover:text-[#2563EB]"
                                    title="Edit note"
                                  >
                                    <Pencil className="h-3 w-3" />
                                  </button>
                                </div>
                              </div>

                              {editingNoteId === n.id ? (
                                <div className="flex gap-2 pt-1">
                                  <input
                                    value={editingNoteText}
                                    onChange={(e) => setEditingNoteText(e.target.value)}
                                    className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1020] px-2.5 py-1 text-xs"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => handleUpdateNote(n)}
                                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white"
                                  >
                                    <Check className="h-3 w-3" />
                                    <span>Save</span>
                                  </button>
                                </div>
                              ) : (
                                <p className="text-slate-700 dark:text-slate-200 whitespace-pre-line">
                                  {n.note}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {totalPages > 1 && (
            <Pagination
              page={safePage}
              totalPages={totalPages}
              onPageChange={setPage}
            />
          )}
        </>
      )}

      <ConfirmDialog
        open={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={confirmDelete}
        title="Delete Enquiry"
        message="Are you sure you want to permanently delete this customer enquiry?"
        confirmLabel="Delete"
        loading={Boolean(deleteId && busyId === deleteId)}
      />
    </div>
  );
}
