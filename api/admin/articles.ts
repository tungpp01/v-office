import {
  createPreviewToken,
  sanitizeArticleHtml,
  slugifyVi,
  type ArticleStatus,
} from "../../src/lib/adminServer.js";
import { getPreviewSecret, requireAdmin, sbFetch } from "../_lib/supabaseAdmin.js";

const VALID_STATUSES = new Set<ArticleStatus>([
  "draft",
  "published",
  "hidden",
  "scheduled",
  "trashed",
]);

interface DbArticle {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  category_id: string | null;
  published_at: string;
  read_minutes: number;
  image_url: string;
  cover_alt: string;
  content_html: string;
  sections: { heading: string; body: string }[];
  status: ArticleStatus;
  scheduled_at: string | null;
  deleted_at: string | null;
  seo_title: string;
  seo_description: string;
  og_image: string;
  is_visible: boolean;
  created_at: string;
  updated_at: string;
}

async function ensureUniqueSlug(desiredSlug: string, excludeId?: string): Promise<string> {
  const base = slugifyVi(desiredSlug) || `bai-viet-${Date.now()}`;
  const existing = await sbFetch<{ id: string; slug: string }[]>(
    `/rest/v1/articles?slug=like.${encodeURIComponent(base)}*&select=id,slug`
  );
  const taken = new Set(
    existing.filter((r) => !excludeId || r.id !== excludeId).map((r) => r.slug)
  );
  if (!taken.has(base)) return base;
  let n = 2;
  while (taken.has(`${base}-${n}`)) n += 1;
  return `${base}-${n}`;
}

async function recordSlugRedirect(oldSlug: string, newSlug: string): Promise<void> {
  if (!oldSlug || !newSlug || oldSlug === newSlug) return;
  const fromPath = `/cam-nang/${oldSlug}`;
  const toPath = `/cam-nang/${newSlug}`;

  // Avoid redirect loop if newSlug previously redirected to oldSlug
  await sbFetch(
    `/rest/v1/url_redirects?from_path=eq.${encodeURIComponent(toPath)}`,
    { method: "DELETE" }
  ).catch(() => {});

  // Flatten any chain: anything pointing to oldSlug now points to newSlug
  await sbFetch(
    `/rest/v1/url_redirects?to_path=eq.${encodeURIComponent(fromPath)}`,
    {
      method: "PATCH",
      body: JSON.stringify({ to_path: toPath }),
    }
  ).catch(() => {});

  // Upsert redirect fromPath -> toPath
  await sbFetch("/rest/v1/url_redirects?on_conflict=from_path", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates" },
    body: JSON.stringify({
      from_path: fromPath,
      to_path: toPath,
      status_code: 301,
      entity_type: "article",
    }),
  }).catch(() => {});
}

export async function GET(request: Request): Promise<Response> {
  const auth = await requireAdmin(request);
  if ("response" in auth) return auth.response;

  const url = new URL(request.url);
  const status = (url.searchParams.get("status") || "all").trim();
  const categoryId = (url.searchParams.get("categoryId") || "").trim();
  const q = (url.searchParams.get("q") || "").trim().toLowerCase();
  const page = Math.max(1, Number(url.searchParams.get("page") || "1") || 1);
  const pageSize = Math.min(50, Math.max(5, Number(url.searchParams.get("pageSize") || "10") || 10));
  const singleId = (url.searchParams.get("id") || "").trim();

  try {
    if (singleId) {
      const rows = await sbFetch<DbArticle[]>(
        `/rest/v1/articles?id=eq.${encodeURIComponent(singleId)}&select=*&limit=1`
      );
      if (!rows[0]) {
        return Response.json({ ok: false, error: "Không tìm thấy bài viết." }, { status: 404 });
      }
      const previewToken = createPreviewToken(rows[0].slug, getPreviewSecret());
      return Response.json({
        ok: true,
        item: rows[0],
        previewUrl: `/cam-nang/${rows[0].slug}?preview_token=${encodeURIComponent(previewToken)}`,
      });
    }

    const rows = await sbFetch<DbArticle[]>(
      "/rest/v1/articles?select=*&order=updated_at.desc&limit=300"
    );

    const counts = {
      all: rows.filter((r) => r.status !== "trashed" && !r.deleted_at).length,
      published: rows.filter((r) => r.status === "published" && !r.deleted_at).length,
      draft: rows.filter((r) => r.status === "draft" && !r.deleted_at).length,
      scheduled: rows.filter((r) => r.status === "scheduled" && !r.deleted_at).length,
      hidden: rows.filter((r) => r.status === "hidden" && !r.deleted_at).length,
      trashed: rows.filter((r) => r.status === "trashed" || Boolean(r.deleted_at)).length,
    };

    const filtered = rows.filter((r) => {
      const isTrashed = r.status === "trashed" || Boolean(r.deleted_at);
      if (status === "trashed") {
        if (!isTrashed) return false;
      } else if (status === "all") {
        if (isTrashed) return false;
      } else if (VALID_STATUSES.has(status as ArticleStatus)) {
        if (isTrashed || r.status !== status) return false;
      }

      if (categoryId && r.category_id !== categoryId) return false;
      if (q && !`${r.title} ${r.slug} ${r.category}`.toLowerCase().includes(q)) return false;
      return true;
    });

    const total = filtered.length;
    const start = (page - 1) * pageSize;
    const items = filtered.slice(start, start + pageSize).map((item) => ({
      ...item,
      previewUrl: `/cam-nang/${item.slug}?preview_token=${encodeURIComponent(
        createPreviewToken(item.slug, getPreviewSecret())
      )}`,
    }));

    return Response.json({
      ok: true,
      items,
      counts,
      total,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
    });
  } catch (err) {
    return Response.json(
      { ok: false, error: err instanceof Error ? err.message : "Không thể tải danh sách bài viết." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request): Promise<Response> {
  const auth = await requireAdmin(request);
  if ("response" in auth) return auth.response;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ ok: false, error: "JSON không hợp lệ." }, { status: 400 });
  }

  const title = typeof body.title === "string" ? body.title.trim().slice(0, 180) : "";
  if (title.length < 3) {
    return Response.json({ ok: false, error: "Tiêu đề bài viết cần ít nhất 3 ký tự." }, { status: 400 });
  }

  const rawSlug = typeof body.slug === "string" && body.slug.trim() ? body.slug : title;
  const slug = await ensureUniqueSlug(rawSlug);
  const status: ArticleStatus =
    typeof body.status === "string" && VALID_STATUSES.has(body.status as ArticleStatus)
      ? (body.status as ArticleStatus)
      : "draft";
  const scheduledAt =
    status === "scheduled" && typeof body.scheduled_at === "string" && body.scheduled_at.trim()
      ? body.scheduled_at.trim()
      : null;

  if (status === "scheduled" && !scheduledAt) {
    return Response.json(
      { ok: false, error: "Vui lòng chọn thời điểm hẹn giờ xuất bản." },
      { status: 400 }
    );
  }

  const contentHtml = sanitizeArticleHtml(
    typeof body.content_html === "string" ? body.content_html : ""
  );
  const description =
    typeof body.description === "string" ? body.description.trim().slice(0, 360) : title;
  const imageUrl =
    typeof body.image_url === "string" && body.image_url.trim()
      ? body.image_url.trim().slice(0, 500)
      : "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=85";
  const category =
    typeof body.category === "string" && body.category.trim()
      ? body.category.trim().slice(0, 60)
      : "Cẩm nang";
  const categoryId =
    typeof body.category_id === "string" && body.category_id.trim()
      ? body.category_id.trim()
      : null;

  const plainWordCount = contentHtml.replace(/<[^>]+>/g, " ").trim().split(/\s+/).filter(Boolean).length;
  const readMinutes = Math.max(1, Math.round(plainWordCount / 220));

  try {
    const inserted = await sbFetch<DbArticle[]>("/rest/v1/articles", {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({
        slug,
        title,
        description: description || title,
        category,
        category_id: categoryId,
        published_at: new Date().toISOString().slice(0, 10),
        read_minutes: readMinutes,
        image_url: imageUrl,
        cover_alt:
          typeof body.cover_alt === "string" && body.cover_alt.trim()
            ? body.cover_alt.trim().slice(0, 200)
            : title,
        content_html: contentHtml,
        sections: [],
        status,
        scheduled_at: scheduledAt,
        deleted_at: null,
        seo_title:
          typeof body.seo_title === "string" && body.seo_title.trim()
            ? body.seo_title.trim().slice(0, 160)
            : title,
        seo_description:
          typeof body.seo_description === "string" && body.seo_description.trim()
            ? body.seo_description.trim().slice(0, 320)
            : description || title,
        og_image:
          typeof body.og_image === "string" && body.og_image.trim()
            ? body.og_image.trim().slice(0, 500)
            : imageUrl,
        is_visible: status !== "hidden" && status !== "trashed",
        updated_by: auth.admin.userId,
      }),
    });

    const item = inserted[0];
    return Response.json(
      {
        ok: true,
        item,
        previewUrl: item
          ? `/cam-nang/${item.slug}?preview_token=${encodeURIComponent(
              createPreviewToken(item.slug, getPreviewSecret())
            )}`
          : null,
      },
      { status: 201 }
    );
  } catch (err) {
    return Response.json(
      { ok: false, error: err instanceof Error ? err.message : "Không thể tạo bài viết." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request): Promise<Response> {
  const auth = await requireAdmin(request);
  if ("response" in auth) return auth.response;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ ok: false, error: "JSON không hợp lệ." }, { status: 400 });
  }

  const id = typeof body.id === "string" ? body.id.trim() : "";
  if (!id) return Response.json({ ok: false, error: "Thiếu ID bài viết." }, { status: 400 });

  const existingRows = await sbFetch<DbArticle[]>(
    `/rest/v1/articles?id=eq.${encodeURIComponent(id)}&select=*&limit=1`
  );
  const existing = existingRows[0];
  if (!existing) {
    return Response.json({ ok: false, error: "Không tìm thấy bài viết." }, { status: 404 });
  }

  // Quick Trash / Restore actions
  if (body.action === "trash") {
    const updated = await sbFetch<DbArticle[]>(
      `/rest/v1/articles?id=eq.${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          status: "trashed",
          is_visible: false,
          deleted_at: new Date().toISOString(),
          updated_by: auth.admin.userId,
        }),
      }
    );
    return Response.json({ ok: true, item: updated[0] ?? null });
  }

  if (body.action === "restore") {
    const updated = await sbFetch<DbArticle[]>(
      `/rest/v1/articles?id=eq.${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          status: "draft",
          is_visible: true,
          deleted_at: null,
          updated_by: auth.admin.userId,
        }),
      }
    );
    return Response.json({ ok: true, item: updated[0] ?? null });
  }

  const patch: Record<string, unknown> = {
    updated_by: auth.admin.userId,
  };

  if (typeof body.title === "string" && body.title.trim()) {
    patch.title = body.title.trim().slice(0, 180);
  }
  if (typeof body.description === "string") {
    patch.description = body.description.trim().slice(0, 360);
  }
  if (typeof body.category === "string" && body.category.trim()) {
    patch.category = body.category.trim().slice(0, 60);
  }
  if ("category_id" in body) {
    patch.category_id =
      typeof body.category_id === "string" && body.category_id.trim()
        ? body.category_id.trim()
        : null;
  }
  if (typeof body.image_url === "string" && body.image_url.trim()) {
    patch.image_url = body.image_url.trim().slice(0, 500);
  }
  if (typeof body.cover_alt === "string") {
    patch.cover_alt = body.cover_alt.trim().slice(0, 200);
  }
  if (typeof body.seo_title === "string") {
    patch.seo_title = body.seo_title.trim().slice(0, 160);
  }
  if (typeof body.seo_description === "string") {
    patch.seo_description = body.seo_description.trim().slice(0, 320);
  }
  if (typeof body.og_image === "string") {
    patch.og_image = body.og_image.trim().slice(0, 500);
  }
  if (typeof body.content_html === "string") {
    const clean = sanitizeArticleHtml(body.content_html);
    patch.content_html = clean;
    const words = clean.replace(/<[^>]+>/g, " ").trim().split(/\s+/).filter(Boolean).length;
    patch.read_minutes = Math.max(1, Math.round(words / 220));
  }

  if (typeof body.status === "string" && VALID_STATUSES.has(body.status as ArticleStatus)) {
    const nextStatus = body.status as ArticleStatus;
    patch.status = nextStatus;
    patch.is_visible = nextStatus !== "hidden" && nextStatus !== "trashed";
    patch.deleted_at = nextStatus === "trashed" ? new Date().toISOString() : null;
    if (nextStatus === "scheduled") {
      if (typeof body.scheduled_at !== "string" || !body.scheduled_at.trim()) {
        return Response.json(
          { ok: false, error: "Vui lòng chọn thời gian hẹn giờ xuất bản." },
          { status: 400 }
        );
      }
      patch.scheduled_at = body.scheduled_at.trim();
    } else {
      patch.scheduled_at = null;
    }
  }

  let newSlug = existing.slug;
  if (typeof body.slug === "string" && body.slug.trim()) {
    const normalized = slugifyVi(body.slug);
    if (normalized && normalized !== existing.slug) {
      newSlug = await ensureUniqueSlug(normalized, existing.id);
      patch.slug = newSlug;
    }
  }

  try {
    const updated = await sbFetch<DbArticle[]>(
      `/rest/v1/articles?id=eq.${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify(patch),
      }
    );

    if (newSlug !== existing.slug) {
      await recordSlugRedirect(existing.slug, newSlug);
    }

    const item = updated[0];
    return Response.json({
      ok: true,
      item,
      redirectCreated: newSlug !== existing.slug ? `/cam-nang/${existing.slug} -> /cam-nang/${newSlug}` : null,
      previewUrl: item
        ? `/cam-nang/${item.slug}?preview_token=${encodeURIComponent(
            createPreviewToken(item.slug, getPreviewSecret())
          )}`
        : null,
    });
  } catch (err) {
    return Response.json(
      { ok: false, error: err instanceof Error ? err.message : "Không thể cập nhật bài viết." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request): Promise<Response> {
  const auth = await requireAdmin(request);
  if ("response" in auth) return auth.response;

  const url = new URL(request.url);
  const id = (url.searchParams.get("id") || "").trim();
  if (!id) return Response.json({ ok: false, error: "Thiếu ID bài viết." }, { status: 400 });

  // Only allow permanent delete if already in trash
  const rows = await sbFetch<DbArticle[]>(
    `/rest/v1/articles?id=eq.${encodeURIComponent(id)}&select=id,status,deleted_at&limit=1`
  );
  if (!rows[0]) {
    return Response.json({ ok: false, error: "Không tìm thấy bài viết." }, { status: 404 });
  }
  if (rows[0].status !== "trashed" && !rows[0].deleted_at) {
    return Response.json(
      { ok: false, error: "Vui lòng chuyển bài viết vào Thùng rác trước khi xóa vĩnh viễn." },
      { status: 400 }
    );
  }

  await sbFetch(`/rest/v1/articles?id=eq.${encodeURIComponent(id)}`, { method: "DELETE" });
  return Response.json({ ok: true });
}
