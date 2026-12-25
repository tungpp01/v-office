import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowUpRight,
  Building2,
  FileText,
  Inbox,
  Plus,
  RefreshCw,
  TrendingUp,
} from "lucide-react";
import {
  adminFetch,
  ARTICLE_STATUS_META,
  formatDateTimeVi,
  LEAD_STATUS_META,
  type AdminArticle,
  type AdminLead,
  type AdminSection,
} from "./adminTypes";

interface DashboardPayload {
  ok: true;
  kpis: {
    newLeads: number;
    monthLeads: number;
    publishedArticles: number;
    visibleOffices: number;
    totalOffices: number;
  };
  leadsByDay: { date: string; label: string; count: number }[];
  leadsBySource: { source: string; count: number }[];
  recentLeads: Pick<
    AdminLead,
    "id" | "reference_code" | "full_name" | "phone" | "office_name" | "status" | "created_at"
  >[];
  recentArticles: Pick<
    AdminArticle,
    "id" | "slug" | "title" | "status" | "updated_at" | "published_at"
  >[];
}

interface AdminDashboardProps {
  onNavigateSection: (section: AdminSection) => void;
  onCreateArticle: () => void;
  onEditArticle: (id: string) => void;
}

export function AdminDashboard({
  onNavigateSection,
  onCreateArticle,
  onEditArticle,
}: AdminDashboardProps) {
  const [days, setDays] = useState<14 | 30>(14);
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminFetch<DashboardPayload>(`/api/admin/dashboard?days=${days}`);
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể tải dữ liệu tổng quan.");
    } finally {
      setLoading(false);
    }
  }, [days]);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading && !data) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-[112px] animate-pulse rounded-[20px] bg-slate-200/70" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <div className="h-[260px] animate-pulse rounded-[20px] bg-slate-200/70 lg:col-span-2" />
          <div className="h-[260px] animate-pulse rounded-[20px] bg-slate-200/70" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-[20px] border border-red-200 bg-white p-6 text-center">
        <AlertCircle className="mx-auto h-8 w-8 text-red-500" aria-hidden="true" />
        <p className="mt-2 text-[15px] font-semibold text-[#0F2942]">Không thể tải dữ liệu tổng quan</p>
        <p className="mt-1 text-[13px] text-slate-600">{error}</p>
        <button
          type="button"
          onClick={load}
          className="cursor-pointer mt-4 inline-flex items-center gap-2 rounded-full bg-[#0F2942] px-5 py-2 text-[13px] font-semibold text-white hover:bg-[#173A5E]"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Thử lại</span>
        </button>
      </div>
    );
  }

  if (!data) return null;

  const maxDayCount = Math.max(1, ...data.leadsByDay.map((d) => d.count));
  const maxSourceCount = Math.max(1, ...data.leadsBySource.map((s) => s.count));

  // Build SVG polyline points for Area/Line Chart
  const chartW = 560;
  const chartH = 180;
  const padX = 18;
  const padY = 18;
  const stepX =
    data.leadsByDay.length > 1
      ? (chartW - padX * 2) / (data.leadsByDay.length - 1)
      : chartW - padX * 2;
  const points = data.leadsByDay.map((d, i) => {
    const x = padX + i * stepX;
    const y = chartH - padY - (d.count / maxDayCount) * (chartH - padY * 2);
    return { x, y, ...d };
  });
  const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x} ${chartH - padY} L ${points[0].x} ${
          chartH - padY
        } Z`
      : "";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight text-[#0F2942] sm:text-[26px]">
            Tổng quan hệ thống
          </h1>
          <p className="text-[13px] text-slate-600">
            Dữ liệu thực tế từ cơ sở dữ liệu V-Office (lượt xem website sẽ bổ sung ở GĐ4).
          </p>
        </div>
        <button
          type="button"
          onClick={onCreateArticle}
          className="cursor-pointer inline-flex items-center gap-1.5 rounded-full bg-[#0F2942] px-4 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-[#173A5E]"
        >
          <Plus className="h-4 w-4 text-[#F5C18A]" aria-hidden="true" />
          <span>Viết bài mới</span>
        </button>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => onNavigateSection("leads")}
          className="cursor-pointer rounded-[20px] border border-slate-200/80 bg-white p-5 text-left transition-colors hover:border-[#B4692C]/50"
        >
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-semibold text-slate-500">Lead mới</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <Inbox className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 text-[30px] font-bold text-[#0F2942]">{data.kpis.newLeads}</p>
          <p className="mt-1 text-[12px] text-slate-500">Chờ sale liên hệ</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateSection("leads")}
          className="cursor-pointer rounded-[20px] border border-slate-200/80 bg-white p-5 text-left transition-colors hover:border-[#0F2942]/40"
        >
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-semibold text-slate-500">Lead tháng này</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-100 text-sky-700">
              <TrendingUp className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 text-[30px] font-bold text-[#0F2942]">{data.kpis.monthLeads}</p>
          <p className="mt-1 text-[12px] text-slate-500">Không tính spam</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateSection("articles")}
          className="cursor-pointer rounded-[20px] border border-slate-200/80 bg-white p-5 text-left transition-colors hover:border-[#0F2942]/40"
        >
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-semibold text-slate-500">Bài đã đăng</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <FileText className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 text-[30px] font-bold text-[#0F2942]">{data.kpis.publishedArticles}</p>
          <p className="mt-1 text-[12px] text-slate-500">Đang hiển thị công khai</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateSection("offices")}
          className="cursor-pointer rounded-[20px] border border-slate-200/80 bg-white p-5 text-left transition-colors hover:border-[#0F2942]/40"
        >
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-semibold text-slate-500">Cơ sở đang hiện</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F2942]/10 text-[#0F2942]">
              <Building2 className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 text-[30px] font-bold text-[#0F2942]">
            {data.kpis.visibleOffices}
            <span className="text-[15px] font-normal text-slate-400">/{data.kpis.totalOffices}</span>
          </p>
          <p className="mt-1 text-[12px] text-slate-500">Tòa nhà tại Hà Nội</p>
        </button>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Leads by Day Line/Area Chart */}
        <div className="rounded-[20px] border border-slate-200/80 bg-white p-5 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-[15px] font-bold text-[#0F2942]">Biểu đồ Lead theo ngày</h2>
              <p className="text-[12px] text-slate-500">Yêu cầu báo giá & đặt lịch thực tế</p>
            </div>
            <div className="inline-flex rounded-full bg-[#F5F5F7] p-1 text-[12px]">
              {([14, 30] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDays(d)}
                  className={`cursor-pointer rounded-full px-3 py-1 font-medium transition-colors ${
                    days === d ? "bg-[#0F2942] text-white" : "text-slate-600 hover:text-[#0F2942]"
                  }`}
                >
                  {d} ngày
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 overflow-x-auto">
            <svg
              viewBox={`0 0 ${chartW} ${chartH + 24}`}
              className="h-[210px] w-full min-w-[420px]"
              role="img"
              aria-label={`Biểu đồ lead theo ngày trong ${days} ngày gần nhất`}
            >
              <defs>
                <linearGradient id="vofficeLeadFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0F2942" stopOpacity="0.24" />
                  <stop offset="100%" stopColor="#0F2942" stopOpacity="0.01" />
                </linearGradient>
              </defs>
              {[0, 0.5, 1].map((ratio) => {
                const y = chartH - padY - ratio * (chartH - padY * 2);
                return (
                  <line
                    key={ratio}
                    x1={padX}
                    y1={y}
                    x2={chartW - padX}
                    y2={y}
                    stroke="#E2E8F0"
                    strokeDasharray="4 4"
                  />
                );
              })}
              {areaPath && <path d={areaPath} fill="url(#vofficeLeadFill)" />}
              {linePath && (
                <path
                  d={linePath}
                  fill="none"
                  stroke="#0F2942"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}
              {points.map((p, idx) => {
                const showLabel =
                  days === 14 ? idx % 2 === 0 || idx === points.length - 1 : idx % 5 === 0 || idx === points.length - 1;
                return (
                  <g key={p.date}>
                    <circle cx={p.x} cy={p.y} r="3.5" fill="#B4692C" stroke="#ffffff" strokeWidth="1.5">
                      <title>{`${p.label}: ${p.count} lead`}</title>
                    </circle>
                    {showLabel && (
                      <text
                        x={p.x}
                        y={chartH + 14}
                        textAnchor="middle"
                        fontSize="10"
                        fill="#64748B"
                      >
                        {p.label}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Leads by Source Horizontal Bar Chart */}
        <div className="rounded-[20px] border border-slate-200/80 bg-white p-5">
          <h2 className="text-[15px] font-bold text-[#0F2942]">Lead theo nguồn</h2>
          <p className="text-[12px] text-slate-500">Phân loại theo UTM, gclid & referrer</p>

          {data.leadsBySource.length === 0 ? (
            <div className="mt-10 text-center text-[13px] text-slate-500">
              Chưa có lead nào được ghi nhận.
            </div>
          ) : (
            <div className="mt-5 space-y-3.5">
              {data.leadsBySource.slice(0, 6).map((row) => (
                <div key={row.source}>
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="font-medium text-[#0F2942]">{row.source}</span>
                    <span className="font-semibold text-slate-700">{row.count}</span>
                  </div>
                  <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-[#B4692C]"
                      style={{ width: `${Math.max(8, (row.count / maxSourceCount) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Tables: Latest Leads + Recent Articles */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-[20px] border border-slate-200/80 bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-bold text-[#0F2942]">Lead mới nhất</h2>
            <button
              type="button"
              onClick={() => onNavigateSection("leads")}
              className="cursor-pointer inline-flex items-center gap-1 text-[12px] font-semibold text-[#B4692C] hover:underline"
            >
              <span>Xem tất cả</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {data.recentLeads.length === 0 ? (
            <p className="mt-6 text-center text-[13px] text-slate-500">Chưa có yêu cầu báo giá nào.</p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100">
              {data.recentLeads.map((lead) => {
                const meta = LEAD_STATUS_META[lead.status] ?? LEAD_STATUS_META.new;
                return (
                  <li key={lead.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-[14px] font-semibold text-[#0F2942]">
                        {lead.full_name}{" "}
                        <span className="font-normal text-slate-500">· {lead.phone}</span>
                      </p>
                      <p className="truncate text-[12px] text-slate-500">
                        {lead.office_name} • {formatDateTimeVi(lead.created_at)}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}
                    >
                      {meta.label}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="rounded-[20px] border border-slate-200/80 bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-bold text-[#0F2942]">Bài viết gần đây</h2>
            <button
              type="button"
              onClick={() => onNavigateSection("articles")}
              className="cursor-pointer inline-flex items-center gap-1 text-[12px] font-semibold text-[#B4692C] hover:underline"
            >
              <span>Quản lý bài</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {data.recentArticles.length === 0 ? (
            <p className="mt-6 text-center text-[13px] text-slate-500">Chưa có bài viết nào.</p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100">
              {data.recentArticles.map((art) => {
                const meta = ARTICLE_STATUS_META[art.status] ?? ARTICLE_STATUS_META.draft;
                return (
                  <li key={art.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => onEditArticle(art.id)}
                        className="cursor-pointer block truncate text-left text-[14px] font-semibold text-[#0F2942] hover:text-[#B4692C]"
                      >
                        {art.title}
                      </button>
                      <p className="truncate text-[12px] text-slate-500">/cam-nang/{art.slug}</p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}
                    >
                      {meta.label}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
