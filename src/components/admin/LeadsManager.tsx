"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, MessageCircle, Pencil, Plus, Trash2, Users, X } from "lucide-react";
import {
  addLeadActivityAction,
  deleteLeadAction,
  upsertLeadAction,
} from "@/lib/actions/admin";
import { buildWhatsAppUrl } from "@/lib/i18n/locale";
import type {
  Lead,
  LeadActivity,
  LeadActivityType,
  LeadPriority,
  LeadSource,
  LeadStage,
  Service,
} from "@/types/database";

const STAGES: LeadStage[] = [
  "new",
  "contacted",
  "qualified",
  "proposal_sent",
  "won",
  "lost",
];

interface LeadFormState {
  id?: string;
  full_name: string;
  email: string;
  phone: string;
  company_name: string;
  service_id: string;
  service_interest: string;
  stage: LeadStage;
  priority: LeadPriority;
  estimated_value: string;
  currency: string;
  source: LeadSource;
  next_follow_up_at: string;
  notes: string;
}

const EMPTY_LEAD: LeadFormState = {
  full_name: "",
  email: "",
  phone: "",
  company_name: "",
  service_id: "",
  service_interest: "",
  stage: "new",
  priority: "medium",
  estimated_value: "",
  currency: "INR",
  source: "website",
  next_follow_up_at: "",
  notes: "",
};

export function LeadsManager({
  initialLeads,
  activities,
  services,
}: {
  initialLeads: Lead[];
  activities: LeadActivity[];
  services: Service[];
}) {
  const router = useRouter();
  const [stageFilter, setStageFilter] = useState<string>("all");
  const [editing, setEditing] = useState<LeadFormState | null>(null);
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(
    initialLeads[0]?.id ?? null
  );
  const [activityType, setActivityType] = useState<LeadActivityType>("note");
  const [activitySummary, setActivitySummary] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filtered =
    stageFilter === "all"
      ? initialLeads
      : initialLeads.filter((l) => l.stage === stageFilter);

  const selectedLead = initialLeads.find((l) => l.id === selectedLeadId) ?? null;
  const selectedActivities = activities.filter((a) => a.lead_id === selectedLeadId);

  const openEdit = (lead: Lead) => {
    setError(null);
    setEditing({
      id: lead.id,
      full_name: lead.full_name,
      email: lead.email || "",
      phone: lead.phone,
      company_name: lead.company_name || "",
      service_id: lead.service_id || "",
      service_interest: lead.service_interest || "",
      stage: lead.stage,
      priority: lead.priority,
      estimated_value: lead.estimated_value !== null ? String(lead.estimated_value) : "",
      currency: lead.currency || "INR",
      source: lead.source,
      next_follow_up_at: lead.next_follow_up_at ? lead.next_follow_up_at.slice(0, 16) : "",
      notes: lead.notes || "",
    });
  };

  const handleSaveLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError(null);

    const chosenService = services.find((s) => s.id === editing.service_id);
    const res = await upsertLeadAction({
      ...editing,
      email: editing.email || null,
      company_name: editing.company_name || null,
      service_id: editing.service_id || null,
      service_interest: chosenService?.title_en || editing.service_interest || null,
      estimated_value:
        editing.estimated_value === "" ? null : Number(editing.estimated_value),
      next_follow_up_at: editing.next_follow_up_at
        ? new Date(editing.next_follow_up_at).toISOString()
        : null,
      notes: editing.notes || null,
    });

    setSaving(false);
    if (!res.ok) {
      setError(res.error || "Failed to save lead");
      return;
    }

    setEditing(null);
    router.refresh();
  };

  const handleAddActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLeadId || !activitySummary.trim()) return;
    setSaving(true);
    const res = await addLeadActivityAction({
      lead_id: selectedLeadId,
      activity_type: activityType,
      summary: activitySummary,
    });
    setSaving(false);
    if (!res.ok) {
      window.alert(res.error || "Failed to log activity");
      return;
    }
    setActivitySummary("");
    router.refresh();
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Delete lead "${name}"?`)) return;
    const res = await deleteLeadAction(id);
    if (!res.ok) window.alert(res.error || "Delete failed");
    if (selectedLeadId === id) setSelectedLeadId(null);
    router.refresh();
  };

  const inputClass =
    "w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1020] px-3.5 py-2 text-sm";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold">Lead Management CRM</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Track lead pipeline stages, follow-ups, estimated deal values, and communication logs.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setError(null);
            setEditing({ ...EMPTY_LEAD });
          }}
          className="inline-flex items-center gap-2 rounded-xl brand-gradient px-4 py-2.5 text-sm font-semibold text-white"
        >
          <Plus className="h-4 w-4" />
          <span>Add Lead</span>
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {["all", ...STAGES].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStageFilter(st)}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold capitalize ${
              stageFilter === st
                ? "brand-gradient text-white"
                : "border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            {st.replace("_", " ")} (
            {st === "all"
              ? initialLeads.length
              : initialLeads.filter((l) => l.stage === st).length}
            )
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111936] p-12 text-center space-y-2">
          <Users className="mx-auto h-10 w-10 text-slate-400" />
          <p className="font-bold">No leads in this view</p>
          <p className="text-sm text-slate-500">
            Add a lead directly or convert incoming website enquiries into CRM leads.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-3">
            {filtered.map((lead) => (
              <div
                key={lead.id}
                onClick={() => setSelectedLeadId(lead.id)}
                className={`cursor-pointer rounded-2xl border p-5 transition-colors ${
                  selectedLeadId === lead.id
                    ? "border-[#2563EB] dark:border-[#22D3EE] bg-white dark:bg-[#111936]"
                    : "border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936]/70 hover:border-slate-300"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-bold">{lead.full_name}</h2>
                      <span className="rounded-full bg-purple-100 dark:bg-purple-900/40 px-2.5 py-0.5 text-[10px] font-semibold capitalize text-[#6D28D9] dark:text-purple-300">
                        {lead.stage.replace("_", " ")}
                      </span>
                      <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-semibold capitalize">
                        {lead.priority}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {lead.phone} {lead.email ? `• ${lead.email}` : ""}
                    </p>
                    {lead.service_interest && (
                      <p className="mt-1 text-xs font-semibold text-[#2563EB] dark:text-[#22D3EE]">
                        {lead.service_interest}
                      </p>
                    )}
                  </div>

                  <div
                    className="flex items-center gap-1.5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <a
                      href={buildWhatsAppUrl(lead.phone)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg bg-emerald-600 p-1.5 text-white hover:bg-emerald-700"
                      title="WhatsApp"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={() => openEdit(lead)}
                      className="rounded-lg border border-slate-200 dark:border-slate-700 p-1.5"
                      title="Edit Lead"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(lead.id, lead.full_name)}
                      className="rounded-lg border border-red-200 dark:border-red-900 p-1.5 text-red-600"
                      title="Delete Lead"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-5">
            {selectedLead ? (
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-6 space-y-5 sticky top-24">
                <div>
                  <h3 className="text-lg font-bold">{selectedLead.full_name}</h3>
                  <p className="text-xs text-slate-500">
                    Source: {selectedLead.source} •{" "}
                    {selectedLead.estimated_value
                      ? `${selectedLead.currency} ${selectedLead.estimated_value}`
                      : "Value not set"}
                  </p>
                  {selectedLead.notes && (
                    <p className="mt-2 rounded-xl bg-slate-50 dark:bg-[#0B1020] p-3 text-xs">
                      {selectedLead.notes}
                    </p>
                  )}
                </div>

                <form onSubmit={handleAddActivity} className="space-y-3 border-t border-slate-100 dark:border-slate-800 pt-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Log CRM Activity
                  </p>
                  <select
                    value={activityType}
                    onChange={(e) => setActivityType(e.target.value as LeadActivityType)}
                    className={inputClass}
                  >
                    <option value="note">Note</option>
                    <option value="call">Phone Call</option>
                    <option value="whatsapp">WhatsApp</option>
                    <option value="email">Email</option>
                    <option value="meeting">Meeting</option>
                  </select>
                  <textarea
                    rows={2}
                    required
                    value={activitySummary}
                    onChange={(e) => setActivitySummary(e.target.value)}
                    placeholder="Summary of call, quote sent, or next steps..."
                    className={inputClass}
                  />
                  <button
                    type="submit"
                    disabled={saving}
                    className="w-full rounded-xl brand-gradient px-4 py-2 text-xs font-semibold text-white"
                  >
                    Add Activity
                  </button>
                </form>

                <div className="space-y-2 border-t border-slate-100 dark:border-slate-800 pt-4 max-h-72 overflow-y-auto">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Activity Timeline
                  </p>
                  {selectedActivities.length === 0 ? (
                    <p className="text-xs text-slate-500">No activities logged yet.</p>
                  ) : (
                    selectedActivities.map((act) => (
                      <div
                        key={act.id}
                        className="rounded-xl bg-slate-50 dark:bg-[#0B1020] p-3 text-xs space-y-1"
                      >
                        <div className="flex justify-between text-[10px] font-semibold uppercase text-[#2563EB] dark:text-[#22D3EE]">
                          <span>{act.activity_type.replace("_", " ")}</span>
                          <span className="text-slate-400">
                            {new Date(act.created_at).toLocaleDateString("en-IN")}
                          </span>
                        </div>
                        <p>{act.summary}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <form
            onSubmit={handleSaveLead}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">
                {editing.id ? "Edit Lead" : "New CRM Lead"}
              </h2>
              <button type="button" onClick={() => setEditing(null)}>
                <X className="h-5 w-5" />
              </button>
            </div>

            {error && (
              <div className="rounded-xl border border-red-300 bg-red-50 px-4 py-2.5 text-xs text-red-600">
                {error}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">Full Name *</label>
                <input
                  required
                  value={editing.full_name}
                  onChange={(e) => setEditing({ ...editing, full_name: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Phone *</label>
                <input
                  required
                  value={editing.phone}
                  onChange={(e) => setEditing({ ...editing, phone: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Email</label>
                <input
                  type="email"
                  value={editing.email}
                  onChange={(e) => setEditing({ ...editing, email: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Company</label>
                <input
                  value={editing.company_name}
                  onChange={(e) => setEditing({ ...editing, company_name: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Service Interest</label>
                <select
                  value={editing.service_id}
                  onChange={(e) => setEditing({ ...editing, service_id: e.target.value })}
                  className={inputClass}
                >
                  <option value="">Select service...</option>
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title_en}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Stage</label>
                <select
                  value={editing.stage}
                  onChange={(e) =>
                    setEditing({ ...editing, stage: e.target.value as LeadStage })
                  }
                  className={inputClass}
                >
                  {STAGES.map((st) => (
                    <option key={st} value={st}>
                      {st.replace("_", " ")}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Priority</label>
                <select
                  value={editing.priority}
                  onChange={(e) =>
                    setEditing({ ...editing, priority: e.target.value as LeadPriority })
                  }
                  className={inputClass}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Source</label>
                <select
                  value={editing.source}
                  onChange={(e) =>
                    setEditing({ ...editing, source: e.target.value as LeadSource })
                  }
                  className={inputClass}
                >
                  <option value="website">Website</option>
                  <option value="whatsapp">WhatsApp</option>
                  <option value="phone">Phone</option>
                  <option value="referral">Referral</option>
                  <option value="social">Social</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Estimated Value (INR)</label>
                <input
                  type="number"
                  value={editing.estimated_value}
                  onChange={(e) =>
                    setEditing({ ...editing, estimated_value: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Next Follow-Up</label>
                <input
                  type="datetime-local"
                  value={editing.next_follow_up_at}
                  onChange={(e) =>
                    setEditing({ ...editing, next_follow_up_at: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">Notes</label>
              <textarea
                rows={3}
                value={editing.notes}
                onChange={(e) => setEditing({ ...editing, notes: e.target.value })}
                className={inputClass}
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl brand-gradient px-5 py-2 text-sm font-semibold text-white"
              >
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>Save Lead</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
