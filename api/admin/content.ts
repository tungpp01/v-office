import { slugifyVi } from "../../src/lib/adminServer.js";
import { requireAdmin, sbFetch } from "../_lib/supabaseAdmin.js";

type ResourceName = "categories" | "offices" | "districts" | "faqs" | "testimonials" | "settings";

const TABLE_BY_RESOURCE: Record<ResourceName, { table: string; pk: string; order: string }> = {
  categories: { table: "article_categories", pk: "id", order: "sort_order.asc,name.asc" },
  offices: { table: "offices", pk: "id", order: "sort_order.asc,name.asc" },
  districts: { table: "district_contents", pk: "slug", order: "sort_order.asc" },
  faqs: { table: "faqs", pk: "id", order: "sort_order.asc" },
  testimonials: { table: "testimonials", pk: "id", order: "sort_order.asc" },
  settings: { table: "site_settings", pk: "id", order: "id.asc" },
};

function parseResource(request: Request): ResourceName | null {
  const url = new URL(request.url);
  const r = (url.searchParams.get("resource") || "").trim() as ResourceName;
  return r in TABLE_BY_RESOURCE ? r : null;
}

export async function GET(request: Request): Promise<Response> {
  const auth = await requireAdmin(request);
  if ("response" in auth) return auth.response;

  const resource = parseResource(request);
  if (!resource) {
    return Response.json({ ok: false, error: "Thiếu tham số resource hợp lệ." }, { status: 400 });
  }

  const meta = TABLE_BY_RESOURCE[resource];
  try {
    const items = await sbFetch<unknown[]>(`/rest/v1/${meta.table}?select=*&order=${meta.order}`);
    return Response.json({
      ok: true,
      items,
      item: resource === "settings" ? items[0] ?? null : undefined,
    });
  } catch (err) {
    return Response.json(
      { ok: false, error: err instanceof Error ? err.message : "Không thể tải dữ liệu." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request): Promise<Response> {
  const auth = await requireAdmin(request);
  if ("response" in auth) return auth.response;

  const resource = parseResource(request);
  if (!resource || resource === "settings" || resource === "districts") {
    return Response.json({ ok: false, error: "Resource không hỗ trợ tạo mới." }, { status: 400 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ ok: false, error: "JSON không hợp lệ." }, { status: 400 });
  }

  const payload: Record<string, unknown> = { ...body };
  if (resource === "categories") {
    const name = typeof body.name === "string" ? body.name.trim().slice(0, 80) : "";
    if (name.length < 2) {
      return Response.json({ ok: false, error: "Tên danh mục cần ít nhất 2 ký tự." }, { status: 400 });
    }
    payload.name = name;
    payload.slug =
      slugifyVi(typeof body.slug === "string" && body.slug.trim() ? body.slug : name) ||
      `danh-muc-${Date.now()}`;
  }

  if (resource === "offices") {
    const name = typeof body.name === "string" ? body.name.trim() : "";
    if (!name) return Response.json({ ok: false, error: "Thiếu tên cơ sở văn phòng." }, { status: 400 });
    if (typeof payload.id !== "string" || !payload.id.trim()) {
      payload.id = `voffice-${slugifyVi(name)}-${Date.now().toString().slice(-4)}`;
    } else {
      payload.id = slugifyVi(payload.id);
    }
  }

  const meta = TABLE_BY_RESOURCE[resource];
  try {
    const inserted = await sbFetch<unknown[]>(`/rest/v1/${meta.table}`, {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify(payload),
    });
    return Response.json({ ok: true, item: inserted[0] ?? null }, { status: 201 });
  } catch (err) {
    return Response.json(
      { ok: false, error: err instanceof Error ? err.message : "Không thể thêm dữ liệu." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request): Promise<Response> {
  const auth = await requireAdmin(request);
  if ("response" in auth) return auth.response;

  const resource = parseResource(request);
  if (!resource) {
    return Response.json({ ok: false, error: "Thiếu tham số resource hợp lệ." }, { status: 400 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ ok: false, error: "JSON không hợp lệ." }, { status: 400 });
  }

  const meta = TABLE_BY_RESOURCE[resource];
  const pkVal =
    resource === "settings"
      ? "default"
      : typeof body[meta.pk] === "string"
        ? (body[meta.pk] as string).trim()
        : "";

  if (!pkVal) {
    return Response.json({ ok: false, error: `Thiếu khóa ${meta.pk}.` }, { status: 400 });
  }

  const patch = { ...body };
  delete patch[meta.pk];
  delete patch.created_at;
  delete patch.updated_at;

  if (resource === "categories" && typeof patch.slug === "string") {
    patch.slug = slugifyVi(patch.slug);
  }

  try {
    const updated = await sbFetch<unknown[]>(
      `/rest/v1/${meta.table}?${meta.pk}=eq.${encodeURIComponent(pkVal)}`,
      {
        method: "PATCH",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify(patch),
      }
    );
    return Response.json({ ok: true, item: updated[0] ?? null });
  } catch (err) {
    return Response.json(
      { ok: false, error: err instanceof Error ? err.message : "Không thể cập nhật dữ liệu." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request): Promise<Response> {
  const auth = await requireAdmin(request);
  if ("response" in auth) return auth.response;

  const resource = parseResource(request);
  if (!resource || resource === "settings" || resource === "districts") {
    return Response.json({ ok: false, error: "Resource không hỗ trợ xóa." }, { status: 400 });
  }

  const meta = TABLE_BY_RESOURCE[resource];
  const url = new URL(request.url);
  const id = (url.searchParams.get("id") || "").trim();
  if (!id) return Response.json({ ok: false, error: "Thiếu ID cần xóa." }, { status: 400 });

  try {
    await sbFetch(`/rest/v1/${meta.table}?${meta.pk}=eq.${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    return Response.json({ ok: true });
  } catch (err) {
    return Response.json(
      { ok: false, error: err instanceof Error ? err.message : "Không thể xóa dữ liệu." },
      { status: 500 }
    );
  }
}
