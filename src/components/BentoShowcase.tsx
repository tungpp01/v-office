import { ArrowUpRight, Building2, Clock, MapPinned, ShieldCheck } from "lucide-react";
import { DISTRICTS, type District } from "../types/office";
import { Tilt3DCard } from "./Tilt3DCard";
import { ScrollReveal3D } from "./ScrollReveal3D";

interface BentoShowcaseProps {
  onSelectDistrict: (district: District) => void;
}

export function BentoShowcase({ onSelectDistrict }: BentoShowcaseProps) {
  return (
    <section id="loi-the" className="bg-[#FBF7F4] py-20 text-[#1F1510] sm:py-28">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <ScrollReveal3D>
          <div className="max-w-[680px]">
            <p className="text-[12px] font-semibold tracking-[0.2em] text-[#9E5B30] uppercase">
              Lợi thế V-Office
            </p>
            <h2 className="font-editorial mt-3 text-[34px] leading-[1.1] font-semibold tracking-[-0.02em] text-[#1F1510] sm:text-[48px]">
              Thiết kế cho tốc độ.
              <span className="block italic font-medium text-[#7A5036]">
                Minh bạch từng mét vuông.
              </span>
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-6">
            <Tilt3DCard
              className="md:col-span-4"
              maxTiltDeg={6}
              glareColor="rgba(242, 201, 165, 0.22)"
            >
              <div className="relative h-full overflow-hidden rounded-[24px] border border-[#F2C9A5]/15 bg-[#16100D] p-8 text-[#FAF5F0] shadow-[0_18px_40px_rgba(22,16,13,0.18)] sm:p-10">
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F2C9A5]/12 text-[#F2C9A5]">
                    <Building2 className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="rounded-full border border-[#F2C9A5]/25 px-3 py-1 text-[12px] text-[#F2C9A5]">
                    Hạng A • B • C
                  </span>
                </div>
                <p className="font-editorial mt-8 text-[48px] leading-none font-semibold tracking-[-0.02em] text-[#F2C9A5] sm:text-[64px]">
                  50+
                </p>
                <h3 className="mt-3 text-[22px] font-semibold tracking-[-0.015em]">
                  Tòa nhà đối tác chiến lược tại Hà Nội
                </h3>
                <p className="mt-2 max-w-[460px] text-[15px] leading-relaxed text-[#B8A99D]">
                  Cập nhật diện tích trống theo thời gian thực trực tiếp từ ban quản lý tòa nhà —
                  từ Capital Place, CornerStone đến Keangnam Landmark 72.
                </p>
              </div>
            </Tilt3DCard>

            <Tilt3DCard className="md:col-span-2" maxTiltDeg={7}>
              <div className="luxury-card-light flex h-full flex-col justify-between p-8">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F2C9A5]/30 text-[#8C4B27]">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="mt-8">
                  <p className="font-editorial text-[42px] leading-none font-semibold text-[#1F1510]">
                    0đ
                  </p>
                  <h3 className="mt-3 text-[20px] font-semibold text-[#1F1510]">
                    Phí tư vấn & dẫn xem
                  </h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-[#6E5E53]">
                    Báo giá gốc trực tiếp từ chủ đầu tư. Hỗ trợ đàm phán miễn phí thời gian thi công
                    và điều khoản hợp đồng.
                  </p>
                </div>
              </div>
            </Tilt3DCard>

            <Tilt3DCard className="md:col-span-2" maxTiltDeg={7}>
              <div className="luxury-card-light flex h-full flex-col justify-between p-8">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#1F1510]/6 text-[#1F1510]">
                  <Clock className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="mt-8">
                  <p className="font-editorial text-[42px] leading-none font-semibold text-[#1F1510]">
                    24h
                  </p>
                  <h3 className="mt-3 text-[20px] font-semibold text-[#1F1510]">
                    Sẵn sàng vào làm việc
                  </h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-[#6E5E53]">
                    Các gói văn phòng trọn gói và coworking đã đầy đủ bàn ghế, internet cáp quang,
                    phòng họp và lễ tân chuyên nghiệp.
                  </p>
                </div>
              </div>
            </Tilt3DCard>

            <Tilt3DCard className="md:col-span-4" maxTiltDeg={5}>
              <div className="luxury-card-light flex h-full flex-col justify-between p-8 sm:p-10">
                <div>
                  <div className="inline-flex items-center gap-2 text-[13px] font-medium text-[#9E5B30]">
                    <MapPinned className="h-4 w-4" aria-hidden="true" />
                    <span>Phủ sóng 6 quận trọng điểm</span>
                  </div>
                  <h3 className="font-editorial mt-2 text-[24px] font-semibold tracking-[-0.015em] text-[#1F1510]">
                    Chọn nhanh khu vực doanh nghiệp bạn muốn đặt trụ sở
                  </h3>
                </div>

                <div className="mt-7 flex flex-wrap gap-2.5">
                  {DISTRICTS.map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => onSelectDistrict(d)}
                      className="cursor-pointer group inline-flex items-center gap-1.5 rounded-full border border-[#1F1510]/12 bg-[#FBF7F4] px-4 py-2 text-[14px] font-medium text-[#1F1510] transition-all hover:border-[#1F1510] hover:bg-[#16100D] hover:text-[#F2C9A5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C67B48]"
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
