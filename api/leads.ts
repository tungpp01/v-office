import crypto from "node:crypto";
import {
  DEFAULT_EMAIL_TIMEOUT_MS,
  handleCreateLead,
  HOTLINE_FALLBACK,
  sendResendEmailWithTimeout,
  type LeadRequestBody,
  type RateLimitResult,
  type StoredLeadRecord,
} from "../src/lib/leadServer.js";

function getEnv(name: string): string {
  return (process.env[name] ?? "").trim();
}

function parseNotifyEmails(raw: string): string[] {
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter((s) => s.includes("@"));
}

function extractClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") ?? "unknown";
}

async function supabaseFetch<T>(
  supabaseUrl: string,
  serviceRoleKey: string,
  path: string,
  init: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${supabaseUrl}${path}`, {
    ...init,
    headers: {
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
  });

  if (!response.ok) {
    const text = await response.text().catch(() => "");
    throw new Error(`Supabase HTTP ${response.status}: ${text.slice(0, 160)}`);
  }

  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    return (await response.json()) as T;
  }
  return undefined as T;
}

export async function POST(request: Request): Promise<Response> {
  const supabaseUrl = getEnv("SUPABASE_URL");
  const serviceRoleKey = getEnv("SUPABASE_SERVICE_ROLE_KEY");

  if (!supabaseUrl || !serviceRoleKey) {
    return Response.json(
      {
        ok: false,
        error: `Hệ thống chưa được cấu hình máy chủ. Vui lòng gọi trực tiếp hotline ${HOTLINE_FALLBACK}.`,
        hotline: HOTLINE_FALLBACK,
      },
      { status: 503 }
    );
  }

  let body: LeadRequestBody;
  try {
    body = (await request.json()) as LeadRequestBody;
  } catch {
    return Response.json({ ok: false, error: "Dữ liệu JSON không hợp lệ." }, { status: 400 });
  }

  const resendApiKey = getEnv("RESEND_API_KEY");
  const fromEmail = getEnv("LEAD_FROM_EMAIL") || "V-Office <onboarding@resend.dev>";
  const envNotifyEmails = parseNotifyEmails(getEnv("LEAD_NOTIFY_EMAILS"));
  let notifyEmails = envNotifyEmails;
  try {
    const dbRecipients = await supabaseFetch<{ email: string }[]>(
      supabaseUrl,
      serviceRoleKey,
      "/rest/v1/notification_recipients?is_enabled=eq.true&select=email"
    );
    const activeDbEmails = dbRecipients.map((r) => r.email).filter((e) => e.includes("@"));
    if (activeDbEmails.length > 0) {
      notifyEmails = activeDbEmails;
    }
  } catch {
    // Fallback to env LEAD_NOTIFY_EMAILS if DB lookup fails
  }
  const rateLimitSalt = getEnv("RATE_LIMIT_SALT") || "v-office-default-salt";

  const result = await handleCreateLead(
    {
      method: "POST",
      body,
      clientIp: extractClientIp(request),
    },
    {
      notifyEmails,
      fromEmail,
      emailTimeoutMs: DEFAULT_EMAIL_TIMEOUT_MS,
      hashIp: (ip: string) => {
        const day = new Date().toISOString().slice(0, 10);
        return crypto
          .createHash("sha256")
          .update(`${rateLimitSalt}:${day}:${ip}`)
          .digest("hex");
      },
      checkRateLimit: async (keyHash, maxHits, windowSeconds) => {
        const rows = await supabaseFetch<RateLimitResult[]>(
          supabaseUrl,
          serviceRoleKey,
          "/rest/v1/rpc/check_rate_limit",
          {
            method: "POST",
            body: JSON.stringify({
              p_key_hash: keyHash,
              p_max_hits: maxHits,
              p_window_seconds: windowSeconds,
            }),
          }
        );
        return rows[0] ?? { allowed: true, current_hits: 1, retry_after_seconds: 1 };
      },
      findLeadByIdempotencyKey: async (key) => {
        const rows = await supabaseFetch<StoredLeadRecord[]>(
          supabaseUrl,
          serviceRoleKey,
          `/rest/v1/leads?idempotency_key=eq.${encodeURIComponent(key)}&select=id,reference_code,office_id,office_name,preferred_date,full_name,phone,email,note,email_status&limit=1`
        );
        return rows[0] ?? null;
      },
      findVisibleOfficeById: async (officeId) => {
        const rows = await supabaseFetch<{ id: string; name: string }[]>(
          supabaseUrl,
          serviceRoleKey,
          `/rest/v1/offices?id=eq.${encodeURIComponent(officeId)}&is_visible=eq.true&select=id,name&limit=1`
        );
        return rows[0] ?? null;
      },
      insertLead: async (payload) => {
        const rows = await supabaseFetch<StoredLeadRecord[]>(
          supabaseUrl,
          serviceRoleKey,
          "/rest/v1/leads",
          {
            method: "POST",
            headers: { Prefer: "return=representation" },
            body: JSON.stringify(payload),
          }
        );
        if (!rows[0]) throw new Error("Insert returned empty row");
        return rows[0];
      },
      updateLeadEmailStatus: async (leadId, status, errorMessage) => {
        await supabaseFetch<unknown>(
          supabaseUrl,
          serviceRoleKey,
          `/rest/v1/leads?id=eq.${encodeURIComponent(leadId)}`,
          {
            method: "PATCH",
            body: JSON.stringify({
              email_status: status,
              email_error: errorMessage,
            }),
          }
        );
      },
      sendNotificationEmail: async (params) => {
        if (!resendApiKey) {
          return { ok: false, error: "RESEND_API_KEY not configured" };
        }
        return sendResendEmailWithTimeout(resendApiKey, params);
      },
    }
  );

  return Response.json(result.body, {
    status: result.status,
    headers: result.headers,
  });
}
