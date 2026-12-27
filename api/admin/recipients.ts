import {
  DEFAULT_EMAIL_TIMEOUT_MS,
  escapeHtml,
  sendResendEmailWithTimeout,
} from "../../src/lib/leadServer.js";
import { getEnv, requireAdmin, sbFetch } from "../_lib/supabaseAdmin.js";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function GET(request: Request): Promise<Response> {
  const auth = await requireAdmin(request);
  if ("response" in auth) return auth.response;

  try {
    const items = await sbFetch<
      {
        id: string;
        email: string;
        label: string;
        is_enabled: boolean;
        last_test_sent_at: string | null;
        created_at: string;
      }[]
    >("/rest/v1/notification_recipients?select=*&order=created_at.asc");

    return Response.json({ ok: true, items });
  } catch (err) {
    return Response.json(
      { ok: false, error: err instanceof Error ? err.message : "Không thể tải danh sách email." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request): Promise<Response> {
  const auth = await requireAdmin(request);
  if ("response" in auth) return auth.response;

  let body: { action?: unknown; id?: unknown; email?: unknown; label?: unknown };
  try {
    body = (await request.json()) as {
      action?: unknown;
      id?: unknown;
      email?: unknown;
      label?: unknown;
    };
  } catch {
    return Response.json({ ok: false, error: "JSON không hợp lệ." }, { status: 400 });
  }

  // Test email action
  if (body.action === "test") {
    const targetEmail = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const id = typeof body.id === "string" ? body.id.trim() : "";
    if (!EMAIL_RE.test(targetEmail)) {
      return Response.json({ ok: false, error: "Email nhận thử không hợp lệ." }, { status: 400 });
    }
    const resendApiKey = getEnv("RESEND_API_KEY");
    const fromEmail = getEnv("LEAD_FROM_EMAIL") || "V-Office <onboarding@resend.dev>";
    if (!resendApiKey) {
      return Response.json(
        { ok: false, error: "Chưa cấu hình RESEND_API_KEY trên Vercel." },
        { status: 503 }
      );
    }

    const nowIso = new Date().toISOString();
    const res = await sendResendEmailWithTimeout(resendApiKey, {
      to: [targetEmail],
      from: fromEmail,
      subject: "[V-Office] Email kiểm tra hệ thống nhận thông báo",
      html: `<div style="font-family:Arial,sans-serif;padding:20px;color:#0f2942;">
        <h2>Kiểm tra gửi email V-Office thành công</h2>
        <p>Email <strong>${escapeHtml(targetEmail)}</strong> đã sẵn sàng nhận thông báo khi có khách hàng đặt lịch xem văn phòng mới.</p>
        <p style="font-size:12px;color:#64748b;">Gửi bởi quản trị viên ${escapeHtml(auth.admin.email)} lúc ${escapeHtml(nowIso)}.</p>
      </div>`,
      timeoutMs: DEFAULT_EMAIL_TIMEOUT_MS,
    });

    if (!res.ok) {
      return Response.json(
        { ok: false, error: res.error || "Gửi email thử thất bại." },
        { status: 502 }
      );
    }

    if (id) {
      await sbFetch(`/rest/v1/notification_recipients?id=eq.${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: JSON.stringify({ last_test_sent_at: nowIso }),
      }).catch(() => {});
    }

    return Response.json({ ok: true, sentAt: nowIso });
  }

  // Add new recipient
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const label = typeof body.label === "string" ? body.label.trim().slice(0, 100) : "";

  if (!EMAIL_RE.test(email) || email.length > 160) {
    return Response.json({ ok: false, error: "Địa chỉ email không hợp lệ." }, { status: 400 });
  }

  try {
    const inserted = await sbFetch<unknown[]>("/rest/v1/notification_recipients", {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({ email, label, is_enabled: true }),
    });
    return Response.json({ ok: true, item: inserted[0] ?? null }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg.includes("23505") || msg.includes("duplicate")) {
      return Response.json({ ok: false, error: "Email này đã tồn tại trong danh sách." }, { status: 409 });
    }
    return Response.json({ ok: false, error: "Không thể thêm email nhận thông báo." }, { status: 500 });
  }
}

export async function PATCH(request: Request): Promise<Response> {
  const auth = await requireAdmin(request);
  if ("response" in auth) return auth.response;

  let body: { id?: unknown; is_enabled?: unknown; label?: unknown };
  try {
    body = (await request.json()) as { id?: unknown; is_enabled?: unknown; label?: unknown };
  } catch {
    return Response.json({ ok: false, error: "JSON không hợp lệ." }, { status: 400 });
  }

  const id = typeof body.id === "string" ? body.id.trim() : "";
  if (!id) return Response.json({ ok: false, error: "Thiếu ID email." }, { status: 400 });

  const patch: Record<string, unknown> = {};
  if (typeof body.is_enabled === "boolean") patch.is_enabled = body.is_enabled;
  if (typeof body.label === "string") patch.label = body.label.trim().slice(0, 100);

  try {
    const updated = await sbFetch<unknown[]>(
      `/rest/v1/notification_recipients?id=eq.${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify(patch),
      }
    );
    return Response.json({ ok: true, item: updated[0] ?? null });
  } catch {
    return Response.json({ ok: false, error: "Không thể cập nhật người nhận." }, { status: 500 });
  }
}

export async function DELETE(request: Request): Promise<Response> {
  const auth = await requireAdmin(request);
  if ("response" in auth) return auth.response;

  const url = new URL(request.url);
  const id = (url.searchParams.get("id") || "").trim();
  if (!id) return Response.json({ ok: false, error: "Thiếu ID cần xóa." }, { status: 400 });

  try {
    await sbFetch(`/rest/v1/notification_recipients?id=eq.${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    return Response.json({ ok: true });
  } catch {
    return Response.json({ ok: false, error: "Không thể xóa người nhận." }, { status: 500 });
  }
}
