import { ArrowUpRight, Building2, Clock, MapPinned, ShieldCheck } from "lucide-react";
import { HANOI_OFFICES } from "../data/offices";
import { DISTRICTS, type District } from "../types/office";
import { getDistrictPath } from "../lib/seoRoutes";
import { Tilt3DCard } from "./Tilt3DCard";
import { ScrollReveal3D } from "./ScrollReveal3D";

interface BentoShowcaseProps {
  onSelectDistrict: (district: District) => void;
  onNavigate?: (path: string) => void;
}

const DISTRICT_SUBTITLES: Record<District, string> = {
  "Cầu Giấy": "Thủ phủ công nghệ Duy Tân — kết nối vành đai 3",
  "Thanh Xuân": "Trục Lê Văn Lương – Khuất Duy Tiến sôi động",
  "Ba Đình": "Khu vực ngoại giao & trung tâm hành chính",
  "Đống Đa": "Cửa ngõ nội đô, giao thông đa chiều",
  "Nam Từ Liêm": "Khu đô thị mới Mỹ Đình — quỹ sàn rộng",
  "Hà Đông": "Phía Tây tăng trưởng mạnh, chi phí tối ưu",
  "Hoàng Mai": "Cửa ngõ phía Nam — kết nối nhanh Giải Phóng",
};

export function BentoShowcase({ onSelectDistrict, onNavigate }: BentoShowcaseProps) {
  const districtCards = DISTRICTS.map((district) => {
    const items = HANOI_OFFICES.filter((o) => o.district === district);
    const minPrice = items.length > 0 ? Math.min(...items.map((o) => o.pricePerSqmUsd)) : 14;
    const coverImage = items[0]?.imageUrl || HANOI_OFFICES[0].imageUrl;
    const totalUnits = items.reduce((acc, o) => acc + o.availableUnits, 0);
    return {
      district,
      count: items.length,
      minPrice,
      coverImage,
      totalUnits,
      subtitle: DISTRICT_SUBTITLES[district],
    };
  });

  return (
    <section id="loi-the" className="bg-[#F5F5F7] py-20 text-[#0F172A] sm:py-24">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <ScrollReveal3D>
          {/* Trust Highlights Bar */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="luxury-card-light flex items-center gap-4 p-5">
              <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#0F2942] text-[#F5C18A]">
                <Building2 className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-[18px] font-bold text-[#0F2942]">10 Cơ sở trực tiếp</p>
                <p className="text-[13px] text-slate-600">Hạng A • B • C tại 7 quận Hà Nội</p>
              </div>
            </div>

            <div className="luxury-card-light flex items-center gap-4 p-5">
              <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#B4692C]/12 text-[#B4692C]">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-[18px] font-bold text-[#0F2942]">0đ Phí môi giới</p>
                <p className="text-[13px] text-slate-600">Báo giá gốc & hỗ trợ đàm phán fit-out</p>
              </div>
            </div>

            <div className="luxury-card-light flex items-center gap-4 p-5">
              <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/12 text-emerald-700">
                <Clock className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-[18px] font-bold text-[#0F2942]">24h Vào làm việc</p>
                <p className="text-[13px] text-slate-600">Đủ bàn ghế, cáp quang, lễ tân & phòng họp</p>
              </div>
            </div>
          </div>

          {/* 7 Hanoi Districts Visual Grid */}
          <div className="mt-16 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-[680px]">
              <p className="inline-flex items-center gap-2 text-[12px] font-semibold tracking-[0.2em] text-[#B4692C] uppercase">
                <MapPinned className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Tìm văn phòng theo quận Hà Nội</span>
              </p>
              <h2 className="font-editorial mt-2 text-[32px] leading-[1.12] font-semibold tracking-[-0.02em] text-[#0F2942] sm:text-[44px]">
                Phủ sóng 7 quận trọng điểm.{" "}
                <span className="italic font-medium text-[#B4692C]">Chọn nhanh khu vực.</span>
              </h2>
            </div>
            <p className="max-w-[360px] text-[14px] leading-relaxed text-slate-600">
              Bấm vào từng quận để lọc ngay danh sách tòa nhà còn sàn trống hoặc xem bảng giá chi
              tiết theo khu vực.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {districtCards.map((item, index) => {
              const seoHref = getDistrictPath(item.district);
              const isFeatured = index === 0;
              return (
                <Tilt3DCard
                  key={item.district}
                  className={isFeatured ? "sm:col-span-2" : ""}
                  maxTiltDeg={5}
                  glareColor="rgba(255, 255, 255, 0.2)"
                >
                  <div className="group relative flex h-[250px] flex-col justify-between overflow-hidden rounded-[26px] border border-slate-200/80 bg-[#0F2942] p-6 text-white shadow-[0_14px_34px_rgba(15,41,66,0.12)]">
                    <img
                      src={item.coverImage}
                      alt={`Cho thuê văn phòng Quận ${item.district}, Hà Nội`}
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#091827]/92 via-[#0F2942]/45 to-[#0F2942]/20" />

                    <div className="relative z-10 flex items-center justify-between gap-2">
                      <span className="rounded-full bg-white/92 px-3 py-1 text-[12px] font-semibold text-[#0F2942] backdrop-blur-md">
                        {item.count} tòa nhà • {item.totalUnits} sàn trống
                      </span>
                      <a
                        href={seoHref}
                        onClick={(e) => {
                          if (onNavigate) {
                            e.preventDefault();
                            onNavigate(seoHref);
                          }
                        }}
                        aria-label={`Xem trang chuyên mục Quận ${item.district}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md transition-colors hover:bg-[#F5C18A] hover:text-[#0F2942]"
                      >
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </a>
                    </div>

                    <div className="relative z-10">
                      <h3 className="text-[22px] font-bold tracking-tight text-white">
                        Quận {item.district}
                      </h3>
                      <p className="mt-1 line-clamp-1 text-[13px] text-white/80">
                        {item.subtitle}
                      </p>
                      <div className="mt-4 flex items-center justify-between gap-3">
                        <span className="text-[13px] font-semibold text-[#F5C18A]">
                          Từ ${item.minPrice}/m²/tháng
                        </span>
                        <button
                          type="button"
                          onClick={() => onSelectDistrict(item.district)}
                          className="cursor-pointer rounded-full bg-white/16 px-3.5 py-1.5 text-[12px] font-semibold text-white backdrop-blur-md transition-colors hover:bg-white hover:text-[#0F2942]"
                        >
                          Lọc tòa nhà →
                        </button>
                      </div>
                    </div>
                  </div>
                </Tilt3DCard>
              );
            })}
          </div>
        </ScrollReveal3D>
      </div>
    </section>
  );
}
