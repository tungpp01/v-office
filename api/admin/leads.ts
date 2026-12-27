import { requireAdmin, sbFetch } from "../_lib/supabaseAdmin.js";

const VALID_STATUSES = new Set(["new", "contacted", "scheduled", "closed", "spam"]);

export async function GET(request: Request): Promise<Response> {
  const auth = await requireAdmin(request);
  if ("response" in auth) return auth.response;

  const url = new URL(request.url);
  const status = (url.searchParams.get("status") || "all").trim();
  const q = (url.searchParams.get("q") || "").trim().toLowerCase();
  const page = Math.max(1, Number(url.searchParams.get("page") || "1") || 1);
  const pageSize = Math.min(50, Math.max(5, Number(url.searchParams.get("pageSize") || "15") || 15));

  try {
    const statusFilter =
      status !== "all" && VALID_STATUSES.has(status)
        ? `&status=eq.${encodeURIComponent(status)}`
        : "";

    const rows = await sbFetch<
      {
        id: string;
        reference_code: string;
        full_name: string;
        phone: string;
        email: string;
        office_id: string;
        office_name: string;
        preferred_date: string;
        note: string;
        status: string;
        source_referrer: string;
        utm_source: string;
        utm_medium: string;
        utm_campaign: string;
        utm_term: string;
        gclid: string;
        landing_page: string;
        email_status: string;
        email_error: string | null;
        consent_accepted_at: string;
        created_at: string;
      }[]
    >(
      `/rest/v1/leads?select=id,reference_code,full_name,phone,email,office_id,office_name,preferred_date,note,status,source_referrer,utm_source,utm_medium,utm_campaign,utm_term,gclid,landing_page,email_status,email_error,consent_accepted_at,created_at${statusFilter}&order=created_at.desc&limit=500`
    );

    const filtered = q
      ? rows.filter((r) =>
          `${r.reference_code} ${r.full_name} ${r.phone} ${r.email} ${r.office_name} ${r.utm_campaign} ${r.utm_term}`
            .toLowerCase()
            .includes(q)
        )
      : rows;

    const total = filtered.length;
    const start = (page - 1) * pageSize;
    const items = filtered.slice(start, start + pageSize);

    return Response.json({
      ok: true,
      items,
      total,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
    });
  } catch (err) {
    return Response.json(
      { ok: false, error: err instanceof Error ? err.message : "Không thể tải danh sách lead." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request): Promise<Response> {
  const auth = await requireAdmin(request);
  if ("response" in auth) return auth.response;

  let body: { id?: unknown; status?: unknown };
  try {
    body = (await request.json()) as { id?: unknown; status?: unknown };
  } catch {
    return Response.json({ ok: false, error: "JSON không hợp lệ." }, { status: 400 });
  }

  const id = typeof body.id === "string" ? body.id.trim() : "";
  const status = typeof body.status === "string" ? body.status.trim() : "";

  if (!id || !VALID_STATUSES.has(status)) {
    return Response.json({ ok: false, error: "Thiếu ID hoặc trạng thái không hợp lệ." }, { status: 400 });
  }

  try {
    const updated = await sbFetch<unknown[]>(
      `/rest/v1/leads?id=eq.${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({ status }),
      }
    );
    return Response.json({ ok: true, item: updated[0] ?? null });
  } catch (err) {
    return Response.json(
      { ok: false, error: err instanceof Error ? err.message : "Không thể cập nhật trạng thái." },
      { status: 500 }
    );
  }
}
