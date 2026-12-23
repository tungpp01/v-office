import { ArrowLeft, ArrowUpRight, CheckCircle2, MapPin } from "lucide-react";
import { HANOI_OFFICES } from "../data/offices";
import { DISTRICTS, type District, type OfficeListing } from "../types/office";
import { getBuildingPath, getDistrictPath } from "../lib/seoRoutes";

interface DistrictSeoPageProps {
  district: District;
  onNavigate: (path: string) => void;
  onBookOffice: (office: OfficeListing) => void;
}

export function DistrictSeoPage({ district, onNavigate, onBookOffice }: DistrictSeoPageProps) {
  const offices = HANOI_OFFICES.filter((o) => o.district === district);
  const minPrice = offices.length > 0 ? Math.min(...offices.map((o) => o.pricePerSqmUsd)) : 14;
  const maxPrice = offices.length > 0 ? Math.max(...offices.map((o) => o.pricePerSqmUsd)) : 26;

  return (
    <div className="bg-[#0D0907] pt-[88px] text-[#FAF5F0]">
      {/* Dark Editorial Header */}
      <section className="mx-auto max-w-[1200px] px-5 pt-8 pb-16 sm:px-8">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[13px] text-[#A8998E]">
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
          <span className="text-[#F2C9A5]">Cho thuê văn phòng Quận {district}</span>
        </nav>

        <p className="mt-6 text-[12px] font-semibold tracking-[0.22em] text-[#E8B892] uppercase">
          Văn phòng cho thuê Hà Nội • Khu vực {district}
        </p>
        <h1 className="font-editorial mt-3 text-[36px] leading-[1.08] font-semibold text-[#FAF5F0] sm:text-[54px]">
          Cho Thuê Văn Phòng Quận{" "}
          <span className="italic font-medium text-[#F2C9A5]">{district}</span>, Hà Nội
        </h1>
        <p className="mt-4 max-w-[700px] text-[16px] leading-relaxed text-[#B8A99D]">
          Tổng hợp {offices.length} cơ sở văn phòng trọn gói, truyền thống, coworking và văn phòng
          ảo đang trống tại Quận {district}. Giá gốc từ ${minPrice}–${maxPrice}/m²/tháng, miễn phí
          100% tư vấn và dẫn xem trực tiếp.
        </p>
      </section>

      {/* Listings Grid */}
      <section className="bg-[#FBF7F4] py-16 text-[#1F1510]">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {offices.map((office) => {
              const detailHref = getBuildingPath(office.id);
              return (
                <article
                  key={office.id}
                  className="luxury-card-light group flex flex-col overflow-hidden"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-[#E8DFD7]">
                    <img
                      src={office.imageUrl}
                      alt={office.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-[#DCFCE7]/95 px-2.5 py-1 text-[11px] font-semibold text-[#15803D]">
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      <span>Còn {office.availableUnits} sàn</span>
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <span className="inline-flex items-center gap-1 text-[12px] font-medium text-[#9E5B30]">
                      <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{office.type} • Hạng {office.grade}</span>
                    </span>
                    <h2 className="font-editorial mt-2 text-[21px] font-semibold text-[#1F1510]">
                      <a
                        href={detailHref}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(detailHref);
                        }}
                        className="hover:text-[#9E5B30]"
                      >
                        {office.name}
                      </a>
                    </h2>
                    <p className="mt-1.5 text-[13px] text-[#6E5E53]">{office.address}</p>

                    <div className="mt-5 flex items-end justify-between border-t border-black/[0.06] pt-4">
                      <div>
                        <span className="block text-[11px] text-[#6E5E53]">Giá thuê từ</span>
                        <p className="text-[22px] font-semibold text-[#1F1510]">
                          ${office.pricePerSqmUsd}
                          <span className="text-[13px] font-normal text-[#6E5E53]">/m²</span>
                        </p>
                      </div>
                      <p className="text-[13px] font-medium text-[#1F1510]">
                        {office.minAreaSqm}–{office.maxAreaSqm} m²
                      </p>
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-2.5">
                      <a
                        href={detailHref}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(detailHref);
                        }}
                        className="inline-flex items-center justify-center rounded-full border border-[#1F1510]/15 px-4 py-2 text-[13px] font-medium text-[#1F1510] hover:bg-[#FBF7F4]"
                      >
                        Xem chi tiết
                      </a>
                      <button
                        type="button"
                        onClick={() => onBookOffice(office)}
                        className="cursor-pointer inline-flex items-center justify-center gap-1 rounded-full bg-[#16100D] px-4 py-2 text-[13px] font-medium text-[#F2C9A5] hover:bg-[#2A1E18]"
                      >
                        <span>Đặt lịch</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Internal SEO Links to Other Districts */}
          <div className="mt-16 rounded-[24px] border border-[#1F1510]/10 bg-white p-7">
            <h2 className="font-editorial text-[22px] font-semibold text-[#1F1510]">
              Xem thêm văn phòng tại các quận khác ở Hà Nội
            </h2>
            <div className="mt-4 flex flex-wrap gap-2.5">
              {DISTRICTS.filter((d) => d !== district).map((d) => {
                const href = getDistrictPath(d);
                return (
                  <a
                    key={d}
                    href={href}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(href);
                    }}
                    className="rounded-full border border-[#1F1510]/12 bg-[#FBF7F4] px-4 py-2 text-[13px] font-medium text-[#1F1510] transition-colors hover:bg-[#16100D] hover:text-[#F2C9A5]"
                  >
                    Văn phòng Quận {d}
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
