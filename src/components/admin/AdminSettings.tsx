import { useCallback, useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Mail, Plus, Send, Trash2 } from "lucide-react";
import { adminFetch, formatDateTimeVi, type AdminRecipient } from "./adminTypes";

export function AdminSettings() {
  const [items, setItems] = useState<AdminRecipient[]>([]);
  const [email, setEmail] = useState("");
  const [label, setLabel] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testingId, setTestingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminFetch<{ ok: true; items: AdminRecipient[] }>("/api/admin/recipients");
      setItems(res.items);
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Không thể tải danh sách email nhận thông báo.",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || saving) return;
    setSaving(true);
    setFeedback(null);
    try {
      const res = await adminFetch<{ ok: true; item: AdminRecipient }>("/api/admin/recipients", {
        method: "POST",
        body: JSON.stringify({ email: email.trim(), label: label.trim() }),
      });
      if (res.item) setItems((prev) => [...prev, res.item]);
      setEmail("");
      setLabel("");
      setFeedback({ type: "ok", text: "Đã thêm email nhận thông báo thành công." });
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Không thể thêm email.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (item: AdminRecipient) => {
    try {
      await adminFetch("/api/admin/recipients", {
        method: "PATCH",
        body: JSON.stringify({ id: item.id, is_enabled: !item.is_enabled }),
      });
      setItems((prev) =>
        prev.map((r) => (r.id === item.id ? { ...r, is_enabled: !r.is_enabled } : r))
      );
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Không thể đổi trạng thái.",
      });
    }
  };

  const handleTestEmail = async (item: AdminRecipient) => {
    setTestingId(item.id);
    setFeedback(null);
    try {
      const res = await adminFetch<{ ok: true; sentAt: string }>("/api/admin/recipients", {
        method: "POST",
        body: JSON.stringify({ action: "test", id: item.id, email: item.email }),
      });
      setItems((prev) =>
        prev.map((r) => (r.id === item.id ? { ...r, last_test_sent_at: res.sentAt } : r))
      );
      setFeedback({ type: "ok", text: `Đã gửi email thử tới ${item.email} thành công!` });
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Gửi email thử thất bại.",
      });
    } finally {
      setTestingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await adminFetch(`/api/admin/recipients?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      setItems((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Không thể xóa email.",
      });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[22px] font-bold text-[#0F2942]">Cài đặt Email nhận thông báo Lead</h1>
        <p className="text-[13px] text-slate-600">
          Quản lý nhiều email nhận thông báo tự động khi có khách gửi yêu cầu báo giá hoặc đặt lịch
          xem văn phòng.
        </p>
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-2xl border p-3.5 text-[13px] ${
            feedback.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {feedback.type === "ok" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <form
        onSubmit={handleAdd}
        className="grid grid-cols-1 gap-3 rounded-[20px] border border-slate-200/80 bg-white p-5 sm:grid-cols-[1.2fr_1fr_auto]"
      >
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Nhập email nhận thông báo (vd: sale@voffice.vn)"
          className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-[14px] focus:border-[#0F2942] focus:outline-none"
        />
        <input
          type="text"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder="Ghi chú (vd: Trưởng nhóm kinh doanh)"
          className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-[14px] focus:border-[#0F2942] focus:outline-none"
        />
        <button
          type="submit"
          disabled={saving}
          className="cursor-pointer inline-flex items-center justify-center gap-1.5 rounded-full bg-[#0F2942] px-5 py-2.5 text-[13px] font-semibold text-white hover:bg-[#173A5E] disabled:opacity-60"
        >
          <Plus className="h-4 w-4 text-[#F5C18A]" aria-hidden="true" />
          <span>Thêm email</span>
        </button>
      </form>

      {loading ? (
        <div className="h-[140px] animate-pulse rounded-[20px] bg-slate-200/70" />
      ) : items.length === 0 ? (
        <div className="rounded-[20px] border border-dashed border-slate-300 bg-white p-8 text-center text-[14px] text-slate-500">
          Chưa có email nào trong danh sách. Hệ thống sẽ dùng biến môi trường dự phòng.
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-3 rounded-[20px] border border-slate-200/80 bg-white p-4 sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0F2942]/8 text-[#0F2942]">
                  <Mail className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[14px] font-bold text-[#0F2942]">{item.email}</p>
                  <p className="text-[12px] text-slate-500">
                    {item.label || "Người nhận thông báo"} • Thử gần nhất:{" "}
                    {formatDateTimeVi(item.last_test_sent_at)}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleToggle(item)}
                  className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition-colors ${
                    item.is_enabled
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-slate-200 text-slate-600"
                  }`}
                >
                  {item.is_enabled ? "Đang bật" : "Đang tắt"}
                </button>

                <button
                  type="button"
                  disabled={testingId === item.id}
                  onClick={() => handleTestEmail(item)}
                  className="cursor-pointer inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-[12px] font-semibold text-[#0F2942] hover:bg-slate-50 disabled:opacity-50"
                >
                  {testingId === item.id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Send className="h-3.5 w-3.5 text-[#B4692C]" aria-hidden="true" />
                  )}
                  <span>Gửi thử</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  aria-label={`Xóa ${item.email}`}
                  className="cursor-pointer rounded-full p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
