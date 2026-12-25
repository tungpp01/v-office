import { useCallback, useEffect, useState } from "react";
import { AlertCircle, Plus, Trash2 } from "lucide-react";
import { adminFetch, type AdminCategory } from "./adminTypes";

export function AdminCategories() {
  const [items, setItems] = useState<AdminCategory[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminFetch<{ ok: true; items: AdminCategory[] }>(
        "/api/admin/content?resource=categories"
      );
      setItems(res.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể tải danh mục.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setError(null);
    try {
      await adminFetch("/api/admin/content?resource=categories", {
        method: "POST",
        body: JSON.stringify({ name: name.trim(), description: description.trim() }),
      });
      setName("");
      setDescription("");
      void load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể thêm danh mục.");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await adminFetch(`/api/admin/content?resource=categories&id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      setItems((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể xóa danh mục.");
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[22px] font-bold text-[#0F2942]">Danh mục bài viết</h1>
        <p className="text-[13px] text-slate-600">Phân loại bài viết cẩm nang và tối ưu cấu trúc SEO.</p>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 p-3.5 text-[13px] text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form
        onSubmit={handleAdd}
        className="grid grid-cols-1 gap-3 rounded-[20px] border border-slate-200/80 bg-white p-5 sm:grid-cols-[1fr_1.4fr_auto]"
      >
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Tên danh mục (vd: Pháp lý doanh nghiệp)"
          className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-[14px] focus:border-[#0F2942] focus:outline-none"
        />
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Mô tả ngắn..."
          className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-[14px] focus:border-[#0F2942] focus:outline-none"
        />
        <button
          type="submit"
          className="cursor-pointer inline-flex items-center justify-center gap-1.5 rounded-full bg-[#0F2942] px-5 py-2.5 text-[13px] font-semibold text-white hover:bg-[#173A5E]"
        >
          <Plus className="h-4 w-4 text-[#F5C18A]" />
          <span>Thêm danh mục</span>
        </button>
      </form>

      {loading ? (
        <div className="h-[140px] animate-pulse rounded-[20px] bg-slate-200/70" />
      ) : (
        <div className="space-y-2.5">
          {items.map((c) => (
            <div
              key={c.id}
              className="flex items-center justify-between gap-3 rounded-[18px] border border-slate-200/80 bg-white p-4"
            >
              <div>
                <p className="text-[14px] font-bold text-[#0F2942]">
                  {c.name}{" "}
                  <span className="font-mono text-[12px] font-normal text-slate-400">/{c.slug}</span>
                </p>
                {c.description && <p className="text-[12px] text-slate-500">{c.description}</p>}
              </div>
              <button
                type="button"
                onClick={() => handleDelete(c.id)}
                aria-label={`Xóa danh mục ${c.name}`}
                className="cursor-pointer rounded-full p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
