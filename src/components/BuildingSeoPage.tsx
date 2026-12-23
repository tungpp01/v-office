import { useEffect, useState } from "react";
import { ArrowLeft, Calculator, CalendarCheck, Check, MapPin } from "lucide-react";
import { HANOI_OFFICES } from "../data/offices";
import type { OfficeListing } from "../types/office";
import { estimateMonthlyCost, formatVnd } from "../lib/officeUtils";
import { getBuildingPath, getDistrictPath } from "../lib/seoRoutes";

interface BuildingSeoPageProps {
  office: OfficeListing;
  onNavigate: (path: string) => void;
  onBookOffice: (office: OfficeListing) => void;
}

export function BuildingSeoPage({ office, onNavigate, onBookOffice }: BuildingSeoPageProps) {
  const [areaInput, setAreaInput] = useState(String(office.minAreaSqm));

  useEffect(() => {
    setAreaInput(String(office.minAreaSqm));
  }, [office.id, office.minAreaSqm]);

  const estimate = estimateMonthlyCost(office, Number(areaInput));
  const districtHref = getDistrictPath(office.district);
  const related = HANOI_OFFICES.filter((o) => o.id !== office.id).slice(0, 3);

  return (
    <div className="bg-[#0D0907] pt-[88px] text-[#FAF5F0]">
      <section className="mx-auto max-w-[1200px] px-5 pt-8 pb-14 sm:px-8">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-[13px] text-[#A8998E]">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate("/");
            }}
            className="inline-flex items-center gap-1 hover:text-[#F2C9A5]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Trang chủ</span>
          </a>
          <span>/</span>
          <a
            href={districtHref}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(districtHref);
            }}
            className="hover:text-[#F2C9A5]"
          >
            Quận {office.district}
          </a>
          <span>/</span>
          <span className="text-[#F2C9A5]">{office.building}</span>
        </nav>

        <div className="mt-6 flex flex-wrap items-center gap-2 text-[12px]">
          <span className="rounded-full border border-[#F2C9A5]/30 px-3 py-1 text-[#F2C9A5]">
            Tòa nhà Hạng {office.grade}
          </span>
          <span className="rounded-full bg-white/10 px-3 py-1 text-white/85">{office.type}</span>
        </div>

        <h1 className="font-editorial mt-3 text-[34px] leading-[1.1] font-semibold text-[#FAF5F0] sm:text-[50px]">
          {office.name}
        </h1>
        <p className="mt-3 inline-flex items-center gap-2 text-[15px] text-[#B8A99D]">
          <MapPin className="h-4 w-4 text-[#F2C9A5]" aria-hidden="true" />
          <span>{office.address}</span>
        </p>

        <div className="mt-8 overflow-hidden rounded-[28px] border border-[#F2C9A5]/15">
          <img
            src={office.imageUrl}
            alt={office.name}
            className="h-[280px] w-full object-cover sm:h-[420px]"
          />
        </div>
      </section>

      <section className="bg-[#FBF7F4] py-16 text-[#1F1510]">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.3fr_1fr]">
            <div className="rounded-[24px] border border-[#1F1510]/8 bg-white p-7 sm:p-9">
              <h2 className="font-editorial text-[26px] font-semibold text-[#1F1510]">
                Tổng quan & tiện ích tại {office.building}
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-[#6E5E53]">
                {office.description}
              </p>

              <div className="mt-6 grid grid-cols-3 gap-3 rounded-2xl bg-[#FBF7F4] p-4">
                <div>
                  <span className="block text-[11px] text-[#6E5E53]">Giá thuê</span>
                  <strong className="mt-0.5 block text-[18px] font-semibold text-[#1F1510]">
                    ${office.pricePerSqmUsd}/m²
                  </strong>
                </div>
                <div>
                  <span className="block text-[11px] text-[#6E5E53]">Phí dịch vụ</span>
                  <strong className="mt-0.5 block text-[18px] font-semibold text-[#1F1510]">
                    ${office.serviceFeePerSqmUsd}/m²
                  </strong>
                </div>
                <div>
                  <span className="block text-[11px] text-[#6E5E53]">Diện tích</span>
                  <strong className="mt-0.5 block text-[18px] font-semibold text-[#1F1510]">
                    {office.minAreaSqm}–{office.maxAreaSqm}m²
                  </strong>
                </div>
              </div>

              <h3 className="mt-7 text-[17px] font-semibold text-[#1F1510]">
                Tiện ích nổi bật bao gồm
              </h3>
              <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {office.amenities.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-[14px] text-[#1F1510]/85">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#9E5B30]" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Live Cost Estimator Card */}
            <div className="flex flex-col justify-between rounded-[24px] border border-[#1F1510]/10 bg-white p-7">
              <div>
                <div className="flex items-center gap-2 text-[#1F1510]">
                  <Calculator className="h-5 w-5 text-[#9E5B30]" aria-hidden="true" />
                  <h2 className="text-[19px] font-semibold">Ước tính chi phí/tháng</h2>
                </div>
                <p className="mt-1 text-[13px] text-[#6E5E53]">
                  Nhập diện tích dự kiến ({office.minAreaSqm}–{office.maxAreaSqm} m²).
                </p>

                <label className="mt-5 block">
                  <span className="text-[13px] font-medium text-[#1F1510]">Diện tích (m²)</span>
                  <input
                    type="number"
                    min={office.minAreaSqm}
                    max={office.maxAreaSqm}
                    step={5}
                    value={areaInput}
                    onChange={(e) => setAreaInput(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#1F1510]/15 bg-[#FBF7F4] px-4 py-2.5 text-[16px] font-semibold text-[#1F1510]"
                  />
                </label>

                {estimate.isValid ? (
                  <div className="mt-5 space-y-2.5 rounded-2xl bg-[#FBF7F4] p-4 text-[14px]">
                    <div className="flex justify-between text-[#6E5E53]">
                      <span>Tiền thuê ({estimate.areaSqm} m²)</span>
                      <span className="font-medium text-[#1F1510]">
                        ${estimate.baseRentUsd.toLocaleString("en-US")}
                      </span>
                    </div>
                    <div className="flex justify-between text-[#6E5E53]">
                      <span>Phí dịch vụ tòa nhà</span>
                      <span className="font-medium text-[#1F1510]">
                        ${estimate.serviceFeeUsd.toLocaleString("en-US")}
                      </span>
                    </div>
                    <div className="border-t border-black/[0.06] pt-3">
                      <div className="flex items-baseline justify-between">
                        <span className="font-semibold text-[#1F1510]">Tổng tạm tính</span>
                        <span className="text-[22px] font-semibold text-[#9E5B30]">
                          ${estimate.totalMonthlyUsd.toLocaleString("en-US")}
                        </span>
                      </div>
                      <p className="mt-0.5 text-right text-[13px] text-[#6E5E53]">
                        ≈ {formatVnd(estimate.totalMonthlyVnd)} / tháng
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="mt-4 rounded-xl bg-red-50 px-3.5 py-2.5 text-[13px] text-red-700">
                    {estimate.error}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => onBookOffice(office)}
                className="cursor-pointer mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#16100D] px-6 py-3.5 text-[15px] font-medium text-[#F2C9A5] hover:bg-[#2A1E18]"
              >
                <CalendarCheck className="h-4 w-4" aria-hidden="true" />
                <span>Đặt lịch xem {office.building}</span>
              </button>
            </div>
          </div>

          {/* Related Buildings Internal SEO Links */}
          <div className="mt-14">
            <h2 className="font-editorial text-[24px] font-semibold text-[#1F1510]">
              Các cơ sở V-Office khác tại Hà Nội
            </h2>
            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
              {related.map((item) => {
                const href = getBuildingPath(item.id);
                return (
                  <a
                    key={item.id}
                    href={href}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(href);
                    }}
                    className="rounded-2xl border border-[#1F1510]/10 bg-white p-5 transition-colors hover:border-[#9E5B30]"
                  >
                    <span className="text-[12px] font-medium text-[#9E5B30]">
                      Quận {item.district} • ${item.pricePerSqmUsd}/m²
                    </span>
                    <p className="font-editorial mt-1 text-[18px] font-semibold text-[#1F1510]">
                      {item.name}
                    </p>
                    <p className="mt-1 text-[13px] text-[#6E5E53] line-clamp-1">{item.address}</p>
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
