import { FIELD_LIMITS, validateBooking } from "./officeUtils.js";

export interface LeadRequestBody {
  fullName?: unknown;
  phone?: unknown;
  email?: unknown;
  officeId?: unknown;
  preferredDate?: unknown;
  note?: unknown;
  consentAccepted?: unknown;
  idempotencyKey?: unknown;
  website?: unknown; // honeypot field
  sourceReferrer?: unknown;
  utmSource?: unknown;
  utmMedium?: unknown;
  utmCampaign?: unknown;
  utmTerm?: unknown;
  utmContent?: unknown;
  gclid?: unknown;
  landingPage?: unknown;
}

export interface StoredLeadRecord {
  id: string;
  reference_code: string;
  office_id: string;
  office_name: string;
  preferred_date: string;
  full_name: string;
  phone: string;
  email: string;
  note: string;
  email_status: "pending" | "sent" | "failed" | "skipped";
}

export interface RateLimitResult {
  allowed: boolean;
  current_hits: number;
  retry_after_seconds: number;
}

export interface LeadServerDeps {
  checkRateLimit: (
    keyHash: string,
    maxHits: number,
    windowSeconds: number
  ) => Promise<RateLimitResult>;
  findLeadByIdempotencyKey: (key: string) => Promise<StoredLeadRecord | null>;
  findVisibleOfficeById: (officeId: string) => Promise<{ id: string; name: string } | null>;
  insertLead: (payload: {
    reference_code: string;
    idempotency_key: string | null;
    full_name: string;
    phone: string;
    email: string;
    office_id: string;
    office_name: string;
    preferred_date: string;
    note: string;
    consent_accepted: boolean;
    consent_accepted_at: string;
    source_referrer: string;
    utm_source: string;
    utm_medium: string;
    utm_campaign: string;
    utm_term: string;
    utm_content: string;
    gclid: string;
    landing_page: string;
    email_status: "pending" | "skipped";
  }) => Promise<StoredLeadRecord>;
  updateLeadEmailStatus: (
    leadId: string,
    status: "sent" | "failed" | "skipped",
    errorMessage: string | null
  ) => Promise<void>;
  sendNotificationEmail: (params: {
    to: string[];
    from: string;
    subject: string;
    html: string;
    timeoutMs: number;
  }) => Promise<{ ok: boolean; error?: string }>;
  notifyEmails: string[];
  fromEmail: string;
  hashIp: (ip: string) => string;
  nowIso?: () => string;
  generateRefCode?: () => string;
  emailTimeoutMs?: number;
}

export interface LeadHandlerResponse {
  status: number;
  headers?: Record<string, string>;
  body: Record<string, unknown>;
}

export const LEAD_RATE_LIMIT = {
  maxHits: 5,
  windowSeconds: 600, // 10 minutes
};

export const DEFAULT_EMAIL_TIMEOUT_MS = 5000;
export const HOTLINE_FALLBACK = "0896928111";

export function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function buildLeadEmailHtml(lead: {
  referenceCode: string;
  fullName: string;
  phone: string;
  email: string;
  officeName: string;
  preferredDate: string;
  note: string;
  consentAcceptedAt: string;
  utmSummary?: string;
}): string {
  const safeNote = lead.note.trim() ? escapeHtml(lead.note.trim()) : "(Không có ghi chú)";
  const utmRow = lead.utmSummary
    ? `<tr><td style="padding:8px 0;color:#6e5e53;vertical-align:top;">Nguồn / Ads</td><td style="padding:8px 0;font-size:13px;color:#0f2942;">${escapeHtml(
        lead.utmSummary
      )}</td></tr>`
    : "";
  return `<!doctype html>
<html lang="vi">
<body style="font-family:Arial,sans-serif;background:#f8f5f2;padding:24px;color:#1f1510;">
  <div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:16px;padding:24px;border:1px solid #eadfd6;">
    <h2 style="margin:0 0 12px;color:#16100d;">Yêu cầu đặt lịch xem văn phòng mới</h2>
    <p style="margin:0 0 18px;color:#6e5e53;font-size:14px;">Mã yêu cầu: <strong>${escapeHtml(
      lead.referenceCode
    )}</strong></p>
    <table style="width:100%;border-collapse:collapse;font-size:14px;">
      <tr><td style="padding:8px 0;color:#6e5e53;width:140px;">Khách hàng</td><td style="padding:8px 0;font-weight:600;">${escapeHtml(
        lead.fullName
      )}</td></tr>
      <tr><td style="padding:8px 0;color:#6e5e53;">Số điện thoại</td><td style="padding:8px 0;font-weight:600;">${escapeHtml(
        lead.phone
      )}</td></tr>
      <tr><td style="padding:8px 0;color:#6e5e53;">Email</td><td style="padding:8px 0;">${escapeHtml(
        lead.email
      )}</td></tr>
      <tr><td style="padding:8px 0;color:#6e5e53;">Cơ sở quan tâm</td><td style="padding:8px 0;font-weight:600;">${escapeHtml(
        lead.officeName
      )}</td></tr>
      <tr><td style="padding:8px 0;color:#6e5e53;">Ngày xem dự kiến</td><td style="padding:8px 0;">${escapeHtml(
        lead.preferredDate
      )}</td></tr>
      <tr><td style="padding:8px 0;color:#6e5e53;vertical-align:top;">Ghi chú</td><td style="padding:8px 0;">${safeNote}</td></tr>
      ${utmRow}
    </table>
    <p style="margin:18px 0 0;font-size:12px;color:#8a7b70;">Khách hàng đã đồng ý chính sách thu thập thông tin lúc ${escapeHtml(
      lead.consentAcceptedAt
    )}.</p>
  </div>
</body>
</html>`;
}

export async function sendResendEmailWithTimeout(
  apiKey: string,
  params: {
    to: string[];
    from: string;
    subject: string;
    html: string;
    timeoutMs: number;
  },
  fetchFn: typeof fetch = fetch
): Promise<{ ok: boolean; error?: string }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), params.timeoutMs);

  try {
    const response = await fetchFn("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: params.from,
        to: params.to,
        subject: params.subject,
        html: params.html,
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const text = await response.text().catch(() => "");
      return {
        ok: false,
        error: `Resend HTTP ${response.status}${text ? `: ${text.slice(0, 200)}` : ""}`,
      };
    }

    return { ok: true };
  } catch (err) {
    const isAbort = err instanceof Error && err.name === "AbortError";
    return {
      ok: false,
      error: isAbort
        ? `Resend timeout after ${params.timeoutMs}ms`
        : err instanceof Error
          ? err.message.slice(0, 200)
          : "Unknown email error",
    };
  } finally {
    clearTimeout(timer);
  }
}

function asTrimmedString(val: unknown): string {
  return typeof val === "string" ? val.trim() : "";
}

function sanitizeReferrer(raw: unknown): string {
  const str = asTrimmedString(raw);
  if (!str) return "direct";
  return str.slice(0, 200);
}

function sanitizeOptionalText(raw: unknown, maxLen: number): string {
  return asTrimmedString(raw).slice(0, maxLen);
}

export async function handleCreateLead(
  input: {
    method: string;
    body: LeadRequestBody;
    clientIp: string;
  },
  deps: LeadServerDeps
): Promise<LeadHandlerResponse> {
  if (input.method !== "POST") {
    return {
      status: 405,
      body: { ok: false, error: "Method not allowed" },
    };
  }

  // 1. Honeypot check: bots fill hidden "website" field -> pretend success without DB/email
  const honeypot = asTrimmedString(input.body.website);
  if (honeypot.length > 0) {
    return {
      status: 200,
      body: {
        ok: true,
        referenceCode: "VO-000000",
        officeName: "V-Office",
        preferredDate: asTrimmedString(input.body.preferredDate),
      },
    };
  }

  // 2. Parse & validate all fields + consent + length limits
  const fullName = asTrimmedString(input.body.fullName);
  const phone = asTrimmedString(input.body.phone);
  const email = asTrimmedString(input.body.email);
  const officeId = asTrimmedString(input.body.officeId);
  const preferredDate = asTrimmedString(input.body.preferredDate);
  const note = asTrimmedString(input.body.note);
  const consentAccepted = input.body.consentAccepted === true;
  const rawIdempotencyKey = asTrimmedString(input.body.idempotencyKey);
  const idempotencyKey =
    rawIdempotencyKey.length > 0
      ? rawIdempotencyKey.slice(0, FIELD_LIMITS.idempotencyKeyMax)
      : null;

  const nowIso = (deps.nowIso ?? (() => new Date().toISOString()))();
  const todayIso = nowIso.slice(0, 10);

  const validation = validateBooking(
    {
      fullName,
      phone,
      email,
      officeId,
      preferredDate,
      note,
      consentAccepted,
    },
    todayIso
  );

  if (!validation.valid) {
    return {
      status: 400,
      body: {
        ok: false,
        error: "Thông tin chưa hợp lệ. Vui lòng kiểm tra lại các trường bên dưới.",
        fieldErrors: validation.errors,
      },
    };
  }

  // 3. Idempotency check BEFORE rate-limiting & DB insert to handle double-clicks / slow retries safely
  if (idempotencyKey) {
    try {
      const existing = await deps.findLeadByIdempotencyKey(idempotencyKey);
      if (existing) {
        return {
          status: 200,
          body: {
            ok: true,
            duplicate: true,
            referenceCode: existing.reference_code,
            officeName: existing.office_name,
            preferredDate: existing.preferred_date,
          },
        };
      }
    } catch {
      // Fall through to normal flow; unique constraint on idempotency_key still protects DB
    }
  }

  // 4. Stateful rate limit check
  try {
    const ipHash = deps.hashIp(input.clientIp || "unknown");
    const rl = await deps.checkRateLimit(
      `lead:${ipHash}`,
      LEAD_RATE_LIMIT.maxHits,
      LEAD_RATE_LIMIT.windowSeconds
    );
    if (!rl.allowed) {
      return {
        status: 429,
        headers: { "Retry-After": String(rl.retry_after_seconds) },
        body: {
          ok: false,
          error: `Bạn đã gửi quá nhiều yêu cầu trong thời gian ngắn. Vui lòng thử lại sau hoặc gọi trực tiếp hotline ${HOTLINE_FALLBACK}.`,
          hotline: HOTLINE_FALLBACK,
        },
      };
    }
  } catch {
    return {
      status: 503,
      body: {
        ok: false,
        error: `Hệ thống đang bận. Vui lòng thử lại hoặc gọi ngay hotline ${HOTLINE_FALLBACK}.`,
        hotline: HOTLINE_FALLBACK,
      },
    };
  }

  // 5. Server-side lookup of office_name by office_id (NEVER trust client officeName)
  let office: { id: string; name: string } | null = null;
  try {
    office = await deps.findVisibleOfficeById(officeId);
  } catch {
    return {
      status: 500,
      body: {
        ok: false,
        error: `Không thể kết nối máy chủ. Vui lòng gọi trực tiếp hotline ${HOTLINE_FALLBACK} để được hỗ trợ ngay.`,
        hotline: HOTLINE_FALLBACK,
      },
    };
  }

  if (!office) {
    return {
      status: 400,
      body: {
        ok: false,
        error: "Cơ sở văn phòng đã chọn không tồn tại hoặc tạm ngưng.",
        fieldErrors: { officeId: "Vui lòng chọn một cơ sở hợp lệ." },
      },
    };
  }

  // 6. Save lead to DB FIRST (strict requirement: only return success when saved in DB)
  const referenceCode =
    deps.generateRefCode?.() ??
    `VO-${Date.now().toString().slice(-6)}-${Math.floor(10 + Math.random() * 89)}`;
  const hasRecipients = deps.notifyEmails.length > 0;

  const utmSource = sanitizeOptionalText(input.body.utmSource, 100);
  const utmMedium = sanitizeOptionalText(input.body.utmMedium, 100);
  const utmCampaign = sanitizeOptionalText(input.body.utmCampaign, 150);
  const utmTerm = sanitizeOptionalText(input.body.utmTerm, 150);
  const utmContent = sanitizeOptionalText(input.body.utmContent, 150);
  const gclid = sanitizeOptionalText(input.body.gclid, 150);
  const landingPage = sanitizeOptionalText(input.body.landingPage, 200) || "/";

  let savedLead: StoredLeadRecord;
  try {
    savedLead = await deps.insertLead({
      reference_code: referenceCode,
      idempotency_key: idempotencyKey,
      full_name: fullName,
      phone,
      email,
      office_id: office.id,
      office_name: office.name,
      preferred_date: preferredDate,
      note,
      consent_accepted: true,
      consent_accepted_at: nowIso,
      source_referrer: sanitizeReferrer(input.body.sourceReferrer),
      utm_source: utmSource,
      utm_medium: utmMedium,
      utm_campaign: utmCampaign,
      utm_term: utmTerm,
      utm_content: utmContent,
      gclid,
      landing_page: landingPage,
      email_status: hasRecipients ? "pending" : "skipped",
    });
  } catch {
    return {
      status: 500,
      body: {
        ok: false,
        error: `Không thể lưu yêu cầu lúc này. Vui lòng gọi trực tiếp hotline ${HOTLINE_FALLBACK} để được hỗ trợ ngay.`,
        hotline: HOTLINE_FALLBACK,
      },
    };
  }

  // 7. Send notification email (with timeout). Failure NEVER rolls back or fails the saved lead!
  let emailStatus: "sent" | "failed" | "skipped" = hasRecipients ? "failed" : "skipped";
  if (hasRecipients) {
    const utmParts = [
      utmSource && `source=${utmSource}`,
      utmMedium && `medium=${utmMedium}`,
      utmCampaign && `campaign=${utmCampaign}`,
      utmTerm && `term=${utmTerm}`,
      gclid && `gclid=${gclid}`,
      landingPage && `page=${landingPage}`,
    ].filter(Boolean);

    const html = buildLeadEmailHtml({
      referenceCode: savedLead.reference_code,
      fullName,
      phone,
      email,
      officeName: office.name,
      preferredDate,
      note,
      consentAcceptedAt: nowIso,
      utmSummary: utmParts.length > 0 ? utmParts.join(" | ") : undefined,
    });

    const emailResult = await deps.sendNotificationEmail({
      to: deps.notifyEmails,
      from: deps.fromEmail,
      subject: `[V-Office] Yêu cầu xem ${office.name} — ${fullName}`,
      html,
      timeoutMs: deps.emailTimeoutMs ?? DEFAULT_EMAIL_TIMEOUT_MS,
    });

    emailStatus = emailResult.ok ? "sent" : "failed";
    try {
      await deps.updateLeadEmailStatus(
        savedLead.id,
        emailStatus,
        emailResult.ok ? null : (emailResult.error ?? "Email delivery failed")
      );
    } catch {
      // Lead is already saved; ignore secondary status update failure
    }
  }

  return {
    status: 201,
    body: {
      ok: true,
      referenceCode: savedLead.reference_code,
      officeName: savedLead.office_name,
      preferredDate: savedLead.preferred_date,
      emailStatus,
    },
  };
}
