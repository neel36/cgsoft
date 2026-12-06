import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth/admin";
import { hasRolePermission } from "@/lib/auth/rbac";
import { recordAdminActivity } from "@/lib/auth/activity";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { serializeEnquiriesCsv } from "@/lib/utils/csv";
import type { Enquiry } from "@/types/database";

export async function GET(request: Request) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!hasRolePermission(admin.role, "enquiries:manage")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const url = new URL(request.url);
  const statusFilter = url.searchParams.get("status") || "all";
  const serviceFilter = url.searchParams.get("service") || "all";
  const search = (url.searchParams.get("search") || "").trim().toLowerCase();
  const fromDate = url.searchParams.get("from") || "";
  const toDate = url.searchParams.get("to") || "";
  const sort = url.searchParams.get("sort") === "oldest" ? "oldest" : "newest";

  const supabase = await createSupabaseServerClient();
  let query = supabase
    .from("enquiries")
    .select("*")
    .is("deleted_at", null)
    .order("created_at", { ascending: sort === "oldest" });

  if (statusFilter !== "all" && statusFilter !== "pending_group") {
    query = query.eq("status", statusFilter);
  }
  if (fromDate) {
    query = query.gte("created_at", `${fromDate}T00:00:00.000Z`);
  }
  if (toDate) {
    query = query.lte("created_at", `${toDate}T23:59:59.999Z`);
  }

  const { data, error } = await query;
  if (error) {
    console.error("Enquiry CSV export query failed:", error.message);
    return NextResponse.json({ error: "Unable to export enquiries." }, { status: 500 });
  }

  const pendingStatuses = new Set([
    "new",
    "contacted",
    "interested",
    "quotation_sent",
    "negotiation",
  ]);

  const filtered = ((data ?? []) as Enquiry[]).filter((item) => {
    if (statusFilter === "pending_group" && !pendingStatuses.has(item.status)) {
      return false;
    }
    if (
      serviceFilter !== "all" &&
      (item.service_interest || "") !== serviceFilter &&
      (item.service_id || "") !== serviceFilter
    ) {
      return false;
    }
    if (search) {
      const hay = [
        item.full_name,
        item.phone,
        item.email || "",
        item.company_name || "",
        item.service_interest || "",
      ]
        .join(" ")
        .toLowerCase();
      if (!hay.includes(search)) return false;
    }
    return true;
  });

  await recordAdminActivity({
    actorId: admin.id,
    actorEmail: admin.email,
    action: "enquiry_csv_exported",
    entityType: "enquiries",
    summary: `Exported ${filtered.length} enquiries to CSV`,
    metadata: { statusFilter, serviceFilter, count: filtered.length },
  });

  const csvBody = serializeEnquiriesCsv(filtered);
  return new NextResponse(csvBody, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="cgsoft-enquiries-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
