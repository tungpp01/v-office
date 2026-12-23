import { describe, it, expect, vi } from "vitest";
import {
  buildLeadEmailHtml,
  escapeHtml,
  handleCreateLead,
  HOTLINE_FALLBACK,
  sendResendEmailWithTimeout,
  type LeadServerDeps,
  type StoredLeadRecord,
} from "./leadServer";

function createMockDeps(overrides: Partial<LeadServerDeps> = {}): LeadServerDeps {
  return {
    checkRateLimit: vi.fn().mockResolvedValue({
      allowed: true,
      current_hits: 1,
      retry_after_seconds: 600,
    }),
    findLeadByIdempotencyKey: vi.fn().mockResolvedValue(null),
    findVisibleOfficeById: vi.fn().mockResolvedValue({
      id: "voffice-viet-a-duy-tan",
      name: "V-Office Việt Á — Tầng 6",
    }),
    insertLead: vi.fn().mockImplementation(async (payload) => ({
      id: "lead-uuid-1",
      reference_code: payload.reference_code,
      office_id: payload.office_id,
      office_name: payload.office_name,
      preferred_date: payload.preferred_date,
      full_name: payload.full_name,
      phone: payload.phone,
      email: payload.email,
      note: payload.note,
      email_status: payload.email_status,
    })),
    updateLeadEmailStatus: vi.fn().mockResolvedValue(undefined),
    sendNotificationEmail: vi.fn().mockResolvedValue({ ok: true }),
    notifyEmails: ["officevietnamv@gmail.com"],
    fromEmail: "V-Office <onboarding@resend.dev>",
    hashIp: (ip) => `hash_${ip}`,
    nowIso: () => "2026-12-23T10:00:00.000Z",
    generateRefCode: () => "VO-123456-99",
    emailTimeoutMs: 5000,
    ...overrides,
  };
}

const validBody = {
  fullName: "Nguyễn Minh Anh",
  phone: "0896928111",
  email: "minhanh@company.vn",
  officeId: "voffice-viet-a-duy-tan",
  preferredDate: "2026-12-25",
  note: "Cần 100m² vào đầu tháng sau",
  consentAccepted: true,
  idempotencyKey: "idem-001",
  website: "",
};

describe("escapeHtml & buildLeadEmailHtml", () => {
  it("escapes HTML/script tags in customer-supplied fields", () => {
    expect(escapeHtml(`<script>alert("xss")</script>`)).toBe(
      "&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;"
    );

    const html = buildLeadEmailHtml({
      referenceCode: "VO-1",
      fullName: `<b>Admin</b>`,
      phone: "0896928111",
      email: "a@b.vn",
      officeName: "V-Office Việt Á",
      preferredDate: "2026-12-25",
      note: `<img src=x onerror=alert(1)>`,
      consentAcceptedAt: "2026-12-23T10:00:00.000Z",
    });

    expect(html).not.toContain("<script>");
    expect(html).not.toContain("<img src=x");
    expect(html).toContain("&lt;b&gt;Admin&lt;/b&gt;");
    expect(html).toContain("&lt;img src=x onerror=alert(1)&gt;");
  });
});

describe("sendResendEmailWithTimeout", () => {
  it("aborts cleanly when Resend exceeds timeoutMs", async () => {
    const slowFetch = vi.fn().mockImplementation(
      (_url: string, init?: RequestInit) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener("abort", () => {
            const err = new Error("Aborted");
            err.name = "AbortError";
            reject(err);
          });
        })
    ) as unknown as typeof fetch;

    const res = await sendResendEmailWithTimeout(
      "re_test_dummy",
      {
        to: ["officevietnamv@gmail.com"],
        from: "V-Office <onboarding@resend.dev>",
        subject: "Test",
        html: "<p>Hi</p>",
        timeoutMs: 25,
      },
      slowFetch
    );

    expect(res.ok).toBe(false);
    expect(res.error).toContain("timeout");
  });
});

describe("handleCreateLead", () => {
  it("looks up office_name from DB, saves consent timestamp, sends email, and returns 201", async () => {
    const deps = createMockDeps();
    const res = await handleCreateLead(
      { method: "POST", body: validBody, clientIp: "1.2.3.4" },
      deps
    );

    expect(res.status).toBe(201);
    expect(res.body.ok).toBe(true);
    expect(res.body.referenceCode).toBe("VO-123456-99");
    expect(res.body.officeName).toBe("V-Office Việt Á — Tầng 6");
    expect(res.body.emailStatus).toBe("sent");
    expect(deps.insertLead).toHaveBeenCalledWith(
      expect.objectContaining({
        office_name: "V-Office Việt Á — Tầng 6",
        consent_accepted: true,
        consent_accepted_at: "2026-12-23T10:00:00.000Z",
      })
    );
    expect(deps.updateLeadEmailStatus).toHaveBeenCalledWith("lead-uuid-1", "sent", null);
  });

  it("still saves lead and returns 201 when Resend fails", async () => {
    const deps = createMockDeps({
      sendNotificationEmail: vi.fn().mockResolvedValue({ ok: false, error: "Resend HTTP 500" }),
    });
    const res = await handleCreateLead(
      { method: "POST", body: validBody, clientIp: "1.2.3.4" },
      deps
    );

    expect(res.status).toBe(201);
    expect(res.body.ok).toBe(true);
    expect(res.body.emailStatus).toBe("failed");
    expect(deps.insertLead).toHaveBeenCalledTimes(1);
    expect(deps.updateLeadEmailStatus).toHaveBeenCalledWith(
      "lead-uuid-1",
      "failed",
      "Resend HTTP 500"
    );
  });

  it("returns 500 with hotline fallback when DB insert fails (never reports success)", async () => {
    const deps = createMockDeps({
      insertLead: vi.fn().mockRejectedValue(new Error("DB connection failed")),
    });
    const res = await handleCreateLead(
      { method: "POST", body: validBody, clientIp: "1.2.3.4" },
      deps
    );

    expect(res.status).toBe(500);
    expect(res.body.ok).toBe(false);
    expect(res.body.hotline).toBe(HOTLINE_FALLBACK);
    expect(deps.sendNotificationEmail).not.toHaveBeenCalled();
  });

  it("rejects missing consent or oversized fields with 400", async () => {
    const deps = createMockDeps();
    const res = await handleCreateLead(
      {
        method: "POST",
        body: {
          ...validBody,
          consentAccepted: false,
          fullName: "A".repeat(130),
          note: "N".repeat(1100),
        },
        clientIp: "1.2.3.4",
      },
      deps
    );

    expect(res.status).toBe(400);
    expect(res.body.ok).toBe(false);
    const fieldErrors = res.body.fieldErrors as Record<string, string>;
    expect(fieldErrors.consentAccepted).toBeDefined();
    expect(fieldErrors.fullName).toBeDefined();
    expect(fieldErrors.note).toBeDefined();
    expect(deps.insertLead).not.toHaveBeenCalled();
  });

  it("rejects unknown officeId from DB lookup with 400", async () => {
    const deps = createMockDeps({
      findVisibleOfficeById: vi.fn().mockResolvedValue(null),
    });
    const res = await handleCreateLead(
      { method: "POST", body: { ...validBody, officeId: "fake-building" }, clientIp: "1.2.3.4" },
      deps
    );

    expect(res.status).toBe(400);
    expect(res.body.ok).toBe(false);
    expect(deps.insertLead).not.toHaveBeenCalled();
  });

  it("silently blocks honeypot bots without touching DB or email", async () => {
    const deps = createMockDeps();
    const res = await handleCreateLead(
      { method: "POST", body: { ...validBody, website: "https://spam.example" }, clientIp: "1.2.3.4" },
      deps
    );

    expect(res.status).toBe(200);
    expect(deps.checkRateLimit).not.toHaveBeenCalled();
    expect(deps.insertLead).not.toHaveBeenCalled();
    expect(deps.sendNotificationEmail).not.toHaveBeenCalled();
  });

  it("prevents duplicate leads on double-click / retry via idempotencyKey", async () => {
    const existing: StoredLeadRecord = {
      id: "lead-existing",
      reference_code: "VO-EXISTING-11",
      office_id: "voffice-viet-a-duy-tan",
      office_name: "V-Office Việt Á — Tầng 6",
      preferred_date: "2026-12-25",
      full_name: "Nguyễn Minh Anh",
      phone: "0896928111",
      email: "minhanh@company.vn",
      note: "",
      email_status: "sent",
    };
    const deps = createMockDeps({
      findLeadByIdempotencyKey: vi.fn().mockResolvedValue(existing),
    });

    const res = await handleCreateLead(
      { method: "POST", body: validBody, clientIp: "1.2.3.4" },
      deps
    );

    expect(res.status).toBe(200);
    expect(res.body.duplicate).toBe(true);
    expect(res.body.referenceCode).toBe("VO-EXISTING-11");
    expect(deps.insertLead).not.toHaveBeenCalled();
    expect(deps.sendNotificationEmail).not.toHaveBeenCalled();
  });

  it("returns 429 with Retry-After and hotline when rate limit is exceeded", async () => {
    const deps = createMockDeps({
      checkRateLimit: vi.fn().mockResolvedValue({
        allowed: false,
        current_hits: 6,
        retry_after_seconds: 420,
      }),
    });

    const res = await handleCreateLead(
      { method: "POST", body: validBody, clientIp: "1.2.3.4" },
      deps
    );

    expect(res.status).toBe(429);
    expect(res.headers?.["Retry-After"]).toBe("420");
    expect(res.body.hotline).toBe(HOTLINE_FALLBACK);
    expect(deps.insertLead).not.toHaveBeenCalled();
  });

  it("stores sanitized UTM/gclid attribution and escapes it in the notification email", async () => {
    const deps = createMockDeps();
    const res = await handleCreateLead(
      {
        method: "POST",
        body: {
          ...validBody,
          utmSource: "google",
          utmMedium: "cpc",
          utmCampaign: "hanoi_<script>",
          utmTerm: "van phong cau giay",
          gclid: "Cj0KCQiA999",
          landingPage: "/cho-thue-van-phong-cau-giay",
        },
        clientIp: "1.2.3.4",
      },
      deps
    );

    expect(res.status).toBe(201);
    expect(deps.insertLead).toHaveBeenCalledWith(
      expect.objectContaining({
        utm_source: "google",
        utm_medium: "cpc",
        utm_campaign: "hanoi_<script>",
        utm_term: "van phong cau giay",
        gclid: "Cj0KCQiA999",
        landing_page: "/cho-thue-van-phong-cau-giay",
      })
    );
    const emailCall = (deps.sendNotificationEmail as ReturnType<typeof vi.fn>).mock.calls[0][0];
    expect(emailCall.html).toContain("source=google");
    expect(emailCall.html).toContain("hanoi_&lt;script&gt;");
    expect(emailCall.html).not.toContain("<script>");
  });
});
