import { slugifyVi, validateMediaUpload } from "../../src/lib/adminServer.js";
import { getSupabaseAdminConfig, requireAdmin, sbFetch } from "../_lib/supabaseAdmin.js";

const EXT_BY_MIME: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

export async function GET(request: Request): Promise<Response> {
  const auth = await requireAdmin(request);
  if ("response" in auth) return auth.response;

  try {
    const items = await sbFetch<unknown[]>(
      "/rest/v1/media_assets?select=*&order=created_at.desc&limit=120"
    );
    return Response.json({ ok: true, items });
  } catch (err) {
    return Response.json(
      { ok: false, error: err instanceof Error ? err.message : "Không thể tải thư viện ảnh." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request): Promise<Response> {
  const auth = await requireAdmin(request);
  if ("response" in auth) return auth.response;

  const cfg = getSupabaseAdminConfig();
  if (!cfg) {
    return Response.json({ ok: false, error: "Chưa cấu hình Supabase." }, { status: 503 });
  }

  let body: {
    fileName?: unknown;
    mimeType?: unknown;
    base64Data?: unknown;
    altText?: unknown;
    width?: unknown;
    height?: unknown;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return Response.json({ ok: false, error: "Dữ liệu upload không hợp lệ." }, { status: 400 });
  }

  const fileName = typeof body.fileName === "string" ? body.fileName.trim() : "";
  const mimeType = typeof body.mimeType === "string" ? body.mimeType.trim().toLowerCase() : "";
  const base64Data = typeof body.base64Data === "string" ? body.base64Data.trim() : "";
  const altText = typeof body.altText === "string" ? body.altText.trim().slice(0, 200) : "";

  if (!base64Data) {
    return Response.json({ ok: false, error: "Thiếu nội dung tệp ảnh." }, { status: 400 });
  }

  const cleanedBase64 = base64Data.replace(/^data:[^;]+;base64,/, "");
  const buffer = Buffer.from(cleanedBase64, "base64");

  const validation = validateMediaUpload({
    mimeType,
    sizeBytes: buffer.byteLength,
    fileName,
  });
  if (!validation.ok) {
    return Response.json({ ok: false, error: validation.error }, { status: 400 });
  }

  const ext = EXT_BY_MIME[mimeType] || "webp";
  const safeBase = slugifyVi(fileName.replace(/\.[^.]+$/, "")) || "image";
  const storagePath = `uploads/${new Date().toISOString().slice(0, 7)}/${Date.now()}-${safeBase}.${ext}`;

  const uploadRes = await fetch(`${cfg.url}/storage/v1/object/voffice-media/${storagePath}`, {
    method: "POST",
    headers: {
      apikey: cfg.serviceRoleKey,
      Authorization: `Bearer ${cfg.serviceRoleKey}`,
      "Content-Type": mimeType,
      "x-upsert": "false",
    },
    body: buffer,
  });

  if (!uploadRes.ok) {
    const errText = await uploadRes.text().catch(() => "");
    return Response.json(
      { ok: false, error: `Tải ảnh lên Storage thất bại: ${errText.slice(0, 140)}` },
      { status: 502 }
    );
  }

  const publicUrl = `${cfg.url}/storage/v1/object/public/voffice-media/${storagePath}`;

  try {
    const inserted = await sbFetch<unknown[]>("/rest/v1/media_assets", {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({
        storage_path: storagePath,
        public_url: publicUrl,
        file_name: fileName.slice(0, 180),
        mime_type: mimeType,
        size_bytes: buffer.byteLength,
        width: typeof body.width === "number" ? Math.round(body.width) : null,
        height: typeof body.height === "number" ? Math.round(body.height) : null,
        alt_text: altText || safeBase,
        uploaded_by: auth.admin.userId,
      }),
    });
    return Response.json({ ok: true, item: inserted[0] ?? null }, { status: 201 });
  } catch (err) {
    return Response.json(
      { ok: false, error: err instanceof Error ? err.message : "Không thể lưu thông tin ảnh." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request): Promise<Response> {
  const auth = await requireAdmin(request);
  if ("response" in auth) return auth.response;

  let body: { id?: unknown; alt_text?: unknown };
  try {
    body = (await request.json()) as { id?: unknown; alt_text?: unknown };
  } catch {
    return Response.json({ ok: false, error: "JSON không hợp lệ." }, { status: 400 });
  }
  const id = typeof body.id === "string" ? body.id.trim() : "";
  const altText = typeof body.alt_text === "string" ? body.alt_text.trim().slice(0, 200) : "";
  if (!id) return Response.json({ ok: false, error: "Thiếu ID ảnh." }, { status: 400 });

  const updated = await sbFetch<unknown[]>(
    `/rest/v1/media_assets?id=eq.${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({ alt_text: altText }),
    }
  );
  return Response.json({ ok: true, item: updated[0] ?? null });
}

export async function DELETE(request: Request): Promise<Response> {
  const auth = await requireAdmin(request);
  if ("response" in auth) return auth.response;

  const cfg = getSupabaseAdminConfig();
  const url = new URL(request.url);
  const id = (url.searchParams.get("id") || "").trim();
  if (!id || !cfg) return Response.json({ ok: false, error: "Thiếu ID ảnh." }, { status: 400 });

  const rows = await sbFetch<{ id: string; storage_path: string }[]>(
    `/rest/v1/media_assets?id=eq.${encodeURIComponent(id)}&select=id,storage_path&limit=1`
  );
  if (rows[0]?.storage_path) {
    await fetch(`${cfg.url}/storage/v1/object/voffice-media/${rows[0].storage_path}`, {
      method: "DELETE",
      headers: {
        apikey: cfg.serviceRoleKey,
        Authorization: `Bearer ${cfg.serviceRoleKey}`,
      },
    }).catch(() => {});
  }

  await sbFetch(`/rest/v1/media_assets?id=eq.${encodeURIComponent(id)}`, { method: "DELETE" });
  return Response.json({ ok: true });
}
