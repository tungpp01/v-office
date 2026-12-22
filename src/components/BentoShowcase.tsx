import { ArrowUpRight, Building2, Clock, MapPinned, ShieldCheck } from "lucide-react";
import { DISTRICTS, type District } from "../types/office";
import { Tilt3DCard } from "./Tilt3DCard";
import { ScrollReveal3D } from "./ScrollReveal3D";

interface BentoShowcaseProps {
  onSelectDistrict: (district: District) => void;
}

export function BentoShowcase({ onSelectDistrict }: BentoShowcaseProps) {
  return (
    <section id="loi-the" className="bg-[#F5F5F7] py-20 sm:py-28">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <ScrollReveal3D>
          <div className="max-w-[680px]">
            <p className="text-[13px] font-semibold tracking-wider text-[#0071E3] uppercase">
              Lợi thế V-Office
            </p>
            <h2 className="mt-3 text-[32px] leading-[1.1] font-semibold tracking-[-0.025em] text-[#1D1D1F] sm:text-[48px]">
              Thiết kế cho tốc độ.
              <span className="block text-[#6E6E73]">Minh bạch từng mét vuông.</span>
            </h2>
          </div>

          {/* Apple-style 3D Bento Grid */}
          <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-6">
          {/* Card 1: 50+ Buildings (Dark contrast card, span 4) */}
          <Tilt3DCard
            className="md:col-span-4"
            maxTiltDeg={6}
            glareColor="rgba(41, 151, 255, 0.22)"
          >
            <div className="relative h-full overflow-hidden rounded-[24px] bg-[#1D1D1F] p-8 text-white shadow-[0_18px_40px_rgba(0,0,0,0.14)] sm:p-10">
              <div className="flex items-center justify-between">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-[#2997FF]">
                  <Building2 className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="rounded-full border border-white/15 px-3 py-1 text-[12px] text-white/75">
                  Hạng A • B • C
                </span>
              </div>
              <p className="mt-8 text-[48px] leading-none font-semibold tracking-[-0.03em] sm:text-[64px]">
                50+
              </p>
              <h3 className="mt-3 text-[22px] font-semibold tracking-[-0.015em]">
                Tòa nhà đối tác chiến lược tại Hà Nội
              </h3>
              <p className="mt-2 max-w-[460px] text-[15px] leading-relaxed text-[#A1A1A6]">
                Cập nhật diện tích trống theo thời gian thực trực tiếp từ ban quản lý tòa nhà —
                từ Capital Place, CornerStone đến Keangnam Landmark 72.
              </p>
            </div>
          </Tilt3DCard>

          {/* Card 2: 0 VND Fee (Light card, span 2) */}
          <Tilt3DCard className="md:col-span-2" maxTiltDeg={7}>
            <div className="apple-card flex h-full flex-col justify-between p-8">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0071E3]/10 text-[#0071E3]">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="mt-8">
                <p className="text-[42px] leading-none font-semibold tracking-[-0.03em] text-[#1D1D1F]">
                  0đ
                </p>
                <h3 className="mt-3 text-[20px] font-semibold text-[#1D1D1F]">
                  Phí tư vấn & dẫn xem
                </h3>
                <p className="mt-2 text-[14px] leading-relaxed text-[#6E6E73]">
                  Báo giá gốc trực tiếp từ chủ đầu tư. Hỗ trợ đàm phán miễn phí thời gian thi công
                  và điều khoản hợp đồng.
                </p>
              </div>
            </div>
          </Tilt3DCard>

          {/* Card 3: 24h Move-in (Light card, span 2) */}
          <Tilt3DCard className="md:col-span-2" maxTiltDeg={7}>
            <div className="apple-card flex h-full flex-col justify-between p-8">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#1D1D1F]/5 text-[#1D1D1F]">
                <Clock className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="mt-8">
                <p className="text-[42px] leading-none font-semibold tracking-[-0.03em] text-[#1D1D1F]">
                  24h
                </p>
                <h3 className="mt-3 text-[20px] font-semibold text-[#1D1D1F]">
                  Sẵn sàng vào làm việc
                </h3>
                <p className="mt-2 text-[14px] leading-relaxed text-[#6E6E73]">
                  Các gói văn phòng trọn gói và coworking đã đầy đủ bàn ghế, internet cáp quang,
                  phòng họp và lễ tân chuyên nghiệp.
                </p>
              </div>
            </div>
          </Tilt3DCard>

          {/* Card 4: 6 Hanoi Districts Interactive (Light card, span 4) */}
          <Tilt3DCard className="md:col-span-4" maxTiltDeg={5}>
            <div className="apple-card flex h-full flex-col justify-between p-8 sm:p-10">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="inline-flex items-center gap-2 text-[13px] font-medium text-[#0071E3]">
                    <MapPinned className="h-4 w-4" aria-hidden="true" />
                    <span>Phủ sóng 6 quận trọng điểm</span>
                  </div>
                  <h3 className="mt-2 text-[24px] font-semibold tracking-[-0.015em] text-[#1D1D1F]">
                    Chọn nhanh khu vực doanh nghiệp bạn muốn đặt trụ sở
                  </h3>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap gap-2.5">
                {DISTRICTS.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => onSelectDistrict(d)}
                    className="cursor-pointer group inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-[#F5F5F7] px-4 py-2 text-[14px] font-medium text-[#1D1D1F] transition-all hover:border-[#0071E3] hover:bg-[#0071E3] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
                  >
                    <span>Quận {d}</span>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 opacity-55 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            </div>
          </Tilt3DCard>
        </div>
        </ScrollReveal3D>
      </div>
    </section>
  );
}
