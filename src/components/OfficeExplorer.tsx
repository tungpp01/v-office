import { ArrowUpRight, CheckCircle2, MapPin, RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import {
  BUILDING_GRADES,
  DISTRICTS,
  OFFICE_TYPES,
  type BuildingGrade,
  type OfficeListing,
  type OfficeType,
} from "../types/office";
import { estimateMonthlyCost, type OfficeFilterCriteria } from "../lib/officeUtils";
import { getBuildingPath } from "../lib/seoRoutes";
import { ScrollReveal3D } from "./ScrollReveal3D";

interface OfficeExplorerProps {
  offices: OfficeListing[];
  criteria: OfficeFilterCriteria;
  onChangeCriteria: (next: OfficeFilterCriteria) => void;
  onResetFilters: () => void;
  onSelectOffice: (office: OfficeListing) => void;
  onBookOffice: (office: OfficeListing) => void;
  onNavigate?: (path: string) => void;
}

export function OfficeExplorer({
  offices,
  criteria,
  onChangeCriteria,
  onResetFilters,
  onSelectOffice,
  onBookOffice,
  onNavigate,
}: OfficeExplorerProps) {
  const hasActiveFilter =
    criteria.query.trim() !== "" ||
    criteria.district !== "Tất cả" ||
    criteria.type !== "Tất cả" ||
    criteria.grade !== "Tất cả";

  return (
    <section id="khong-gian" className="bg-white py-20 text-[#0F172A] sm:py-24">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <ScrollReveal3D>
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-[12px] font-semibold tracking-[0.2em] text-[#B4692C] uppercase">
              Danh mục 10 cơ sở Hà Nội
            </p>
            <h2 className="font-editorial mt-2 text-[34px] leading-[1.1] font-semibold tracking-[-0.02em] text-[#0F2942] sm:text-[44px]">
              Chọn không gian <span className="italic font-medium text-[#B4692C]">phù hợp nhất.</span>
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-[14px] text-[#6E6E73]">
              Hiển thị <strong className="font-semibold text-[#1D1D1F]">{offices.length}</strong>{" "}
              tòa nhà
            </span>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={onResetFilters}
                className="cursor-pointer inline-flex items-center gap-1.5 rounded-full border border-black/10 px-3.5 py-1.5 text-[13px] font-medium text-[#1D1D1F] transition-colors hover:bg-[#F5F5F7]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Đặt lại</span>
              </button>
            )}
          </div>
        </div>

        {/* Filter Bar */}
        <div className="mt-8 rounded-[28px] border border-slate-200/80 bg-[#F5F5F7] p-4 sm:p-5">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
            <label className="relative flex items-center">
              <Search
                className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#6E6E73]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={criteria.query}
                onChange={(e) => onChangeCriteria({ ...criteria, query: e.target.value })}
                placeholder="Tìm tên tòa nhà, tuyến phố (vd: Duy Tân, Khuất Duy Tiến, Đội Cấn)..."
                className="w-full rounded-2xl border border-black/[0.08] bg-white py-2.5 pr-4 pl-10 text-[14px] text-[#1D1D1F] placeholder:text-[#86868B] focus:border-[#0071E3] focus:outline-none focus:ring-2 focus:ring-[#0071E3]/20"
              />
            </label>

            <select
              aria-label="Lọc theo loại hình văn phòng"
              value={criteria.type}
              onChange={(e) =>
                onChangeCriteria({ ...criteria, type: e.target.value as OfficeType | "Tất cả" })
              }
              className="cursor-pointer rounded-2xl border border-black/[0.08] bg-white px-4 py-2.5 text-[14px] text-[#1D1D1F] focus:border-[#0071E3] focus:outline-none focus:ring-2 focus:ring-[#0071E3]/20"
            >
              <option value="Tất cả">Tất cả loại hình</option>
              {OFFICE_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>

            <select
              aria-label="Lọc theo hạng tòa nhà"
              value={criteria.grade}
              onChange={(e) =>
                onChangeCriteria({ ...criteria, grade: e.target.value as BuildingGrade | "Tất cả" })
              }
              className="cursor-pointer rounded-2xl border border-black/[0.08] bg-white px-4 py-2.5 text-[14px] text-[#1D1D1F] focus:border-[#0071E3] focus:outline-none focus:ring-2 focus:ring-[#0071E3]/20"
            >
              <option value="Tất cả">Mọi hạng (A / B / C)</option>
              {BUILDING_GRADES.map((g) => (
                <option key={g} value={g}>
                  Tòa nhà Hạng {g}
                </option>
              ))}
            </select>

            <div className="relative flex items-center">
              <SlidersHorizontal
                className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#6E6E73]"
                aria-hidden="true"
              />
              <select
                aria-label="Sắp xếp danh sách"
                value={criteria.sortBy}
                onChange={(e) =>
                  onChangeCriteria({
                    ...criteria,
                    sortBy: e.target.value as OfficeFilterCriteria["sortBy"],
                  })
                }
                className="cursor-pointer w-full rounded-2xl border border-black/[0.08] bg-white py-2.5 pr-4 pl-10 text-[14px] text-[#1D1D1F] focus:border-[#0071E3] focus:outline-none focus:ring-2 focus:ring-[#0071E3]/20"
              >
                <option value="featured">Nổi bật nhất</option>
                <option value="price-asc">Giá thuê: Thấp đến cao</option>
                <option value="price-desc">Giá thuê: Cao đến thấp</option>
              </select>
            </div>
          </div>

          {/* District Pills */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {(["Tất cả", ...DISTRICTS] as const).map((d) => {
              const active = criteria.district === d;
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => onChangeCriteria({ ...criteria, district: d })}
                  className={`cursor-pointer rounded-full px-4 py-1.5 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B4692C] ${
                    active
                      ? "bg-[#0F2942] text-white shadow-sm"
                      : "bg-white text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {d === "Tất cả" ? "Tất cả quận" : d}
                </button>
              );
            })}
          </div>
        </div>

        {/* Listing Grid or Empty State */}
        {offices.length === 0 ? (
          <div className="mt-12 rounded-[24px] border border-dashed border-black/15 bg-[#F5F5F7]/70 px-6 py-16 text-center">
            <p className="text-[20px] font-semibold text-[#1D1D1F]">
              Chưa tìm thấy tòa nhà khớp với bộ lọc hiện tại
            </p>
            <p className="mx-auto mt-2 max-w-[440px] text-[15px] text-[#6E6E73]">
              Thử bỏ bớt điều kiện lọc hoặc đặt lại để xem toàn bộ danh sách văn phòng còn trống
              tại Hà Nội.
            </p>
            <button
              type="button"
              onClick={onResetFilters}
              className="cursor-pointer mt-6 inline-flex items-center gap-2 rounded-full bg-[#0F2942] px-6 py-2.5 text-[14px] font-medium text-white transition-colors hover:bg-[#173A5E]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Đặt lại bộ lọc</span>
            </button>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {offices.map((office) => (
              <article
                key={office.id}
                className="luxury-card-light group flex flex-col overflow-hidden"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-[#E8E8ED]">
                  <img
                    src={office.imageUrl}
                    alt={office.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    loading="lazy"
                  />
                  <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
                    <span className="rounded-full bg-black/70 px-3 py-1 text-[12px] font-medium text-white backdrop-blur-md">
                      Hạng {office.grade}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#DCFCE7]/95 px-2.5 py-1 text-[11px] font-semibold text-[#15803D]">
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      <span>Còn {office.availableUnits} sàn</span>
                    </span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-center justify-between gap-2 text-[12px] font-medium text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#B4692C]" aria-hidden="true" />
                      <span>Quận {office.district}</span>
                    </span>
                    <span>{office.type}</span>
                  </div>

                  <h3 className="mt-2.5 text-[19px] leading-snug font-semibold tracking-[-0.015em] text-[#0F2942]">
                    <a
                      href={getBuildingPath(office.id)}
                      onClick={(e) => {
                        if (onNavigate) {
                          e.preventDefault();
                          onNavigate(getBuildingPath(office.id));
                        }
                      }}
                      className="transition-colors hover:text-[#B4692C]"
                    >
                      {office.name}
                    </a>
                  </h3>
                  <p className="mt-1 text-[13px] text-slate-500 line-clamp-1">{office.address}</p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {office.highlights.slice(0, 2).map((h) => (
                      <span
                        key={h}
                        className="rounded-full bg-[#F5F5F7] px-2.5 py-1 text-[12px] text-slate-700"
                      >
                        {h}
                      </span>
                    ))}
                  </div>

                  <div className="mt-6 flex items-end justify-between border-t border-slate-100 pt-4">
                    <div>
                      <span className="block text-[11px] text-slate-500">Giá thuê từ</span>
                      <p className="text-[22px] font-semibold tracking-tight text-[#0F2942]">
                        ${office.pricePerSqmUsd}
                        <span className="text-[13px] font-normal text-slate-500">/m²/tháng</span>
                      </p>
                      <p className="mt-0.5 text-[12px] font-medium text-[#B4692C]">
                        ≈{" "}
                        {(
                          Math.round(
                            (estimateMonthlyCost(office, office.minAreaSqm).totalMonthlyVnd /
                              1_000_000) *
                              10
                          ) / 10
                        ).toLocaleString("vi-VN")}{" "}
                        tr/tháng
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="block text-[11px] text-slate-500">Diện tích trống</span>
                      <p className="text-[13px] font-semibold text-[#0F2942]">
                        {office.minAreaSqm} – {office.maxAreaSqm} m²
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => onSelectOffice(office)}
                      className="cursor-pointer inline-flex items-center justify-center gap-1 rounded-full border border-slate-200 bg-white px-4 py-2 text-[13px] font-medium text-[#0F2942] transition-colors hover:bg-[#F5F5F7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2942]"
                    >
                      <span>Chi tiết & Tính phí</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onBookOffice(office)}
                      className="cursor-pointer inline-flex items-center justify-center gap-1 rounded-full bg-[#0F2942] px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[#173A5E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B4692C]"
                    >
                      <span>Đặt lịch</span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-[#F5C18A]" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
        </ScrollReveal3D>
      </div>
    </section>
  );
}
