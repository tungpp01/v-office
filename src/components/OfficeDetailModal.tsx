import { useEffect, useState } from "react";
import { Calculator, CalendarCheck, Check, MapPin, X } from "lucide-react";
import type { OfficeListing } from "../types/office";
import { estimateMonthlyCost, formatVnd } from "../lib/officeUtils";

interface OfficeDetailModalProps {
  office: OfficeListing | null;
  onClose: () => void;
  onBookOffice: (office: OfficeListing) => void;
}

export function OfficeDetailModal({ office, onClose, onBookOffice }: OfficeDetailModalProps) {
  const [areaInput, setAreaInput] = useState<string>("");

  useEffect(() => {
    if (office) {
      setAreaInput(String(office.minAreaSqm));
    }
  }, [office]);

  useEffect(() => {
    if (!office) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [office, onClose]);

  if (!office) return null;

  const parsedArea = Number(areaInput);
  const estimate = estimateMonthlyCost(office, parsedArea);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="office-detail-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-[920px] overflow-y-auto rounded-[28px] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng chi tiết văn phòng"
          className="cursor-pointer absolute top-4 right-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md transition-colors hover:bg-black/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="relative h-[240px] w-full bg-[#1D1D1F] sm:h-[320px]">
          <img src={office.imageUrl} alt={office.name} className="h-full w-full object-cover" />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-6 text-white sm:p-8">
            <div className="flex flex-wrap items-center gap-2 text-[12px]">
              <span className="rounded-full bg-white/20 px-3 py-1 font-medium backdrop-blur-md">
                Tòa nhà Hạng {office.grade}
              </span>
              <span className="rounded-full bg-white/20 px-3 py-1 font-medium backdrop-blur-md">
                {office.type}
              </span>
            </div>
            <h3
              id="office-detail-title"
              className="mt-2.5 text-[24px] leading-tight font-semibold tracking-tight sm:text-[32px]"
            >
              {office.name}
            </h3>
            <p className="mt-1 inline-flex items-center gap-1.5 text-[14px] text-white/85">
              <MapPin className="h-4 w-4 text-[#F2C9A5]" aria-hidden="true" />
              <span>{office.address}</span>
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 p-6 sm:p-8 lg:grid-cols-[1.25fr_1fr]">
          {/* Left: Description & Amenities */}
          <div>
            <h4 className="text-[17px] font-semibold text-[#1D1D1F]">Tổng quan không gian</h4>
            <p className="mt-2 text-[15px] leading-relaxed text-[#6E6E73]">{office.description}</p>

            <div className="mt-6 grid grid-cols-3 gap-3 rounded-2xl bg-[#F5F5F7] p-4">
              <div>
                <span className="block text-[11px] text-[#6E6E73]">Giá thuê</span>
                <strong className="mt-0.5 block text-[17px] font-semibold text-[#1D1D1F]">
                  ${office.pricePerSqmUsd}/m²
                </strong>
              </div>
              <div>
                <span className="block text-[11px] text-[#6E6E73]">Phí dịch vụ</span>
                <strong className="mt-0.5 block text-[17px] font-semibold text-[#1D1D1F]">
                  ${office.serviceFeePerSqmUsd}/m²
                </strong>
              </div>
              <div>
                <span className="block text-[11px] text-[#6E6E73]">Diện tích</span>
                <strong className="mt-0.5 block text-[17px] font-semibold text-[#1D1D1F]">
                  {office.minAreaSqm}–{office.maxAreaSqm}m²
                </strong>
              </div>
            </div>

            <h4 className="mt-6 text-[17px] font-semibold text-[#1D1D1F]">Tiện ích tòa nhà</h4>
            <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {office.amenities.map((item) => (
                <li key={item} className="flex items-start gap-2 text-[14px] text-[#1D1D1F]/85">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#9E5B30]" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Right: Live Cost Estimator */}
          <div className="flex flex-col justify-between rounded-[24px] border border-black/[0.06] bg-[#F5F5F7] p-6">
            <div>
              <div className="flex items-center gap-2 text-[#1D1D1F]">
                <Calculator className="h-5 w-5 text-[#9E5B30]" aria-hidden="true" />
                <h4 className="text-[17px] font-semibold">Ước tính chi phí/tháng</h4>
              </div>
              <p className="mt-1 text-[13px] text-[#6E6E73]">
                Nhập diện tích dự kiến để xem chi phí thuê + phí dịch vụ tạm tính.
              </p>

              <label className="mt-5 block">
                <span className="text-[13px] font-medium text-[#1D1D1F]">
                  Diện tích cần thuê (m²)
                </span>
                <input
                  type="number"
                  min={office.minAreaSqm}
                  max={office.maxAreaSqm}
                  step={10}
                  value={areaInput}
                  onChange={(e) => setAreaInput(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-black/12 bg-white px-4 py-2.5 text-[16px] font-semibold text-[#1D1D1F] focus:border-[#0071E3] focus:outline-none focus:ring-2 focus:ring-[#0071E3]/20"
                />
              </label>

              {estimate.isValid ? (
                <div className="mt-5 space-y-2.5 rounded-2xl bg-white p-4 text-[14px]">
                  <div className="flex justify-between text-[#6E6E73]">
                    <span>Tiền thuê ({estimate.areaSqm} m²)</span>
                    <span className="font-medium text-[#1D1D1F]">
                      ${estimate.baseRentUsd.toLocaleString("en-US")}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#6E6E73]">
                    <span>Phí dịch vụ tòa nhà</span>
                    <span className="font-medium text-[#1D1D1F]">
                      ${estimate.serviceFeeUsd.toLocaleString("en-US")}
                    </span>
                  </div>
                  <div className="border-t border-black/[0.06] pt-3">
                    <div className="flex items-baseline justify-between">
                      <span className="font-semibold text-[#1D1D1F]">Tổng tạm tính/tháng</span>
                      <span className="text-[22px] font-semibold text-[#9E5B30]">
                        ${estimate.totalMonthlyUsd.toLocaleString("en-US")}
                      </span>
                    </div>
                    <p className="mt-0.5 text-right text-[13px] text-[#6E6E73]">
                      ≈ {formatVnd(estimate.totalMonthlyVnd)} / tháng (chưa gồm VAT)
                    </p>
                  </div>
                </div>
              ) : (
                <p
                  role="alert"
                  className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] text-red-700"
                >
                  {estimate.error}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => onBookOffice(office)}
              className="cursor-pointer mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#16100D] px-6 py-3 text-[15px] font-medium text-[#F2C9A5] transition-colors hover:bg-[#2A1E18] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C67B48]"
            >
              <CalendarCheck className="h-4 w-4" aria-hidden="true" />
              <span>Đặt lịch xem tòa nhà này</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
