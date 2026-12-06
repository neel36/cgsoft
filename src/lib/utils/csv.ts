import type { Enquiry } from "@/types/database";

/**
 * Escapes a single CSV cell per RFC-4180 while neutralizing spreadsheet formula injection.
 */
export function escapeCsvCell(value: unknown): string {
  const raw = value === null || value === undefined ? "" : String(value);
  const formulaSafe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  const escaped = formulaSafe.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function serializeEnquiriesCsv(enquiries: Enquiry[]): string {
  const headers = [
    "Enquiry ID",
    "Full Name",
    "Mobile Number",
    "Email",
    "Business Name",
    "Interested Service",
    "Project Budget",
    "Lead Status",
    "Follow-up Date",
    "Follow-up Status",
    "Preferred Contact",
    "Source Page",
    "Message",
    "Created Date",
  ];

  const rows = enquiries.map((item) =>
    [
      item.id,
      item.full_name,
      item.phone,
      item.email ?? "",
      item.company_name ?? "",
      item.service_interest ?? "",
      item.project_budget ?? "",
      item.status,
      item.follow_up_at ?? "",
      item.follow_up_status ?? "none",
      item.preferred_contact_method,
      item.source_page,
      item.message,
      item.created_at,
    ]
      .map(escapeCsvCell)
      .join(",")
  );

  return [headers.map(escapeCsvCell).join(","), ...rows].join("\r\n");
}
