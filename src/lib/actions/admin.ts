"use server";

import { revalidatePath } from "next/cache";
import { assertAdminPermission, assertAdminSession } from "@/lib/auth/admin";
import { recordAdminActivity } from "@/lib/auth/activity";
import { canAssignAdminRole, isProtectedSystemPage } from "@/lib/auth/rbac";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { sanitizeRichContent } from "@/lib/security/sanitize";
import { encryptSecret } from "@/lib/security/crypto";
import {
  resolveSmtpRuntimeConfig,
  sendSmtpNotification,
} from "@/lib/notifications/enquiry";
import {
  adminUserUpdateSchema,
  blogPostSchema,
  cmsPageSchema,
  enquiryFollowUpSchema,
  enquiryNoteSchema,
  enquiryUpdateSchema,
  faqSchema,
  homepageSectionsPayloadSchema,
  leadActivitySchema,
  leadSchema,
  navigationMenuSchema,
  portfolioSchema,
  seoConfigSchema,
  serviceCategorySchema,
  serviceSchema,
  siteSettingsSchema,
  smtpIntegrationSchema,
  testimonialSchema,
  testEmailSchema,
} from "@/lib/validations/schemas";

export interface ActionResult<T = unknown> {
  ok: boolean;
  error?: string;
  data?: T;
}

function revalidatePublicSite() {
  revalidatePath("/", "layout");
  revalidatePath("/");
  revalidatePath("/services");
  revalidatePath("/about");
  revalidatePath("/portfolio");
  revalidatePath("/blog");
  revalidatePath("/faq");
  revalidatePath("/contact");
  revalidatePath("/privacy-policy");
  revalidatePath("/terms-and-conditions");
  revalidatePath("/disclaimer");
  revalidatePath("/refund-policy");
  revalidatePath("/sitemap.xml");
}

// ---------------------------------------------------------------------------
// Website Settings
// ---------------------------------------------------------------------------

export async function updateSiteSettingsAction(input: unknown): Promise<ActionResult> {
  try {
    const admin = await assertAdminPermission("homepage:manage");
    const parsed = siteSettingsSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message || "Invalid settings data" };
    }

    const supabase = await createSupabaseServerClient();
    const { error } = await supabase
      .from("site_settings")
      .upsert(
        {
          id: "default",
          ...parsed.data,
          logo_url: parsed.data.logo_url || null,
          favicon_url: parsed.data.favicon_url || null,
          google_site_verification: parsed.data.google_site_verification || null,
          google_business_profile_url: parsed.data.google_business_profile_url || null,
          ga4_measurement_id: parsed.data.ga4_measurement_id || null,
          other_analytics_id: parsed.data.other_analytics_id || null,
          holiday_notice_en: parsed.data.holiday_notice_en || null,
          holiday_notice_hi: parsed.data.holiday_notice_hi || null,
          cookie_notice_message_en: parsed.data.cookie_notice_message_en || null,
          cookie_notice_message_hi: parsed.data.cookie_notice_message_hi || null,
          updated_by: admin.id,
        },
        { onConflict: "id" }
      );

    if (error) {
      return { ok: false, error: error.message };
    }

    await recordAdminActivity({
      actorId: admin.id,
      actorEmail: admin.email,
      action: "settings_updated",
      entityType: "site_settings",
      entityId: "default",
      summary: "Updated website/homepage settings",
    });

    revalidatePublicSite();
    revalidatePath("/admin/settings");
    revalidatePath("/admin/homepage");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Failed to save settings" };
  }
}

export async function saveSmtpIntegrationAction(input: unknown): Promise<ActionResult> {
  try {
    const admin = await assertAdminPermission("settings:manage");
    const parsed = smtpIntegrationSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message || "Invalid SMTP settings" };
    }

    const supabase = await createSupabaseServerClient();
    const updatePayload: Record<string, unknown> = {
      id: "smtp",
      smtp_host: parsed.data.smtp_host,
      smtp_port: parsed.data.smtp_port,
      smtp_username: parsed.data.smtp_username || null,
      smtp_sender_email: parsed.data.smtp_sender_email,
      smtp_sender_name: parsed.data.smtp_sender_name,
      enquiry_notify_email: parsed.data.enquiry_notify_email || null,
      updated_by: admin.id,
    };

    if (parsed.data.smtp_password && parsed.data.smtp_password.length > 0) {
      updatePayload.smtp_password_encrypted = encryptSecret(
        parsed.data.smtp_password
      );
    }

    const { error } = await supabase
      .from("integration_settings")
      .upsert(updatePayload, { onConflict: "id" });

    if (error) return { ok: false, error: error.message };

    await recordAdminActivity({
      actorId: admin.id,
      actorEmail: admin.email,
      action: "smtp_settings_updated",
      entityType: "integration_settings",
      entityId: "smtp",
      summary: `Updated SMTP integration settings (${parsed.data.smtp_host}:${parsed.data.smtp_port})`,
    });

    revalidatePath("/admin/settings");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Failed to save SMTP settings" };
  }
}

export async function sendTestEmailAction(input: unknown): Promise<ActionResult> {
  try {
    const admin = await assertAdminPermission("settings:manage");
    const parsed = testEmailSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message || "Valid recipient email required" };
    }

    const runtimeCfg = await resolveSmtpRuntimeConfig();
    if (!runtimeCfg) {
      return {
        ok: false,
        error: "SMTP is not configured yet. Save SMTP host/sender or set SMTP_HOST/SMTP_PASS env vars.",
      };
    }

    const res = await sendSmtpNotification(
      {
        id: `test-${Date.now()}`,
        full_name: admin.full_name,
        phone: "+91 9993030065",
        email: admin.email,
        company_name: "CGSOFT SOLUTIONS",
        service_interest: "SMTP Configuration Test",
        project_budget: null,
        source_page: "/admin/settings",
        message: "This is a verification test email triggered from the CGSOFT SOLUTIONS Admin Settings panel.",
      },
      {
        ...runtimeCfg,
        to: parsed.data.recipient,
      }
    );

    if (!res.sent) {
      return { ok: false, error: res.reason || "SMTP delivery failed" };
    }

    await recordAdminActivity({
      actorId: admin.id,
      actorEmail: admin.email,
      action: "smtp_test_email_sent",
      entityType: "integration_settings",
      entityId: "smtp",
      summary: `Sent test SMTP email to ${parsed.data.recipient}`,
    });

    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Failed to send test email" };
  }
}

// ---------------------------------------------------------------------------
// Services CRUD
// ---------------------------------------------------------------------------

export async function upsertServiceAction(input: unknown): Promise<ActionResult> {
  try {
    const admin = await assertAdminPermission("content:write");
    const parsed = serviceSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message || "Invalid service data" };
    }

    const { id, ...fields } = parsed.data;
    const supabase = await createSupabaseServerClient();
    const payload = {
      ...fields,
      category_id: fields.category_id || null,
      status: fields.is_published ? "published" : "draft",
      price_unit_en: fields.price_unit_en || null,
      price_unit_hi: fields.price_unit_hi || null,
      price_label_en: fields.price_label_en || null,
      price_label_hi: fields.price_label_hi || null,
      cover_image_url: fields.cover_image_url || null,
      seo_title_en: fields.seo_title_en || null,
      seo_title_hi: fields.seo_title_hi || null,
      seo_description_en: fields.seo_description_en || null,
      seo_description_hi: fields.seo_description_hi || null,
      seo_keywords: fields.seo_keywords || null,
    };

    const { error } = id
      ? await supabase.from("services").update(payload).eq("id", id)
      : await supabase.from("services").insert(payload);

    if (error) {
      return { ok: false, error: error.message };
    }

    await recordAdminActivity({
      actorId: admin.id,
      actorEmail: admin.email,
      action: id ? "service_updated" : "service_created",
      entityType: "services",
      entityId: id ?? fields.slug,
      summary: `${id ? "Updated" : "Created"} service: ${fields.title_en}`,
    });

    revalidatePublicSite();
    revalidatePath(`/services/${fields.slug}`);
    revalidatePath("/admin/services");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Failed to save service" };
  }
}

export async function toggleServiceFieldAction(
  id: string,
  field: "is_published" | "is_featured" | "is_primary_focus",
  value: boolean
): Promise<ActionResult> {
  try {
    await assertAdminSession();
    const supabase = await createSupabaseServerClient();
    const updatePayload =
      field === "is_published"
        ? { is_published: value, status: value ? "published" : "draft" }
        : { [field]: value };

    const { error } = await supabase
      .from("services")
      .update(updatePayload)
      .eq("id", id);

    if (error) return { ok: false, error: error.message };
    revalidatePublicSite();
    revalidatePath("/admin/services");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Update failed" };
  }
}

export async function reorderServiceAction(
  id: string,
  direction: "up" | "down"
): Promise<ActionResult> {
  try {
    await assertAdminSession();
    const supabase = await createSupabaseServerClient();
    const { data: list, error } = await supabase
      .from("services")
      .select("id, display_order")
      .is("deleted_at", null)
      .order("display_order", { ascending: true });

    if (error || !list) return { ok: false, error: error?.message || "Failed to load services" };
    const idx = list.findIndex((item) => item.id === id);
    const swapIdx = direction === "up" ? idx - 1 : idx + 1;
    if (idx === -1 || swapIdx < 0 || swapIdx >= list.length) {
      return { ok: true };
    }

    const current = list[idx];
    const target = list[swapIdx];
    const currentOrder = current.display_order === target.display_order ? idx + 1 : current.display_order;
    const targetOrder = current.display_order === target.display_order ? swapIdx + 1 : target.display_order;

    await Promise.all([
      supabase.from("services").update({ display_order: targetOrder }).eq("id", current.id),
      supabase.from("services").update({ display_order: currentOrder }).eq("id", target.id),
    ]);

    revalidatePublicSite();
    revalidatePath("/admin/services");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Reorder failed" };
  }
}

export async function deleteServiceAction(id: string): Promise<ActionResult> {
  try {
    const admin = await assertAdminPermission("content:delete");
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.from("services").delete().eq("id", id);
    if (error) return { ok: false, error: error.message };
    await recordAdminActivity({
      actorId: admin.id,
      actorEmail: admin.email,
      action: "service_deleted",
      entityType: "services",
      entityId: id,
      summary: `Deleted service (${id})`,
    });
    revalidatePublicSite();
    revalidatePath("/admin/services");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Failed to delete service" };
  }
}

// ---------------------------------------------------------------------------
// Service Categories CRUD
// ---------------------------------------------------------------------------

export async function upsertServiceCategoryAction(input: unknown): Promise<ActionResult> {
  try {
    const admin = await assertAdminPermission("content:write");
    const parsed = serviceCategorySchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message || "Invalid category data" };
    }

    const { id, ...fields } = parsed.data;
    const supabase = await createSupabaseServerClient();
    const payload = {
      ...fields,
      description_en: fields.description_en || null,
      description_hi: fields.description_hi || null,
    };

    const { error } = id
      ? await supabase.from("service_categories").update(payload).eq("id", id)
      : await supabase.from("service_categories").insert(payload);

    if (error) return { ok: false, error: error.message };
    await recordAdminActivity({
      actorId: admin.id,
      actorEmail: admin.email,
      action: id ? "category_updated" : "category_created",
      entityType: "service_categories",
      entityId: id ?? fields.slug,
      summary: `${id ? "Updated" : "Created"} service category: ${fields.name_en}`,
    });
    revalidatePublicSite();
    revalidatePath("/admin/categories");
    revalidatePath("/admin/services");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Failed to save category" };
  }
}

export async function toggleServiceCategoryStatusAction(
  id: string,
  field: "status" | "is_featured" | "is_primary_focus",
  value: string | boolean
): Promise<ActionResult> {
  try {
    await assertAdminSession();
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase
      .from("service_categories")
      .update({ [field]: value })
      .eq("id", id);

    if (error) return { ok: false, error: error.message };
    revalidatePublicSite();
    revalidatePath("/admin/categories");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Update failed" };
  }
}

export async function reorderServiceCategoryAction(
  id: string,
  direction: "up" | "down"
): Promise<ActionResult> {
  try {
    await assertAdminSession();
    const supabase = await createSupabaseServerClient();
    const { data: list, error } = await supabase
      .from("service_categories")
      .select("id, display_order")
      .is("deleted_at", null)
      .order("display_order", { ascending: true });

    if (error || !list) return { ok: false, error: error?.message || "Failed to load categories" };
    const idx = list.findIndex((item) => item.id === id);
    const swapIdx = direction === "up" ? idx - 1 : idx + 1;
    if (idx === -1 || swapIdx < 0 || swapIdx >= list.length) {
      return { ok: true };
    }

    const current = list[idx];
    const target = list[swapIdx];
    await Promise.all([
      supabase.from("service_categories").update({ display_order: target.display_order }).eq("id", current.id),
      supabase.from("service_categories").update({ display_order: current.display_order }).eq("id", target.id),
    ]);

    revalidatePublicSite();
    revalidatePath("/admin/categories");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Reorder failed" };
  }
}

export async function deleteServiceCategoryAction(id: string): Promise<ActionResult> {
  try {
    const admin = await assertAdminPermission("content:delete");
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.from("service_categories").delete().eq("id", id);
    if (error) return { ok: false, error: error.message };
    await recordAdminActivity({
      actorId: admin.id,
      actorEmail: admin.email,
      action: "category_deleted",
      entityType: "service_categories",
      entityId: id,
      summary: `Deleted service category (${id})`,
    });
    revalidatePublicSite();
    revalidatePath("/admin/categories");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Failed to delete category" };
  }
}

// ---------------------------------------------------------------------------
// Portfolio CRUD
// ---------------------------------------------------------------------------

export async function upsertPortfolioAction(input: unknown): Promise<ActionResult> {
  try {
    const admin = await assertAdminPermission("content:write");
    const parsed = portfolioSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message || "Invalid portfolio data" };
    }

    const { id, ...fields } = parsed.data;
    const supabase = await createSupabaseServerClient();
    const payload = {
      ...fields,
      service_id: fields.service_id || null,
      client_name: fields.client_name || null,
      project_url: fields.project_url || null,
      cover_image_url: fields.cover_image_url || null,
      completion_date: fields.completion_date || null,
      seo_title_en: fields.seo_title_en || null,
      seo_title_hi: fields.seo_title_hi || null,
      seo_description_en: fields.seo_description_en || null,
      seo_description_hi: fields.seo_description_hi || null,
      status: fields.is_published ? "published" : "draft",
    };

    const { error } = id
      ? await supabase.from("portfolios").update(payload).eq("id", id)
      : await supabase.from("portfolios").insert(payload);

    if (error) return { ok: false, error: error.message };

    await recordAdminActivity({
      actorId: admin.id,
      actorEmail: admin.email,
      action: id ? "portfolio_updated" : "portfolio_created",
      entityType: "portfolios",
      entityId: id ?? fields.slug,
      summary: `${id ? "Updated" : "Created"} project: ${fields.title_en}`,
    });

    revalidatePublicSite();
    revalidatePath(`/portfolio/${fields.slug}`);
    revalidatePath("/admin/portfolio");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Failed to save project" };
  }
}

export async function togglePortfolioFieldAction(
  id: string,
  field: "is_published" | "is_featured",
  value: boolean
): Promise<ActionResult> {
  try {
    await assertAdminSession();
    const supabase = await createSupabaseServerClient();
    const updatePayload =
      field === "is_published"
        ? { is_published: value, status: value ? "published" : "draft" }
        : { is_featured: value };

    const { error } = await supabase
      .from("portfolios")
      .update(updatePayload)
      .eq("id", id);

    if (error) return { ok: false, error: error.message };
    revalidatePublicSite();
    revalidatePath("/admin/portfolio");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Update failed" };
  }
}

export async function reorderPortfolioAction(
  id: string,
  direction: "up" | "down"
): Promise<ActionResult> {
  try {
    await assertAdminSession();
    const supabase = await createSupabaseServerClient();
    const { data: list, error } = await supabase
      .from("portfolios")
      .select("id, display_order")
      .is("deleted_at", null)
      .order("display_order", { ascending: true });

    if (error || !list) return { ok: false, error: error?.message || "Failed to load portfolio" };
    const idx = list.findIndex((item) => item.id === id);
    const swapIdx = direction === "up" ? idx - 1 : idx + 1;
    if (idx === -1 || swapIdx < 0 || swapIdx >= list.length) return { ok: true };

    const current = list[idx];
    const target = list[swapIdx];
    const currentOrder = current.display_order === target.display_order ? idx + 1 : current.display_order;
    const targetOrder = current.display_order === target.display_order ? swapIdx + 1 : target.display_order;

    await Promise.all([
      supabase.from("portfolios").update({ display_order: targetOrder }).eq("id", current.id),
      supabase.from("portfolios").update({ display_order: currentOrder }).eq("id", target.id),
    ]);

    revalidatePublicSite();
    revalidatePath("/admin/portfolio");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Reorder failed" };
  }
}

export async function deletePortfolioAction(id: string): Promise<ActionResult> {
  try {
    const admin = await assertAdminPermission("content:delete");
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.from("portfolios").delete().eq("id", id);
    if (error) return { ok: false, error: error.message };
    await recordAdminActivity({
      actorId: admin.id,
      actorEmail: admin.email,
      action: "portfolio_deleted",
      entityType: "portfolios",
      entityId: id,
      summary: `Deleted portfolio project (${id})`,
    });
    revalidatePublicSite();
    revalidatePath("/admin/portfolio");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Failed to delete project" };
  }
}

// ---------------------------------------------------------------------------
// Blog Posts CRUD
// ---------------------------------------------------------------------------

export async function upsertBlogPostAction(input: unknown): Promise<ActionResult> {
  try {
    const admin = await assertAdminPermission("content:write");
    const parsed = blogPostSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message || "Invalid blog post data" };
    }

    const { id, ...fields } = parsed.data;
    const supabase = await createSupabaseServerClient();
    const publishedAt = fields.is_published
      ? fields.published_at || new Date().toISOString()
      : fields.published_at || null;

    const payload = {
      ...fields,
      content_en: sanitizeRichContent(fields.content_en),
      content_hi: sanitizeRichContent(fields.content_hi),
      status: fields.is_published ? "published" : "draft",
      cover_image_url: fields.cover_image_url || null,
      published_at: publishedAt,
      seo_title_en: fields.seo_title_en || null,
      seo_title_hi: fields.seo_title_hi || null,
      seo_description_en: fields.seo_description_en || null,
      seo_description_hi: fields.seo_description_hi || null,
      seo_keywords: fields.seo_keywords || null,
    };

    const { error } = id
      ? await supabase.from("blog_posts").update(payload).eq("id", id)
      : await supabase.from("blog_posts").insert(payload);

    if (error) return { ok: false, error: error.message };

    await recordAdminActivity({
      actorId: admin.id,
      actorEmail: admin.email,
      action: id ? "blog_updated" : "blog_created",
      entityType: "blog_posts",
      entityId: id ?? fields.slug,
      summary: `${id ? "Updated" : "Created"} blog post: ${fields.title_en}`,
    });

    revalidatePublicSite();
    revalidatePath(`/blog/${fields.slug}`);
    revalidatePath("/admin/blog");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Failed to save article" };
  }
}

export async function deleteBlogPostAction(id: string): Promise<ActionResult> {
  try {
    const admin = await assertAdminPermission("content:delete");
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.from("blog_posts").delete().eq("id", id);
    if (error) return { ok: false, error: error.message };
    await recordAdminActivity({
      actorId: admin.id,
      actorEmail: admin.email,
      action: "blog_deleted",
      entityType: "blog_posts",
      entityId: id,
      summary: `Deleted blog post (${id})`,
    });
    revalidatePublicSite();
    revalidatePath("/admin/blog");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Failed to delete article" };
  }
}

// ---------------------------------------------------------------------------
// Testimonials CRUD
// ---------------------------------------------------------------------------

export async function upsertTestimonialAction(input: unknown): Promise<ActionResult> {
  try {
    const admin = await assertAdminPermission("content:write");
    const parsed = testimonialSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message || "Invalid testimonial data" };
    }

    const { id, ...fields } = parsed.data;
    const supabase = await createSupabaseServerClient();
    const payload = {
      ...fields,
      status: fields.is_published ? "published" : "draft",
      client_role_en: fields.client_role_en || null,
      client_role_hi: fields.client_role_hi || null,
      company_name: fields.company_name || null,
      quote_hi: fields.quote_hi || null,
      avatar_url: fields.avatar_url || null,
      service_id: fields.service_id || null,
    };

    const { error } = id
      ? await supabase.from("testimonials").update(payload).eq("id", id)
      : await supabase.from("testimonials").insert(payload);

    if (error) return { ok: false, error: error.message };

    await recordAdminActivity({
      actorId: admin.id,
      actorEmail: admin.email,
      action: id ? "testimonial_updated" : "testimonial_created",
      entityType: "testimonials",
      entityId: id ?? fields.client_name,
      summary: `${id ? "Updated" : "Created"} testimonial from ${fields.client_name}`,
    });

    revalidatePublicSite();
    revalidatePath("/admin/testimonials");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Failed to save testimonial" };
  }
}

export async function deleteTestimonialAction(id: string): Promise<ActionResult> {
  try {
    const admin = await assertAdminPermission("content:delete");
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.from("testimonials").delete().eq("id", id);
    if (error) return { ok: false, error: error.message };
    await recordAdminActivity({
      actorId: admin.id,
      actorEmail: admin.email,
      action: "testimonial_deleted",
      entityType: "testimonials",
      entityId: id,
      summary: `Deleted testimonial (${id})`,
    });
    revalidatePublicSite();
    revalidatePath("/admin/testimonials");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Failed to delete testimonial" };
  }
}

// ---------------------------------------------------------------------------
// FAQs CRUD
// ---------------------------------------------------------------------------

export async function upsertFaqAction(input: unknown): Promise<ActionResult> {
  try {
    const admin = await assertAdminPermission("content:write");
    const parsed = faqSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message || "Invalid FAQ data" };
    }

    const { id, ...fields } = parsed.data;
    const supabase = await createSupabaseServerClient();
    const payload = {
      ...fields,
      service_id: fields.service_id || null,
    };

    const { error } = id
      ? await supabase.from("faqs").update(payload).eq("id", id)
      : await supabase.from("faqs").insert(payload);

    if (error) return { ok: false, error: error.message };

    await recordAdminActivity({
      actorId: admin.id,
      actorEmail: admin.email,
      action: id ? "faq_updated" : "faq_created",
      entityType: "faqs",
      entityId: id ?? fields.question_en.slice(0, 60),
      summary: `${id ? "Updated" : "Created"} FAQ: ${fields.question_en.slice(0, 80)}`,
    });

    revalidatePublicSite();
    revalidatePath("/admin/faqs");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Failed to save FAQ" };
  }
}

export async function deleteFaqAction(id: string): Promise<ActionResult> {
  try {
    const admin = await assertAdminPermission("content:delete");
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.from("faqs").delete().eq("id", id);
    if (error) return { ok: false, error: error.message };
    await recordAdminActivity({
      actorId: admin.id,
      actorEmail: admin.email,
      action: "faq_deleted",
      entityType: "faqs",
      entityId: id,
      summary: `Deleted FAQ (${id})`,
    });
    revalidatePublicSite();
    revalidatePath("/admin/faqs");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Failed to delete FAQ" };
  }
}

// ---------------------------------------------------------------------------
// Enquiries & Conversion to CRM Leads
// ---------------------------------------------------------------------------

export async function updateEnquiryAction(input: unknown): Promise<ActionResult> {
  try {
    const admin = await assertAdminPermission("enquiries:manage");
    const parsed = enquiryUpdateSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message || "Invalid enquiry update" };
    }

    const supabase = await createSupabaseServerClient();
    const { data: existing } = await supabase
      .from("enquiries")
      .select("status")
      .eq("id", parsed.data.id)
      .maybeSingle();

    const updateFields: Record<string, unknown> = {
      status: parsed.data.status,
    };
    if (parsed.data.admin_notes !== undefined) {
      updateFields.admin_notes = parsed.data.admin_notes ?? null;
    }
    if (parsed.data.follow_up_at !== undefined) {
      updateFields.follow_up_at = parsed.data.follow_up_at || null;
    }
    if (parsed.data.follow_up_status !== undefined) {
      updateFields.follow_up_status = parsed.data.follow_up_status;
    }

    const { error } = await supabase
      .from("enquiries")
      .update(updateFields)
      .eq("id", parsed.data.id);

    if (error) return { ok: false, error: error.message };

    if (existing && existing.status !== parsed.data.status) {
      await supabase.from("enquiry_notes").insert({
        enquiry_id: parsed.data.id,
        author_id: admin.id,
        note: `Lead status updated from ${existing.status.replace(/_/g, " ")} to ${parsed.data.status.replace(/_/g, " ")}`,
        note_type: "status_change",
      });
    }

    await recordAdminActivity({
      actorId: admin.id,
      actorEmail: admin.email,
      action: "enquiry_status_changed",
      entityType: "enquiries",
      entityId: parsed.data.id,
      summary: `Enquiry status set to ${parsed.data.status}`,
    });
    revalidatePath("/admin/enquiries");
    revalidatePath("/admin");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Failed to update enquiry" };
  }
}

export async function upsertEnquiryNoteAction(input: unknown): Promise<ActionResult> {
  try {
    const admin = await assertAdminPermission("enquiries:manage");
    const parsed = enquiryNoteSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message || "Invalid note data" };
    }

    const { id, ...fields } = parsed.data;
    const supabase = await createSupabaseServerClient();
    const { error } = id
      ? await supabase
          .from("enquiry_notes")
          .update({ note: fields.note, note_type: fields.note_type })
          .eq("id", id)
      : await supabase.from("enquiry_notes").insert({
          ...fields,
          author_id: admin.id,
        });

    if (error) return { ok: false, error: error.message };

    await recordAdminActivity({
      actorId: admin.id,
      actorEmail: admin.email,
      action: id ? "enquiry_note_updated" : "enquiry_note_added",
      entityType: "enquiries",
      entityId: fields.enquiry_id,
      summary: `${id ? "Updated" : "Added"} private internal note on enquiry (${fields.enquiry_id})`,
    });

    revalidatePath("/admin/enquiries");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Failed to save note" };
  }
}

export async function updateEnquiryFollowUpAction(input: unknown): Promise<ActionResult> {
  try {
    const admin = await assertAdminPermission("enquiries:manage");
    const parsed = enquiryFollowUpSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message || "Invalid follow-up data" };
    }

    const supabase = await createSupabaseServerClient();
    const { error } = await supabase
      .from("enquiries")
      .update({
        follow_up_at: parsed.data.follow_up_at || null,
        follow_up_status: parsed.data.follow_up_status,
      })
      .eq("id", parsed.data.enquiry_id);

    if (error) return { ok: false, error: error.message };

    await recordAdminActivity({
      actorId: admin.id,
      actorEmail: admin.email,
      action: "enquiry_followup_updated",
      entityType: "enquiries",
      entityId: parsed.data.enquiry_id,
      summary: `Updated follow-up (${parsed.data.follow_up_status}) for enquiry (${parsed.data.enquiry_id})`,
    });

    revalidatePath("/admin/enquiries");
    revalidatePath("/admin");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Failed to update follow-up" };
  }
}

export async function deleteEnquiryAction(id: string): Promise<ActionResult> {
  try {
    const admin = await assertAdminPermission("content:delete");
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.from("enquiries").delete().eq("id", id);
    if (error) return { ok: false, error: error.message };
    await recordAdminActivity({
      actorId: admin.id,
      actorEmail: admin.email,
      action: "enquiry_deleted",
      entityType: "enquiries",
      entityId: id,
      summary: `Deleted enquiry (${id})`,
    });
    revalidatePath("/admin/enquiries");
    revalidatePath("/admin");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Failed to delete enquiry" };
  }
}

export async function convertEnquiryToLeadAction(enquiryId: string): Promise<ActionResult<{ leadId: string }>> {
  try {
    const admin = await assertAdminSession();
    const supabase = await createSupabaseServerClient();

    const { data: enquiry, error: fetchError } = await supabase
      .from("enquiries")
      .select("*")
      .eq("id", enquiryId)
      .single();

    if (fetchError || !enquiry) {
      return { ok: false, error: "Enquiry not found" };
    }

    if (enquiry.lead_id) {
      return { ok: true, data: { leadId: enquiry.lead_id } };
    }

    const { data: lead, error: leadError } = await supabase
      .from("leads")
      .insert({
        enquiry_id: enquiry.id,
        full_name: enquiry.full_name,
        email: enquiry.email,
        phone: enquiry.phone,
        company_name: enquiry.company_name,
        service_id: enquiry.service_id,
        service_interest: enquiry.service_interest,
        stage: "new",
        priority: "medium",
        source: enquiry.preferred_contact_method === "whatsapp" ? "whatsapp" : "website",
        notes: enquiry.message,
      })
      .select("id")
      .single();

    if (leadError || !lead) {
      return { ok: false, error: leadError?.message || "Failed to create lead" };
    }

    await supabase
      .from("enquiries")
      .update({ status: "confirmed", lead_id: lead.id })
      .eq("id", enquiry.id);

    await supabase.from("lead_activities").insert({
      lead_id: lead.id,
      activity_type: "note",
      summary: `Converted from website enquiry (${enquiry.source_page})`,
      created_by: admin.id,
    });

    revalidatePath("/admin/enquiries");
    revalidatePath("/admin/leads");
    revalidatePath("/admin");
    return { ok: true, data: { leadId: lead.id } };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Conversion failed" };
  }
}

// ---------------------------------------------------------------------------
// Lead Management CRM
// ---------------------------------------------------------------------------

export async function upsertLeadAction(input: unknown): Promise<ActionResult> {
  try {
    const admin = await assertAdminSession();
    const parsed = leadSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message || "Invalid lead data" };
    }

    const { id, ...fields } = parsed.data;
    const supabase = await createSupabaseServerClient();

    let previousStage: string | null = null;
    if (id) {
      const { data: existing } = await supabase
        .from("leads")
        .select("stage")
        .eq("id", id)
        .maybeSingle();
      previousStage = existing?.stage ?? null;
    }

    const payload = {
      ...fields,
      enquiry_id: fields.enquiry_id || null,
      email: fields.email || null,
      company_name: fields.company_name || null,
      service_id: fields.service_id || null,
      service_interest: fields.service_interest || null,
      estimated_value: fields.estimated_value ?? null,
      next_follow_up_at: fields.next_follow_up_at || null,
      notes: fields.notes || null,
    };

    if (id) {
      const { error } = await supabase.from("leads").update(payload).eq("id", id);
      if (error) return { ok: false, error: error.message };

      if (previousStage && previousStage !== fields.stage) {
        await supabase.from("lead_activities").insert({
          lead_id: id,
          activity_type: "stage_change",
          summary: `Stage changed from ${previousStage} to ${fields.stage}`,
          created_by: admin.id,
        });
        await recordAdminActivity({
          actorId: admin.id,
          actorEmail: admin.email,
          action: "lead_stage_changed",
          entityType: "leads",
          entityId: id,
          summary: `Lead stage changed from ${previousStage} to ${fields.stage} (${fields.full_name})`,
        });
      } else {
        await recordAdminActivity({
          actorId: admin.id,
          actorEmail: admin.email,
          action: "lead_updated",
          entityType: "leads",
          entityId: id,
          summary: `Updated lead: ${fields.full_name}`,
        });
      }
    } else {
      const { data: created, error } = await supabase
        .from("leads")
        .insert(payload)
        .select("id")
        .single();
      if (error || !created) return { ok: false, error: error?.message || "Failed to create lead" };

      await supabase.from("lead_activities").insert({
        lead_id: created.id,
        activity_type: "note",
        summary: "Lead created in CRM",
        created_by: admin.id,
      });
    }

    revalidatePath("/admin/leads");
    revalidatePath("/admin");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Failed to save lead" };
  }
}

export async function deleteLeadAction(id: string): Promise<ActionResult> {
  try {
    await assertAdminSession();
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.from("leads").delete().eq("id", id);
    if (error) return { ok: false, error: error.message };
    revalidatePath("/admin/leads");
    revalidatePath("/admin");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Failed to delete lead" };
  }
}

export async function addLeadActivityAction(input: unknown): Promise<ActionResult> {
  try {
    const admin = await assertAdminSession();
    const parsed = leadActivitySchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message || "Invalid activity" };
    }

    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.from("lead_activities").insert({
      ...parsed.data,
      created_by: admin.id,
    });
    if (error) return { ok: false, error: error.message };
    revalidatePath("/admin/leads");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Failed to log activity" };
  }
}

// ---------------------------------------------------------------------------
// Media Alt Text & SEO Configuration
// ---------------------------------------------------------------------------

export async function updateMediaAltAction(
  id: string,
  altTextEn: string,
  altTextHi: string
): Promise<ActionResult> {
  try {
    const admin = await assertAdminPermission("media:manage");
    const supabase = await createSupabaseServerClient();
    const payload = {
      alt_text_en: altTextEn.trim() || null,
      alt_text_hi: altTextHi.trim() || null,
    };

    const { error: mediaErr } = await supabase
      .from("media")
      .update(payload)
      .eq("id", id);

    await supabase.from("media_assets").update(payload).eq("id", id);

    if (mediaErr) return { ok: false, error: mediaErr.message };

    await recordAdminActivity({
      actorId: admin.id,
      actorEmail: admin.email,
      action: "media_alt_updated",
      entityType: "media",
      entityId: id,
      summary: `Updated alt text for media asset (${id})`,
    });

    revalidatePath("/admin/media");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Failed to update media" };
  }
}

export async function upsertSeoConfigAction(input: unknown): Promise<ActionResult> {
  try {
    const admin = await assertAdminPermission("seo:manage");
    const parsed = seoConfigSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message || "Invalid SEO config" };
    }

    const { id, ...fields } = parsed.data;
    const supabase = await createSupabaseServerClient();
    const payload = {
      ...fields,
      keywords: fields.keywords || null,
      focus_keyword: fields.focus_keyword || null,
      og_title_en: fields.og_title_en || null,
      og_title_hi: fields.og_title_hi || null,
      og_description_en: fields.og_description_en || null,
      og_description_hi: fields.og_description_hi || null,
      og_image_url: fields.og_image_url || null,
      canonical_url: fields.canonical_url || null,
    };

    const { error } = id
      ? await supabase.from("seo_metadata").update(payload).eq("id", id)
      : await supabase.from("seo_metadata").upsert(payload, { onConflict: "page_key" });

    if (error) return { ok: false, error: error.message };
    await supabase.from("seo_configs").upsert(payload, { onConflict: "page_key" });
    await recordAdminActivity({
      actorId: admin.id,
      actorEmail: admin.email,
      action: "seo_updated",
      entityType: "seo_metadata",
      entityId: fields.page_key,
      summary: `Updated SEO metadata for ${fields.route_path}`,
    });
    revalidatePublicSite();
    revalidatePath("/admin/seo");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Failed to save SEO config" };
  }
}

export async function toggleTestimonialPublishedAction(
  id: string,
  isPublished: boolean
): Promise<ActionResult> {
  try {
    await assertAdminSession();
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase
      .from("testimonials")
      .update({ is_published: isPublished, status: isPublished ? "published" : "draft" })
      .eq("id", id);

    if (error) return { ok: false, error: error.message };
    revalidatePublicSite();
    revalidatePath("/admin/testimonials");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Update failed" };
  }
}

export async function reorderTestimonialAction(
  id: string,
  direction: "up" | "down"
): Promise<ActionResult> {
  try {
    await assertAdminSession();
    const supabase = await createSupabaseServerClient();
    const { data: list, error } = await supabase
      .from("testimonials")
      .select("id, display_order")
      .is("deleted_at", null)
      .order("display_order", { ascending: true });

    if (error || !list) return { ok: false, error: error?.message || "Failed to load testimonials" };
    const idx = list.findIndex((item) => item.id === id);
    const swapIdx = direction === "up" ? idx - 1 : idx + 1;
    if (idx === -1 || swapIdx < 0 || swapIdx >= list.length) return { ok: true };

    const current = list[idx];
    const target = list[swapIdx];
    const currentOrder = current.display_order === target.display_order ? idx + 1 : current.display_order;
    const targetOrder = current.display_order === target.display_order ? swapIdx + 1 : target.display_order;

    await Promise.all([
      supabase.from("testimonials").update({ display_order: targetOrder }).eq("id", current.id),
      supabase.from("testimonials").update({ display_order: currentOrder }).eq("id", target.id),
    ]);

    revalidatePublicSite();
    revalidatePath("/admin/testimonials");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Reorder failed" };
  }
}

export async function toggleFaqPublishedAction(
  id: string,
  isPublished: boolean
): Promise<ActionResult> {
  try {
    await assertAdminSession();
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase
      .from("faqs")
      .update({ is_published: isPublished, status: isPublished ? "published" : "draft" })
      .eq("id", id);

    if (error) return { ok: false, error: error.message };
    revalidatePublicSite();
    revalidatePath("/admin/faqs");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Update failed" };
  }
}

export async function reorderFaqAction(
  id: string,
  direction: "up" | "down"
): Promise<ActionResult> {
  try {
    await assertAdminSession();
    const supabase = await createSupabaseServerClient();
    const { data: list, error } = await supabase
      .from("faqs")
      .select("id, display_order")
      .is("deleted_at", null)
      .order("display_order", { ascending: true });

    if (error || !list) return { ok: false, error: error?.message || "Failed to load FAQs" };
    const idx = list.findIndex((item) => item.id === id);
    const swapIdx = direction === "up" ? idx - 1 : idx + 1;
    if (idx === -1 || swapIdx < 0 || swapIdx >= list.length) return { ok: true };

    const current = list[idx];
    const target = list[swapIdx];
    const currentOrder = current.display_order === target.display_order ? idx + 1 : current.display_order;
    const targetOrder = current.display_order === target.display_order ? swapIdx + 1 : target.display_order;

    await Promise.all([
      supabase.from("faqs").update({ display_order: targetOrder }).eq("id", current.id),
      supabase.from("faqs").update({ display_order: currentOrder }).eq("id", target.id),
    ]);

    revalidatePublicSite();
    revalidatePath("/admin/faqs");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Reorder failed" };
  }
}

export async function upsertCmsPageAction(input: unknown): Promise<ActionResult> {
  try {
    const admin = await assertAdminPermission("content:write");
    const parsed = cmsPageSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message || "Invalid page data" };
    }

    const { id, ...fields } = parsed.data;
    const supabase = await createSupabaseServerClient();

    if (id) {
      const { data: existing } = await supabase
        .from("pages")
        .select("id, slug, page_key, is_system")
        .eq("id", id)
        .maybeSingle();

      if (
        existing &&
        (existing.is_system || isProtectedSystemPage(existing.page_key)) &&
        existing.slug !== fields.slug
      ) {
        return {
          ok: false,
          error: `Protected system route '/${existing.slug}' slug cannot be changed.`,
        };
      }
    } else if (isProtectedSystemPage(fields.slug) && fields.slug !== fields.page_key) {
      return {
        ok: false,
        error: `Slug '/${fields.slug}' is reserved for a protected system route.`,
      };
    }

    const payload = {
      ...fields,
      subtitle_en: fields.subtitle_en || null,
      subtitle_hi: fields.subtitle_hi || null,
      content_en: sanitizeRichContent(fields.content_en),
      content_hi: sanitizeRichContent(fields.content_hi),
      featured_image_url: fields.featured_image_url || null,
      seo_title_en: fields.seo_title_en || null,
      seo_title_hi: fields.seo_title_hi || null,
      seo_description_en: fields.seo_description_en || null,
      seo_description_hi: fields.seo_description_hi || null,
      seo_keywords: fields.seo_keywords || null,
      is_system: isProtectedSystemPage(fields.page_key),
    };

    const { error } = id
      ? await supabase.from("pages").update(payload).eq("id", id)
      : await supabase.from("pages").upsert(payload, { onConflict: "page_key" });

    if (error) return { ok: false, error: error.message };

    await recordAdminActivity({
      actorId: admin.id,
      actorEmail: admin.email,
      action: id ? "page_updated" : "page_created",
      entityType: "pages",
      entityId: fields.page_key,
      summary: `${id ? "Updated" : "Created"} CMS page /${fields.slug} (${fields.status})`,
    });

    revalidatePublicSite();
    revalidatePath(`/${fields.slug}`);
    revalidatePath("/admin/pages");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Failed to save page" };
  }
}

export async function toggleCmsPageStatusAction(
  id: string,
  status: "draft" | "published" | "archived"
): Promise<ActionResult> {
  try {
    const admin = await assertAdminPermission("content:write");
    const supabase = await createSupabaseServerClient();
    const { data: existing } = await supabase
      .from("pages")
      .select("id, slug, page_key, is_system")
      .eq("id", id)
      .maybeSingle();

    if (!existing) return { ok: false, error: "Page not found" };
    if ((existing.is_system || isProtectedSystemPage(existing.page_key)) && status !== "published") {
      return {
        ok: false,
        error: `Protected system page '/${existing.slug}' must remain published.`,
      };
    }

    const { error } = await supabase.from("pages").update({ status }).eq("id", id);
    if (error) return { ok: false, error: error.message };

    await recordAdminActivity({
      actorId: admin.id,
      actorEmail: admin.email,
      action: "page_status_changed",
      entityType: "pages",
      entityId: existing.page_key,
      summary: `Set page /${existing.slug} status to ${status}`,
    });

    revalidatePublicSite();
    revalidatePath(`/${existing.slug}`);
    revalidatePath("/admin/pages");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Failed to update page status" };
  }
}

export async function deleteCmsPageAction(id: string): Promise<ActionResult> {
  try {
    const admin = await assertAdminPermission("pages:delete_custom");
    const supabase = await createSupabaseServerClient();
    const { data: existing } = await supabase
      .from("pages")
      .select("id, slug, page_key, is_system")
      .eq("id", id)
      .maybeSingle();

    if (!existing) return { ok: false, error: "Page not found" };
    if (existing.is_system || isProtectedSystemPage(existing.page_key)) {
      return {
        ok: false,
        error: `Protected system route '/${existing.slug}' cannot be deleted.`,
      };
    }

    const { error } = await supabase.from("pages").delete().eq("id", id);
    if (error) return { ok: false, error: error.message };

    await recordAdminActivity({
      actorId: admin.id,
      actorEmail: admin.email,
      action: "page_deleted",
      entityType: "pages",
      entityId: existing.page_key,
      summary: `Deleted custom page /${existing.slug}`,
    });

    revalidatePublicSite();
    revalidatePath("/admin/pages");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Failed to delete page" };
  }
}

export async function toggleBlogPostPublishedAction(
  id: string,
  isPublished: boolean
): Promise<ActionResult> {
  try {
    const admin = await assertAdminPermission("content:write");
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase
      .from("blog_posts")
      .update({
        is_published: isPublished,
        status: isPublished ? "published" : "draft",
        ...(isPublished ? { published_at: new Date().toISOString() } : {}),
      })
      .eq("id", id);

    if (error) return { ok: false, error: error.message };

    await recordAdminActivity({
      actorId: admin.id,
      actorEmail: admin.email,
      action: isPublished ? "blog_published" : "blog_unpublished",
      entityType: "blog_posts",
      entityId: id,
      summary: `${isPublished ? "Published" : "Unpublished"} blog post (${id})`,
    });

    revalidatePublicSite();
    revalidatePath("/admin/blog");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Failed to toggle publish state" };
  }
}

export async function saveHomepageSectionsAction(input: unknown): Promise<ActionResult> {
  try {
    const admin = await assertAdminPermission("homepage:manage");
    const parsed = homepageSectionsPayloadSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message || "Invalid homepage sections" };
    }

    const supabase = await createSupabaseServerClient();
    let { data: homePage } = await supabase
      .from("pages")
      .select("id")
      .eq("page_key", "home")
      .maybeSingle();

    if (!homePage?.id) {
      const { data: insertedHome, error: homeErr } = await supabase
        .from("pages")
        .upsert(
          {
            slug: "home",
            page_key: "home",
            title_en: "Homepage",
            title_hi: "होमपेज",
            status: "published",
            is_system: true,
            display_order: 1,
          },
          { onConflict: "page_key" }
        )
        .select("id")
        .single();

      if (homeErr || !insertedHome) {
        return { ok: false, error: homeErr?.message || "Failed to initialize homepage page record" };
      }
      homePage = insertedHome;
    }

    const d = parsed.data;
    const { error: whyErr } = await supabase.from("page_sections").upsert(
      {
        page_id: homePage.id,
        section_key: "why_choose",
        section_type: "feature_grid",
        title_en: d.whyChooseTitleEn,
        title_hi: d.whyChooseTitleHi,
        subtitle_en: d.whyChooseSubtitleEn,
        subtitle_hi: d.whyChooseSubtitleHi,
        content_json: d.whyChooseItems,
        display_order: 3,
        status: "published",
      },
      { onConflict: "page_id,section_key" }
    );
    if (whyErr) return { ok: false, error: whyErr.message };

    const { error: procErr } = await supabase.from("page_sections").upsert(
      {
        page_id: homePage.id,
        section_key: "working_process",
        section_type: "process_steps",
        title_en: d.workingProcessTitleEn,
        title_hi: d.workingProcessTitleHi,
        subtitle_en: d.workingProcessSubtitleEn,
        subtitle_hi: d.workingProcessSubtitleHi,
        content_json: d.workingProcessSteps,
        display_order: 5,
        status: "published",
      },
      { onConflict: "page_id,section_key" }
    );
    if (procErr) return { ok: false, error: procErr.message };

    await recordAdminActivity({
      actorId: admin.id,
      actorEmail: admin.email,
      action: "homepage_sections_updated",
      entityType: "page_sections",
      entityId: "home",
      summary: "Updated Why Choose Us and Working Process homepage sections",
    });

    revalidatePublicSite();
    revalidatePath("/admin/homepage");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Failed to save homepage sections" };
  }
}

// ---------------------------------------------------------------------------
// Navigation Menus CRUD
// ---------------------------------------------------------------------------

export async function upsertNavigationMenuAction(input: unknown): Promise<ActionResult> {
  try {
    const admin = await assertAdminPermission("menus:manage");
    const parsed = navigationMenuSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message || "Invalid menu item" };
    }

    const { id, ...fields } = parsed.data;
    if (id && fields.parent_id && id === fields.parent_id) {
      return { ok: false, error: "A menu item cannot be its own parent." };
    }

    const supabase = await createSupabaseServerClient();
    const payload = {
      ...fields,
      parent_id: fields.parent_id || null,
    };

    const { error } = id
      ? await supabase.from("navigation_menus").update(payload).eq("id", id)
      : await supabase.from("navigation_menus").insert(payload);

    if (error) return { ok: false, error: error.message };

    await recordAdminActivity({
      actorId: admin.id,
      actorEmail: admin.email,
      action: id ? "menu_updated" : "menu_created",
      entityType: "navigation_menus",
      entityId: id ?? fields.href,
      summary: `${id ? "Updated" : "Created"} menu item: ${fields.label_en} (${fields.menu_location})`,
    });

    revalidatePublicSite();
    revalidatePath("/admin/menus");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Failed to save menu item" };
  }
}

export async function toggleNavigationMenuStatusAction(
  id: string,
  status: "published" | "draft" | "archived"
): Promise<ActionResult> {
  try {
    const admin = await assertAdminPermission("menus:manage");
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase
      .from("navigation_menus")
      .update({ status })
      .eq("id", id);

    if (error) return { ok: false, error: error.message };

    await recordAdminActivity({
      actorId: admin.id,
      actorEmail: admin.email,
      action: "menu_visibility_changed",
      entityType: "navigation_menus",
      entityId: id,
      summary: `Set menu item status to ${status}`,
    });

    revalidatePublicSite();
    revalidatePath("/admin/menus");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Failed to toggle menu visibility" };
  }
}

export async function reorderNavigationMenuAction(
  id: string,
  direction: "up" | "down"
): Promise<ActionResult> {
  try {
    await assertAdminPermission("menus:manage");
    const supabase = await createSupabaseServerClient();
    const { data: currentItem } = await supabase
      .from("navigation_menus")
      .select("id, menu_location, display_order")
      .eq("id", id)
      .maybeSingle();

    if (!currentItem) return { ok: false, error: "Menu item not found" };

    const { data: list, error } = await supabase
      .from("navigation_menus")
      .select("id, display_order")
      .eq("menu_location", currentItem.menu_location)
      .is("deleted_at", null)
      .order("display_order", { ascending: true });

    if (error || !list) return { ok: false, error: error?.message || "Failed to load menus" };
    const idx = list.findIndex((item) => item.id === id);
    const swapIdx = direction === "up" ? idx - 1 : idx + 1;
    if (idx === -1 || swapIdx < 0 || swapIdx >= list.length) return { ok: true };

    const current = list[idx];
    const target = list[swapIdx];
    const currentOrder = current.display_order === target.display_order ? idx + 1 : current.display_order;
    const targetOrder = current.display_order === target.display_order ? swapIdx + 1 : target.display_order;

    await Promise.all([
      supabase.from("navigation_menus").update({ display_order: targetOrder }).eq("id", current.id),
      supabase.from("navigation_menus").update({ display_order: currentOrder }).eq("id", target.id),
    ]);

    revalidatePublicSite();
    revalidatePath("/admin/menus");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Failed to reorder menu item" };
  }
}

export async function deleteNavigationMenuAction(id: string): Promise<ActionResult> {
  try {
    const admin = await assertAdminPermission("menus:manage");
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.from("navigation_menus").delete().eq("id", id);
    if (error) return { ok: false, error: error.message };

    await recordAdminActivity({
      actorId: admin.id,
      actorEmail: admin.email,
      action: "menu_deleted",
      entityType: "navigation_menus",
      entityId: id,
      summary: `Deleted navigation menu item (${id})`,
    });

    revalidatePublicSite();
    revalidatePath("/admin/menus");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Failed to delete menu item" };
  }
}

// ---------------------------------------------------------------------------
// Admin Users & Role Permissions
// ---------------------------------------------------------------------------

export async function updateAdminUserAction(input: unknown): Promise<ActionResult> {
  try {
    const actor = await assertAdminPermission("users:manage");
    const parsed = adminUserUpdateSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message || "Invalid user payload" };
    }

    if (!canAssignAdminRole(actor.role, parsed.data.role)) {
      return {
        ok: false,
        error: "Only an Owner can assign or modify the Owner role.",
      };
    }

    const supabase = await createSupabaseServerClient();
    const { data: activeOwners } = await supabase
      .from("profiles")
      .select("id")
      .in("role", ["owner", "super_admin"])
      .eq("is_active", true)
      .is("deleted_at", null);

    const ownerIds = (activeOwners ?? []).map((o) => o.id);
    const isTargetCurrentlyOwner = ownerIds.includes(parsed.data.id);
    const willStillBeActiveOwner =
      parsed.data.is_active &&
      (parsed.data.role === "owner" || parsed.data.role === "super_admin");

    if (isTargetCurrentlyOwner && ownerIds.length <= 1 && !willStillBeActiveOwner) {
      return {
        ok: false,
        error: "Cannot demote or deactivate the sole active Owner account.",
      };
    }

    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: parsed.data.full_name,
        role: parsed.data.role,
        is_active: parsed.data.is_active,
      })
      .eq("id", parsed.data.id);

    if (error) return { ok: false, error: error.message };

    await recordAdminActivity({
      actorId: actor.id,
      actorEmail: actor.email,
      action: "admin_user_updated",
      entityType: "profiles",
      entityId: parsed.data.id,
      summary: `Updated admin access for ${parsed.data.full_name} (${parsed.data.role}, ${parsed.data.is_active ? "active" : "inactive"})`,
    });

    revalidatePath("/admin/users");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Failed to update admin user" };
  }
}
