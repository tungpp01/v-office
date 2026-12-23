import { ArrowUpRight, Briefcase, Building2, Check, Sparkles, Users } from "lucide-react";
import type { OfficeType } from "../types/office";
import { ScrollReveal3D } from "./ScrollReveal3D";

interface ServicePackagesProps {
  onSelectType: (type: OfficeType) => void;
  onOpenBooking: () => void;
}

const PACKAGES: {
  type: OfficeType;
  icon: typeof Building2;
  priceVnd: string;
  unit: string;
  audience: string;
  popular?: boolean;
  perks: string[];
}[] = [
  {
    type: "Văn phòng ảo",
    icon: Briefcase,
    priceVnd: "1.200.000 đ",
    unit: "/ tháng",
    audience: "Startup mới thành lập, VP đại diện",
    perks: [
      "Địa chỉ ĐKKD hợp pháp tại Hà Nội",
      "Đặt biển tên công ty tại sảnh",
      "Lễ tân nhận thư từ, công văn thuế",
      "Tặng giờ phòng họp tiếp khách",
    ],
  },
  {
    type: "Coworking",
    icon: Users,
    priceVnd: "1.800.000 đ",
    unit: "/ chỗ / tháng",
    audience: "Freelancer, nhóm dự án 1–10 người",
    perks: [
      "Chỗ ngồi cố định hoặc linh hoạt",
      "Wifi tốc độ cao, in ấn & máy scan",
      "Pantry trà, café & nước lọc miễn phí",
      "Không gian mở hiện đại, giao lưu tốt",
    ],
  },
  {
    type: "Văn phòng trọn gói",
    icon: Sparkles,
    priceVnd: "6.500.000 đ",
    unit: "/ phòng / tháng",
    audience: "Doanh nghiệp SME 4–40 nhân sự",
    popular: true,
    perks: [
      "Phòng làm việc riêng tư, full nội thất",
      "Trọn gói điện, nước, điều hòa, internet",
      "Lễ tân song ngữ & phòng họp tiêu chuẩn",
      "Vào làm việc ngay trong 24 giờ",
    ],
  },
  {
    type: "Văn phòng truyền thống",
    icon: Building2,
    priceVnd: "Từ $16",
    unit: "/ m² / tháng",
    audience: "Doanh nghiệp 30–150+ nhân sự",
    perks: [
      "Mặt sàn vuông vắn từ 35 – 400 m²",
      "Chủ động thiết kế nhận diện thương hiệu",
      "Hỗ trợ miễn phí thời gian fit-out",
      "Hợp đồng trực tiếp với chủ đầu tư",
    ],
  },
];

const COMPARISON_ROWS = [
  {
    feature: "Chi phí khởi điểm",
    virtual: "1,2 tr/tháng",
    coworking: "1,8 tr/chỗ",
    serviced: "6,5 tr/phòng",
    traditional: "Từ $16/m²",
  },
  {
    feature: "Nội thất & Internet sẵn",
    virtual: "Theo giờ họp",
    coworking: "Có sẵn 100%",
    serviced: "Có sẵn 100%",
    traditional: "Tự thiết kế",
  },
  {
    feature: "Phòng riêng tư & chìa khóa",
    virtual: "Không",
    coworking: "Khu mở / nhóm",
    serviced: "Riêng tư 100%",
    traditional: "Riêng tư 100%",
  },
  {
    feature: "Thời gian vào làm việc",
    virtual: "Trong ngày",
    coworking: "Trong ngày",
    serviced: "Trong 24 giờ",
    traditional: "15 – 30 ngày",
  },
  {
    feature: "Hỗ trợ ĐKKD & VAT",
    virtual: "Có",
    coworking: "Có",
    serviced: "Có",
    traditional: "Có",
  },
];

export function ServicePackages({ onSelectType, onOpenBooking }: ServicePackagesProps) {
  return (
    <section id="dich-vu" className="bg-white py-16 text-[#0F172A] sm:py-24">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <ScrollReveal3D>
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-[12px] font-bold tracking-[0.18em] text-[#B4692C] uppercase">
                4 Giải pháp văn phòng tại V-Office
              </p>
              <h2 className="mt-2 text-[30px] leading-[1.15] font-bold tracking-[-0.02em] text-[#0F2942] sm:text-[42px]">
                Chọn đúng mô hình — Tối ưu ngân sách doanh nghiệp
              </h2>
            </div>
            <button
              type="button"
              onClick={onOpenBooking}
              className="cursor-pointer self-start rounded-full border border-[#0F2942]/15 bg-[#F5F5F7] px-5 py-2.5 text-[13px] font-semibold text-[#0F2942] transition-colors hover:bg-[#0F2942] hover:text-white md:self-auto"
            >
              Tư vấn chọn gói miễn phí
            </button>
          </div>

          {/* 4 VND Package Cards */}
          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            {PACKAGES.map((pkg) => {
              const Icon = pkg.icon;
              return (
                <div
                  key={pkg.type}
                  className={`relative flex flex-col justify-between rounded-[26px] p-6 transition-all ${
                    pkg.popular
                      ? "border-2 border-[#0F2942] bg-[#0F2942] text-white shadow-[0_24px_50px_rgba(15,41,66,0.22)]"
                      : "luxury-card-light"
                  }`}
                >
                  {pkg.popular && (
                    <span className="absolute -top-3 right-5 rounded-full bg-[#F5C18A] px-3 py-1 text-[11px] font-bold text-[#0F2942]">
                      Phổ biến nhất
                    </span>
                  )}

                  <div>
                    <span
                      className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl ${
                        pkg.popular
                          ? "bg-white/12 text-[#F5C18A]"
                          : "bg-[#F5F5F7] text-[#0F2942]"
                      }`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>

                    <h3
                      className={`mt-4 text-[19px] font-bold ${
                        pkg.popular ? "text-white" : "text-[#0F2942]"
                      }`}
                    >
                      {pkg.type}
                    </h3>
                    <p
                      className={`mt-1 text-[12px] ${
                        pkg.popular ? "text-slate-300" : "text-slate-500"
                      }`}
                    >
                      {pkg.audience}
                    </p>

                    <div className="mt-5 flex items-baseline gap-1">
                      <strong
                        className={`text-[26px] font-bold tracking-tight ${
                          pkg.popular ? "text-[#F5C18A]" : "text-[#0F2942]"
                        }`}
                      >
                        {pkg.priceVnd}
                      </strong>
                      <span
                        className={`text-[12px] ${
                          pkg.popular ? "text-slate-300" : "text-slate-500"
                        }`}
                      >
                        {pkg.unit}
                      </span>
                    </div>

                    <ul className="mt-5 space-y-2.5 border-t border-current/10 pt-4 text-[13px]">
                      {pkg.perks.map((perk) => (
                        <li key={perk} className="flex items-start gap-2">
                          <Check
                            className={`mt-0.5 h-4 w-4 shrink-0 ${
                              pkg.popular ? "text-[#F5C18A]" : "text-[#B4692C]"
                            }`}
                            aria-hidden="true"
                          />
                          <span className={pkg.popular ? "text-slate-100" : "text-slate-600"}>
                            {perk}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectType(pkg.type)}
                    className={`cursor-pointer mt-6 inline-flex w-full items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-[13px] font-semibold transition-colors ${
                      pkg.popular
                        ? "bg-[#F5C18A] text-[#0F2942] hover:bg-[#FAD2A7]"
                        : "bg-[#F5F5F7] text-[#0F2942] hover:bg-[#0F2942] hover:text-white"
                    }`}
                  >
                    <span>Xem cơ sở phù hợp</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>

          {/* Clean Comparison Table (#bang-gia) */}
          <div
            id="bang-gia"
            className="mt-14 overflow-hidden rounded-[26px] border border-slate-200/90 bg-[#F5F5F7] p-5 sm:p-7"
          >
            <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <h3 className="text-[20px] font-bold text-[#0F2942]">
                So sánh nhanh 4 mô hình văn phòng V-Office
              </h3>
              <span className="text-[12px] text-slate-500">
                * Giá tham khảo chưa gồm VAT — cập nhật 2026
              </span>
            </div>

            <div className="overflow-x-auto rounded-2xl bg-white">
              <table className="w-full min-w-[640px] border-collapse text-left text-[13px]">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/80 text-[#0F2942]">
                    <th className="px-4 py-3.5 font-semibold">Tiêu chí</th>
                    <th className="px-4 py-3.5 font-semibold">Văn phòng ảo</th>
                    <th className="px-4 py-3.5 font-semibold">Coworking</th>
                    <th className="bg-[#0F2942]/5 px-4 py-3.5 font-bold text-[#0F2942]">
                      Văn phòng trọn gói
                    </th>
                    <th className="px-4 py-3.5 font-semibold">Truyền thống</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-600">
                  {COMPARISON_ROWS.map((row) => (
                    <tr key={row.feature}>
                      <td className="px-4 py-3 font-semibold text-[#0F2942]">{row.feature}</td>
                      <td className="px-4 py-3">{row.virtual}</td>
                      <td className="px-4 py-3">{row.coworking}</td>
                      <td className="bg-[#0F2942]/5 px-4 py-3 font-semibold text-[#0F2942]">
                        {row.serviced}
                      </td>
                      <td className="px-4 py-3">{row.traditional}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </ScrollReveal3D>
      </div>
    </section>
  );
}
