import { useCallback, useEffect, useState } from "react";
import { AlertCircle, Edit3, Eye, Plus, RotateCcw, Search, Trash2 } from "lucide-react";
import {
  adminFetch,
  ARTICLE_STATUS_META,
  formatDateTimeVi,
  type AdminArticle,
  type AdminCategory,
} from "./adminTypes";
import { AdminArticleEditor } from "./AdminArticleEditor";

interface AdminArticlesProps {
  initialEditingId?: string | null;
  startCreating?: boolean;
  onClearIntent?: () => void;
  globalSearch?: string;
}

export function AdminArticles({
  initialEditingId = null,
  startCreating = false,
  onClearIntent,
  globalSearch = "",
}: AdminArticlesProps) {
  const [editingId, setEditingId] = useState<string | "new" | null>(
    startCreating ? "new" : initialEditingId
  );
  const [status, setStatus] = useState<string>("all");
  const [categoryId, setCategoryId] = useState<string>("");
  const [q, setQ] = useState(globalSearch);
  const [page, setPage] = useState(1);

  const [items, setItems] = useState<AdminArticle[]>([]);
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (startCreating) {
      setEditingId("new");
      onClearIntent?.();
    } else if (initialEditingId) {
      setEditingId(initialEditingId);
      onClearIntent?.();
    }
  }, [startCreating, initialEditingId, onClearIntent]);

  useEffect(() => {
    if (globalSearch) setQ(globalSearch);
  }, [globalSearch]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        status,
        categoryId,
        q,
        page: String(page),
        pageSize: "10",
      });
      const [artRes, catRes] = await Promise.all([
        adminFetch<{
          ok: true;
          items: AdminArticle[];
          counts: Record<string, number>;
          totalPages: number;
        }>(`/api/admin/articles?${params.toString()}`),
        adminFetch<{ ok: true; items: AdminCategory[] }>("/api/admin/content?resource=categories"),
      ]);
      setItems(artRes.items);
      setCounts(artRes.counts);
      setTotalPages(artRes.totalPages);
      setCategories(catRes.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể tải danh sách bài viết.");
    } finally {
      setLoading(false);
    }
  }, [status, categoryId, q, page]);

  useEffect(() => {
    void load();
  }, [load]);

  if (editingId !== null) {
    return (
      <AdminArticleEditor
        articleId={editingId === "new" ? null : editingId}
        categories={categories}
        onBack={() => setEditingId(null)}
        onSaved={() => void load()}
      />
    );
  }

  const handleTrash = async (id: string) => {
    await adminFetch("/api/admin/articles", {
      method: "PATCH",
      body: JSON.stringify({ id, action: "trash" }),
    });
    void load();
  };

  const handleRestore = async (id: string) => {
    await adminFetch("/api/admin/articles", {
      method: "PATCH",
      body: JSON.stringify({ id, action: "restore" }),
    });
    void load();
  };

  const handlePermanentDelete = async (id: string) => {
    if (!window.confirm("Xóa vĩnh viễn bài viết này? Hành động không thể hoàn tác.")) return;
    await adminFetch(`/api/admin/articles?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    void load();
  };

  const tabs = [
    { key: "all", label: `Tất cả (${counts.all ?? 0})` },
    { key: "published", label: `Đã xuất bản (${counts.published ?? 0})` },
    { key: "draft", label: `Bản nháp (${counts.draft ?? 0})` },
    { key: "scheduled", label: `Hẹn giờ (${counts.scheduled ?? 0})` },
    { key: "hidden", label: `Đang ẩn (${counts.hidden ?? 0})` },
    { key: "trashed", label: `Thùng rác (${counts.trashed ?? 0})` },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold text-[#0F2942]">Bài viết & Cẩm nang SEO</h1>
          <p className="text-[13px] text-slate-600">
            Quản lý bài viết chuẩn SEO, hẹn giờ đăng, tự động 301 khi đổi slug và thùng rác khôi phục.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setEditingId("new")}
          className="cursor-pointer inline-flex items-center gap-1.5 rounded-full bg-[#0F2942] px-4 py-2.5 text-[13px] font-semibold text-white hover:bg-[#173A5E]"
        >
          <Plus className="h-4 w-4 text-[#F5C18A]" aria-hidden="true" />
          <span>Viết bài mới</span>
        </button>
      </div>

      {/* Tabs + Search + Category Filter */}
      <div className="space-y-3 rounded-[20px] border border-slate-200/80 bg-white p-4">
        <div className="flex flex-wrap gap-1.5">
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => {
                setStatus(t.key);
                setPage(1);
              }}
              className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition-colors ${
                status === t.key
                  ? "bg-[#0F2942] text-white"
                  : "bg-[#F5F5F7] text-slate-600 hover:text-[#0F2942]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row">
          <label className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              placeholder="Tìm tiêu đề hoặc slug..."
              className="w-full rounded-full border border-slate-200 bg-[#F5F5F7] py-2 pr-4 pl-9 text-[13px] focus:border-[#0F2942] focus:bg-white focus:outline-none"
            />
          </label>
          <select
            aria-label="Lọc theo danh mục"
            value={categoryId}
            onChange={(e) => {
              setCategoryId(e.target.value);
              setPage(1);
            }}
            className="cursor-pointer rounded-full border border-slate-200 bg-[#F5F5F7] px-4 py-2 text-[13px] text-[#0F2942]"
          >
            <option value="">Tất cả danh mục</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 p-4 text-[13px] text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-[80px] animate-pulse rounded-[18px] bg-slate-200/70" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-[20px] border border-dashed border-slate-300 bg-white p-10 text-center text-[14px] text-slate-500">
          Không có bài viết nào trong mục này.
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((art) => {
            const meta = ARTICLE_STATUS_META[art.status] ?? ARTICLE_STATUS_META.draft;
            const isTrashed = art.status === "trashed" || Boolean(art.deleted_at);
            return (
              <div
                key={art.id}
                className="flex flex-col justify-between gap-3 rounded-[20px] border border-slate-200/80 bg-white p-4 sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <img
                    src={art.image_url}
                    alt={art.cover_alt || art.title}
                    className="h-14 w-20 shrink-0 rounded-xl object-cover bg-slate-100"
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingId(art.id)}
                        className="cursor-pointer truncate text-left text-[15px] font-bold text-[#0F2942] hover:text-[#B4692C]"
                      >
                        {art.title}
                      </button>
                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}>
                        {meta.label}
                      </span>
                    </div>
                    <p className="truncate text-[12px] text-slate-500">
                      /cam-nang/{art.slug} • {art.category}
                      {art.status === "scheduled" && art.scheduled_at
                        ? ` • Hẹn: ${formatDateTimeVi(art.scheduled_at)}`
                        : ` • Cập nhật: ${formatDateTimeVi(art.updated_at)}`}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                  {isTrashed ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleRestore(art.id)}
                        className="cursor-pointer inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1.5 text-[12px] font-semibold text-emerald-700 hover:bg-emerald-100"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Khôi phục</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handlePermanentDelete(art.id)}
                        className="cursor-pointer inline-flex items-center gap-1 rounded-full bg-red-50 px-3 py-1.5 text-[12px] font-semibold text-red-700 hover:bg-red-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Xóa vĩnh viễn</span>
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => setEditingId(art.id)}
                        className="cursor-pointer inline-flex items-center gap-1 rounded-full bg-[#F5F5F7] px-3 py-1.5 text-[12px] font-semibold text-[#0F2942] hover:bg-slate-200"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        <span>Sửa</span>
                      </button>
                      {art.previewUrl && (
                        <a
                          href={art.previewUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-3 py-1.5 text-[12px] font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>Xem</span>
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => handleTrash(art.id)}
                        aria-label="Chuyển vào thùng rác"
                        className="cursor-pointer rounded-full p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-2 text-[13px] text-slate-600">
          <span>
            Trang {page} / {totalPages}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="cursor-pointer rounded-full border border-slate-200 bg-white px-4 py-1.5 font-medium disabled:opacity-40"
            >
              ← Trước
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="cursor-pointer rounded-full border border-slate-200 bg-white px-4 py-1.5 font-medium disabled:opacity-40"
            >
              Sau →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
