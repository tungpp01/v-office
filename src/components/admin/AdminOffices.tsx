import { useCallback, useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Edit3, Eye, EyeOff, Plus, Save, X } from "lucide-react";
import { BUILDING_GRADES, DISTRICTS, OFFICE_TYPES } from "../../types/office";
import { adminFetch, type AdminMedia } from "./adminTypes";
import { AdminMediaLibrary } from "./AdminMedia";

interface DbOffice {
  id: string;
  name: string;
  building: string;
  district: string;
  address: string;
  type: string;
  grade: string;
  price_per_sqm_usd: number;
  service_fee_per_sqm_usd: number;
  min_area_sqm: number;
  max_area_sqm: number;
  available_units: number;
  image_url: string;
  description: string;
  is_visible: boolean;
}

const EMPTY_OFFICE: DbOffice = {
  id: "",
  name: "",
  building: "",
  district: "Cầu Giấy",
  address: "",
  type: "Văn phòng trọn gói",
  grade: "B",
  price_per_sqm_usd: 18,
  service_fee_per_sqm_usd: 0,
  min_area_sqm: 15,
  max_area_sqm: 120,
  available_units: 2,
  image_url:
    "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=85",
  description: "",
  is_visible: true,
};

export function AdminOffices() {
  const [items, setItems] = useState<DbOffice[]>([]);
  const [editing, setEditing] = useState<DbOffice | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [showMedia, setShowMedia] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminFetch<{ ok: true; items: DbOffice[] }>(
        "/api/admin/content?resource=offices"
      );
      setItems(res.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể tải danh sách văn phòng.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleToggleVisible = async (office: DbOffice) => {
    await adminFetch("/api/admin/content?resource=offices", {
      method: "PATCH",
      body: JSON.stringify({ id: office.id, is_visible: !office.is_visible }),
    });
    setItems((prev) =>
      prev.map((o) => (o.id === office.id ? { ...o, is_visible: !o.is_visible } : o))
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || saving) return;
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      await adminFetch("/api/admin/content?resource=offices", {
        method: isNew ? "POST" : "PATCH",
        body: JSON.stringify(editing),
      });
      setEditing(null);
      setNotice(isNew ? "Đã thêm cơ sở văn phòng mới!" : "Đã cập nhật cơ sở văn phòng!");
      void load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể lưu cơ sở văn phòng.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold text-[#0F2942]">Quản lý Cơ sở Văn phòng</h1>
          <p className="text-[13px] text-slate-600">
            Thêm, sửa, ẩn/hiện tòa nhà — lưu xong website công khai và sitemap tự động cập nhật.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setIsNew(true);
            setEditing({ ...EMPTY_OFFICE });
          }}
          className="cursor-pointer inline-flex items-center gap-1.5 rounded-full bg-[#0F2942] px-4 py-2.5 text-[13px] font-semibold text-white hover:bg-[#173A5E]"
        >
          <Plus className="h-4 w-4 text-[#F5C18A]" />
          <span>Thêm cơ sở mới</span>
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 p-3.5 text-[13px] text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {notice && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 text-[13px] text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {editing && (
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-[24px] border border-[#0F2942]/20 bg-white p-5 sm:p-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-bold text-[#0F2942]">
              {isNew ? "Thêm cơ sở văn phòng mới" : `Chỉnh sửa: ${editing.name}`}
            </h2>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="cursor-pointer rounded-full p-1.5 text-slate-400 hover:bg-slate-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label className="block text-[12px] font-semibold text-[#0F2942]">Tên cơ sở *</label>
              <input
                type="text"
                required
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-[#0F2942]">Tên tòa nhà *</label>
              <input
                type="text"
                required
                value={editing.building}
                onChange={(e) => setEditing({ ...editing, building: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-[#0F2942]">Quận</label>
              <select
                value={editing.district}
                onChange={(e) => setEditing({ ...editing, district: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px]"
              >
                {DISTRICTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-[#0F2942]">Loại hình</label>
              <select
                value={editing.type}
                onChange={(e) => setEditing({ ...editing, type: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px]"
              >
                {OFFICE_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[12px] font-semibold text-[#0F2942]">Địa chỉ chi tiết *</label>
              <input
                type="text"
                required
                value={editing.address}
                onChange={(e) => setEditing({ ...editing, address: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-[#0F2942]">Hạng tòa nhà</label>
              <select
                value={editing.grade}
                onChange={(e) => setEditing({ ...editing, grade: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px]"
              >
                {BUILDING_GRADES.map((g) => (
                  <option key={g} value={g}>
                    Hạng {g}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-[#0F2942]">Giá thuê (USD/m²/tháng)</label>
              <input
                type="number"
                min={1}
                step="0.5"
                value={editing.price_per_sqm_usd}
                onChange={(e) =>
                  setEditing({ ...editing, price_per_sqm_usd: Number(e.target.value) })
                }
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-[#0F2942]">Diện tích nhỏ nhất (m²)</label>
              <input
                type="number"
                min={5}
                value={editing.min_area_sqm}
                onChange={(e) => setEditing({ ...editing, min_area_sqm: Number(e.target.value) })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-[#0F2942]">Diện tích lớn nhất (m²)</label>
              <input
                type="number"
                min={10}
                value={editing.max_area_sqm}
                onChange={(e) => setEditing({ ...editing, max_area_sqm: Number(e.target.value) })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[12px] font-semibold text-[#0F2942]">Ảnh đại diện</label>
              <div className="mt-1 flex gap-2">
                <input
                  type="url"
                  required
                  value={editing.image_url}
                  onChange={(e) => setEditing({ ...editing, image_url: e.target.value })}
                  className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-[13px]"
                />
                <button
                  type="button"
                  onClick={() => setShowMedia(true)}
                  className="cursor-pointer rounded-xl bg-[#F5F5F7] px-3.5 py-2 text-[12px] font-semibold text-[#0F2942] hover:bg-slate-200"
                >
                  Chọn ảnh
                </button>
              </div>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[12px] font-semibold text-[#0F2942]">Mô tả chi tiết *</label>
              <textarea
                rows={3}
                required
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px]"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="cursor-pointer rounded-full border border-slate-200 px-4 py-2 text-[13px] font-medium text-slate-600"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={saving}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-full bg-[#0F2942] px-5 py-2 text-[13px] font-semibold text-white hover:bg-[#173A5E]"
            >
              <Save className="h-3.5 w-3.5 text-[#F5C18A]" />
              <span>Lưu cơ sở</span>
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-[78px] animate-pulse rounded-[18px] bg-slate-200/70" />
          ))}
        </div>
      ) : (
        <div className="space-y-2.5">
          {items.map((o) => (
            <div
              key={o.id}
              className="flex flex-col justify-between gap-3 rounded-[20px] border border-slate-200/80 bg-white p-4 sm:flex-row sm:items-center"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <img
                  src={o.image_url}
                  alt={o.name}
                  className="h-14 w-20 shrink-0 rounded-xl object-cover bg-slate-100"
                />
                <div className="min-w-0">
                  <p className="truncate text-[15px] font-bold text-[#0F2942]">{o.name}</p>
                  <p className="truncate text-[12px] text-slate-500">
                    Quận {o.district} • Hạng {o.grade} • ${o.price_per_sqm_usd}/m² • {o.min_area_sqm}–
                    {o.max_area_sqm}m²
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleToggleVisible(o)}
                  className={`cursor-pointer inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[12px] font-semibold ${
                    o.is_visible
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-slate-200 text-slate-600"
                  }`}
                >
                  {o.is_visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                  <span>{o.is_visible ? "Đang hiện" : "Đang ẩn"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsNew(false);
                    setEditing(o);
                  }}
                  className="cursor-pointer inline-flex items-center gap-1 rounded-full bg-[#F5F5F7] px-3 py-1.5 text-[12px] font-semibold text-[#0F2942] hover:bg-slate-200"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  <span>Sửa</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showMedia && editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="max-h-[88vh] w-full max-w-[960px] overflow-y-auto rounded-[28px] bg-[#F5F5F7] p-5">
            <AdminMediaLibrary
              pickerMode
              onSelect={(m: AdminMedia) => {
                setEditing({ ...editing, image_url: m.public_url });
                setShowMedia(false);
              }}
              onClosePicker={() => setShowMedia(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
