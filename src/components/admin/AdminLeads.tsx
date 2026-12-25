import { useCallback, useEffect, useState } from "react";
import { AlertCircle, Mail, Phone, RefreshCw, Search } from "lucide-react";
import {
  adminFetch,
  formatDateTimeVi,
  LEAD_STATUS_META,
  type AdminLead,
} from "./adminTypes";

const STATUS_TABS: { key: "all" | AdminLead["status"]; label: string }[] = [
  { key: "all", label: "Tất cả" },
  { key: "new", label: "Mới" },
  { key: "contacted", label: "Đã liên hệ" },
  { key: "scheduled", label: "Đã hẹn xem" },
  { key: "closed", label: "Đã chốt" },
  { key: "spam", label: "Spam" },
];

export function AdminLeads({ globalSearch = "" }: { globalSearch?: string }) {
  const [status, setStatus] = useState<"all" | AdminLead["status"]>("all");
  const [q, setQ] = useState(globalSearch);
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<AdminLead[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    if (globalSearch) setQ(globalSearch);
  }, [globalSearch]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        status,
        q,
        page: String(page),
        pageSize: "15",
      });
      const res = await adminFetch<{
        ok: true;
        items: AdminLead[];
        total: number;
        totalPages: number;
      }>(`/api/admin/leads?${params.toString()}`);
      setItems(res.items);
      setTotal(res.total);
      setTotalPages(res.totalPages);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể tải danh sách khách hàng.");
    } finally {
      setLoading(false);
    }
  }, [status, q, page]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleStatusChange = async (id: string, nextStatus: AdminLead["status"]) => {
    setUpdatingId(id);
    try {
      await adminFetch("/api/admin/leads", {
        method: "PATCH",
        body: JSON.stringify({ id, status: nextStatus }),
      });
      setItems((prev) => prev.map((l) => (l.id === id ? { ...l, status: nextStatus } : l)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Cập nhật trạng thái thất bại.");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold text-[#0F2942]">Khách hàng & Yêu cầu báo giá</h1>
          <p className="text-[13px] text-slate-600">
            Tổng {total} yêu cầu — theo dõi trạng thái xử lý và nguồn chiến dịch Google Ads.
          </p>
        </div>
        <button
          type="button"
          onClick={load}
          className="cursor-pointer inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-[13px] font-medium text-[#0F2942] hover:bg-slate-50"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Làm mới</span>
        </button>
      </div>

      {/* Filters */}
      <div className="rounded-[20px] border border-slate-200/80 bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {STATUS_TABS.map((t) => (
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

          <label className="relative w-full sm:w-[280px]">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              placeholder="Tìm tên, SĐT, mã, chiến dịch..."
              className="w-full rounded-full border border-slate-200 bg-[#F5F5F7] py-2 pr-3.5 pl-9 text-[13px] focus:border-[#0F2942] focus:bg-white focus:outline-none"
            />
          </label>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 p-4 text-[13px] text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-[84px] animate-pulse rounded-[18px] bg-slate-200/70" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-[20px] border border-dashed border-slate-300 bg-white p-10 text-center text-[14px] text-slate-500">
          Không tìm thấy yêu cầu khách hàng nào khớp với bộ lọc hiện tại.
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((lead) => {
            const meta = LEAD_STATUS_META[lead.status] ?? LEAD_STATUS_META.new;
            const hasAds = Boolean(lead.gclid || lead.utm_source);
            return (
              <div
                key={lead.id}
                className="rounded-[20px] border border-slate-200/80 bg-white p-4 sm:p-5"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-700">
                        {lead.reference_code}
                      </span>
                      <span className="text-[15px] font-bold text-[#0F2942]">{lead.full_name}</span>
                      {hasAds && (
                        <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#B4692C]">
                          Ads: {lead.utm_source || "google"}
                          {lead.utm_campaign ? ` / ${lead.utm_campaign}` : ""}
                        </span>
                      )}
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}
                      >
                        {meta.label}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-slate-600">
                      <a
                        href={`tel:${lead.phone}`}
                        className="inline-flex items-center gap-1 font-semibold text-[#B4692C] hover:underline"
                      >
                        <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{lead.phone}</span>
                      </a>
                      <a
                        href={`mailto:${lead.email}`}
                        className="inline-flex items-center gap-1 hover:text-[#0F2942]"
                      >
                        <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{lead.email}</span>
                      </a>
                      <span>
                        Cơ sở: <strong className="text-[#0F2942]">{lead.office_name}</strong>
                      </span>
                      <span>Ngày xem: {lead.preferred_date}</span>
                    </div>

                    {lead.note && (
                      <p className="text-[13px] text-slate-600">Ghi chú: {lead.note}</p>
                    )}

                    <p className="text-[11px] text-slate-400">
                      Gửi lúc {formatDateTimeVi(lead.created_at)} • Email thông báo:{" "}
                      <strong>{lead.email_status}</strong>
                      {lead.landing_page ? ` • Trang: ${lead.landing_page}` : ""}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <select
                      aria-label={`Đổi trạng thái cho ${lead.full_name}`}
                      value={lead.status}
                      disabled={updatingId === lead.id}
                      onChange={(e) =>
                        handleStatusChange(lead.id, e.target.value as AdminLead["status"])
                      }
                      className="cursor-pointer rounded-xl border border-slate-200 bg-[#F5F5F7] px-3 py-2 text-[13px] font-semibold text-[#0F2942] focus:border-[#0F2942] focus:outline-none"
                    >
                      <option value="new">Mới</option>
                      <option value="contacted">Đã liên hệ</option>
                      <option value="scheduled">Đã hẹn xem</option>
                      <option value="closed">Đã chốt</option>
                      <option value="spam">Spam</option>
                    </select>
                  </div>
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
