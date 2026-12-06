import net from "node:net";
import tls from "node:tls";
import { decryptSecret } from "@/lib/security/crypto";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export interface SmtpRuntimeConfig {
  host: string;
  port: number;
  user?: string;
  pass?: string;
  from: string;
  senderName?: string;
  to: string;
}

export interface NotificationChannelResult {
  channel: "smtp" | "whatsapp_cloud";
  sent: boolean;
  reason?: string;
}

export interface NewEnquiryNotificationPayload {
  id: string;
  full_name: string;
  phone: string;
  email: string | null;
  company_name: string | null;
  service_interest: string | null;
  project_budget: string | null;
  source_page: string;
  message: string;
}

function readSmtpResponse(socket: net.Socket | tls.TLSSocket): Promise<string> {
  return new Promise((resolve, reject) => {
    let buffer = "";
    const onData = (chunk: Buffer) => {
      buffer += chunk.toString("utf8");
      const lines = buffer.split(/\r?\n/).filter(Boolean);
      const last = lines[lines.length - 1] ?? "";
      if (/^\d{3}\s/.test(last)) {
        cleanup();
        resolve(buffer.trim());
      }
    };
    const onError = (err: Error) => {
      cleanup();
      reject(err);
    };
    const onTimeout = () => {
      cleanup();
      reject(new Error("SMTP socket timeout"));
    };
    const cleanup = () => {
      socket.off("data", onData);
      socket.off("error", onError);
      socket.off("timeout", onTimeout);
    };
    socket.on("data", onData);
    socket.on("error", onError);
    socket.on("timeout", onTimeout);
  });
}

async function sendSmtpCommand(
  socket: net.Socket | tls.TLSSocket,
  command: string
): Promise<string> {
  socket.write(`${command}\r\n`);
  const resp = await readSmtpResponse(socket);
  const code = Number(resp.slice(0, 3));
  if (Number.isNaN(code) || code >= 400) {
    throw new Error(`SMTP error (${resp})`);
  }
  return resp;
}

export async function resolveSmtpRuntimeConfig(): Promise<SmtpRuntimeConfig | null> {
  let dbHost = "";
  let dbPort = 587;
  let dbUser = "";
  let dbPass = "";
  let dbFrom = "";
  let dbSenderName = "CGSOFT SOLUTIONS";
  let dbNotifyTo = "";

  if (isSupabaseConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    try {
      const supabaseAdmin = createSupabaseAdminClient();
      const { data } = await supabaseAdmin
        .from("integration_settings")
        .select("*")
        .eq("id", "smtp")
        .maybeSingle();

      if (data) {
        dbHost = data.smtp_host || "";
        dbPort = Number(data.smtp_port) || 587;
        dbUser = data.smtp_username || "";
        dbPass = data.smtp_password_encrypted
          ? decryptSecret(data.smtp_password_encrypted) || ""
          : "";
        dbFrom = data.smtp_sender_email || "";
        dbSenderName = data.smtp_sender_name || "CGSOFT SOLUTIONS";
        dbNotifyTo = data.enquiry_notify_email || "";
      }
    } catch {
      // Integration table not yet migrated; fall back cleanly to env vars
    }
  }

  const host = dbHost || process.env.SMTP_HOST || "";
  const user = dbUser || process.env.SMTP_USER || "";
  const pass = dbPass || process.env.SMTP_PASS || "";
  const from = dbFrom || process.env.SMTP_FROM || user;
  const to = dbNotifyTo || process.env.ENQUIRY_NOTIFY_EMAIL || from;
  const port = dbHost ? dbPort : Number(process.env.SMTP_PORT || 587);

  if (!host || !from || !to) {
    return null;
  }

  return {
    host,
    port,
    user: user || undefined,
    pass: pass || undefined,
    from,
    senderName: dbSenderName,
    to,
  };
}

/**
 * Sends transactional notification email over configured SMTP (SMTPS 465 or STARTTLS/plain 587/25).
 */
export async function sendSmtpNotification(
  payload: NewEnquiryNotificationPayload,
  smtpOverride?: SmtpRuntimeConfig | null
): Promise<NotificationChannelResult> {
  const cfg = smtpOverride === undefined ? await resolveSmtpRuntimeConfig() : smtpOverride;
  if (!cfg) {
    return { channel: "smtp", sent: false, reason: "smtp_not_configured" };
  }

  const { host, port, user, pass, from, to, senderName } = cfg;

  let socket: net.Socket | tls.TLSSocket | null = null;
  try {
    const securePort = port === 465;
    socket = securePort
      ? tls.connect({ host, port, servername: host, timeout: 8000 })
      : net.connect({ host, port, timeout: 8000 });

    await new Promise<void>((resolve, reject) => {
      socket!.once(securePort ? "secureConnect" : "connect", resolve);
      socket!.once("error", reject);
    });

    await readSmtpResponse(socket);
    await sendSmtpCommand(socket, "EHLO cgsoft.in");

    if (!securePort && port === 587) {
      await sendSmtpCommand(socket, "STARTTLS");
      socket = tls.connect({ socket, servername: host, timeout: 8000 });
      await new Promise<void>((resolve, reject) => {
        socket!.once("secureConnect", resolve);
        socket!.once("error", reject);
      });
      await sendSmtpCommand(socket, "EHLO cgsoft.in");
    }

    if (user && pass) {
      const authToken = Buffer.from(`\u0000${user}\u0000${pass}`, "utf8").toString(
        "base64"
      );
      await sendSmtpCommand(socket, `AUTH PLAIN ${authToken}`);
    }

    await sendSmtpCommand(socket, `MAIL FROM:<${from}>`);
    await sendSmtpCommand(socket, `RCPT TO:<${to}>`);
    await sendSmtpCommand(socket, "DATA");

    const lines = [
      `From: ${senderName || "CGSOFT SOLUTIONS"} <${from}>`,
      `To: <${to}>`,
      `Subject: ${payload.id.startsWith("test-") ? "SMTP Test Email - CGSOFT SOLUTIONS" : `New Website Enquiry - ${payload.full_name} (${payload.service_interest || "General"})`}`,
      "MIME-Version: 1.0",
      "Content-Type: text/plain; charset=UTF-8",
      "",
      `Enquiry ID: ${payload.id}`,
      `Name: ${payload.full_name}`,
      `Mobile: ${payload.phone}`,
      `Email: ${payload.email || "Not provided"}`,
      `Business: ${payload.company_name || "Not provided"}`,
      `Service: ${payload.service_interest || "General"}`,
      `Budget: ${payload.project_budget || "Not specified"}`,
      `Source Page: ${payload.source_page}`,
      "",
      "Message:",
      payload.message,
      ".",
    ];
    await sendSmtpCommand(socket, lines.join("\r\n"));
    await sendSmtpCommand(socket, "QUIT");

    return { channel: "smtp", sent: true };
  } catch (err) {
    return {
      channel: "smtp",
      sent: false,
      reason: err instanceof Error ? err.message : "smtp_send_failed",
    };
  } finally {
    socket?.destroy();
  }
}

/**
 * Optional notification via Official Meta WhatsApp Business Platform Cloud API.
 * Strictly uses official Cloud API endpoints; never automates ordinary WhatsApp apps.
 */
export async function sendOfficialWhatsAppCloudNotification(
  payload: NewEnquiryNotificationPayload
): Promise<NotificationChannelResult> {
  const token = process.env.WHATSAPP_CLOUD_ACCESS_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const recipient = process.env.WHATSAPP_NOTIFY_TO;

  if (!token || !phoneNumberId || !recipient) {
    return {
      channel: "whatsapp_cloud",
      sent: false,
      reason: "whatsapp_cloud_not_configured",
    };
  }

  try {
    const textBody = [
      `New CGSOFT Enquiry (#${payload.id.slice(0, 8)})`,
      `Name: ${payload.full_name}`,
      `Phone: ${payload.phone}`,
      `Service: ${payload.service_interest || "General"}`,
      `Source: ${payload.source_page}`,
    ].join("\n");

    const res = await fetch(
      `https://graph.facebook.com/v21.0/${encodeURIComponent(phoneNumberId)}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: recipient.replace(/[^\d]/g, ""),
          type: "text",
          text: { body: textBody.slice(0, 1000) },
        }),
      }
    );

    if (!res.ok) {
      return {
        channel: "whatsapp_cloud",
        sent: false,
        reason: `whatsapp_api_http_${res.status}`,
      };
    }

    return { channel: "whatsapp_cloud", sent: true };
  } catch (err) {
    return {
      channel: "whatsapp_cloud",
      sent: false,
      reason: err instanceof Error ? err.message : "whatsapp_api_error",
    };
  }
}

export async function notifyOnNewEnquiry(
  payload: NewEnquiryNotificationPayload
): Promise<NotificationChannelResult[]> {
  const results = await Promise.allSettled([
    sendSmtpNotification(payload),
    sendOfficialWhatsAppCloudNotification(payload),
  ]);

  return results.map((r, idx) =>
    r.status === "fulfilled"
      ? r.value
      : {
          channel: idx === 0 ? "smtp" : "whatsapp_cloud",
          sent: false,
          reason: "dispatch_error",
        }
  );
}
