import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Building2,
  CheckCircle2,
  MapPin,
  Phone,
  Search,
  ShieldCheck,
} from "lucide-react";
import { DISTRICTS, OFFICE_TYPES, type District, type OfficeType } from "../types/office";
import { computeHeroScroll3D } from "../lib/scroll3d";
import { computeTiltState, NEUTRAL_TILT, type TiltState } from "../lib/tilt3d";

interface HeroScene {
  id: string;
  indexLabel: string;
  district: District;
  building: string;
  priceVnd: string;
  priceUsd: string;
  specBadge: string;
  imageUrl: string;
}

const HERO_SCENES: HeroScene[] = [
  {
    id: "viet-a",
    indexLabel: "01",
    district: "Cầu Giấy",
    building: "Tòa nhà Việt Á — Duy Tân",
    priceVnd: "Từ 6,5 triệu/phòng",
    priceUsd: "$20 / m²",
    specBadge: "Tầng 6 • Văn phòng trọn gói",
    imageUrl:
      "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1800&q=85",
  },
  {
    id: "icon4",
    indexLabel: "02",
    district: "Đống Đa",
    building: "Tòa nhà ICON4 — Đê La Thành",
    priceVnd: "Từ 9,8 triệu/phòng",
    priceUsd: "$26 / m²",
    specBadge: "Tầng 6 • Hạng A Thủ Lệ",
    imageUrl:
      "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1800&q=85",
  },
  {
    id: "ho-guom-plaza",
    indexLabel: "03",
    district: "Hà Đông",
    building: "Hồ Gươm Plaza — Trần Phú",
    priceVnd: "Từ 5,5 triệu/phòng",
    priceUsd: "$16 / m²",
    specBadge: "Tầng 9 • Tích hợp TTTM",
    imageUrl:
      "https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=1800&q=85",
  },
];

interface HeroProps {
  onQuickSearch: (district: District | "Tất cả", type: OfficeType | "Tất cả") => void;
  onOpenBooking: () => void;
}

export function Hero({ onQuickSearch, onOpenBooking }: HeroProps) {
  const [district, setDistrict] = useState<District | "Tất cả">("Tất cả");
  const [type, setType] = useState<OfficeType | "Tất cả">("Tất cả");
  const [sceneIndex, setSceneIndex] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [tilt, setTilt] = useState<TiltState>(NEUTRAL_TILT);
  const [hovered, setHovered] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let rafId = 0;
    const update = () => {
      setScrollProgress(Math.min(1, Math.max(0, window.scrollY / 620)));
    };
    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    setTilt(
      computeTiltState(
        (e.clientX - rect.left) / rect.width,
        (e.clientY - rect.top) / rect.height,
        3
      )
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onQuickSearch(district, type);
  };

  const activeScene = HERO_SCENES[sceneIndex] ?? HERO_SCENES[0];
  const scroll3d = computeHeroScroll3D(scrollProgress);
  const bgScale = Number((1.03 + scrollProgress * 0.08).toFixed(3));
  const frameRotateX = hovered ? tilt.rotateX : Number((scroll3d.stageRotateX * 0.22).toFixed(2));
  const frameRotateY = hovered ? tilt.rotateY : Number((scroll3d.stageRotateY * 0.25).toFixed(2));

  return (
    <section className="relative bg-[#F5F5F7] px-3 pt-[82px] pb-10 text-[#0F172A] sm:px-6 sm:pt-[90px] sm:pb-14">
      <div className="perspective-hero mx-auto max-w-[1320px]">
        {/* Apple-rounded Bright Architectural Hero Container */}
        <div
          ref={stageRef}
          onPointerEnter={() => setHovered(true)}
          onPointerMove={handlePointerMove}
          onPointerLeave={() => {
            setHovered(false);
            setTilt(NEUTRAL_TILT);
          }}
          className="animate-enter-3d apple-bezel-frame preserve-3d relative overflow-hidden bg-[#0F2942] transition-transform duration-300 ease-out will-change-transform sm:rounded-[34px]"
          style={{
            transform: `rotateX(${frameRotateX}deg) rotateY(${frameRotateY}deg)`,
          }}
        >
          {/* Full-bleed crisp office backdrop with high-contrast navy readability scrim */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <img
              key={activeScene.id}
              src={activeScene.imageUrl}
              alt={activeScene.building}
              className="h-full w-full object-cover transition-transform duration-700 ease-out will-change-transform"
              style={{
                transform: `scale(${bgScale}) translate3d(${tilt.rotateY * -1.4}px, ${
                  tilt.rotateX * 1.2
                }px, 0)`,
              }}
              loading="eager"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(100deg, rgba(11,31,51,0.92) 0%, rgba(15,41,66,0.78) 52%, rgba(15,41,66,0.38) 100%)",
              }}
            />
          </div>

          <div className="relative z-10 px-6 py-10 sm:px-12 sm:py-14 lg:py-16">
            {/* Top row: Trust badge + Scene pills */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-[12px] font-medium text-white backdrop-blur-md">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#F5C18A]" aria-hidden="true" />
                <span>Hệ thống 10 cơ sở văn phòng trực tiếp tại 7 quận Hà Nội</span>
              </div>

              <div className="flex items-center gap-1.5 rounded-full border border-white/15 bg-black/25 p-1 backdrop-blur-xl">
                {HERO_SCENES.map((scene, idx) => (
                  <button
                    key={scene.id}
                    type="button"
                    onClick={() => setSceneIndex(idx)}
                    className={`cursor-pointer rounded-full px-3.5 py-1 text-[11px] font-medium transition-all ${
                      idx === sceneIndex
                        ? "bg-white text-[#0F2942] shadow-sm"
                        : "text-white/80 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    {scene.indexLabel} · {scene.district}
                  </button>
                ))}
              </div>
            </div>

            {/* Main Hero Content Grid */}
            <div className="mt-8 grid grid-cols-1 items-center gap-8 lg:grid-cols-[1.35fr_0.85fr]">
              <div>
                <h1 className="text-[34px] leading-[1.12] font-bold tracking-[-0.025em] text-white sm:text-[50px] lg:text-[54px]">
                  Cho Thuê Văn Phòng Hà Nội
                  <span className="mt-1 block font-semibold tracking-[-0.02em] text-[#F5C18A]">
                    Trọn Gói · Trực Tiếp · Giá Gốc.
                  </span>
                </h1>

                <p className="mt-4 max-w-[560px] text-[15px] leading-relaxed text-slate-200 sm:text-[17px]">
                  Đầy đủ mô hình từ <strong>Văn phòng ảo (từ 1,2tr/tháng)</strong>,{" "}
                  <strong>Coworking</strong>, <strong>Văn phòng trọn gói</strong> đến mặt sàn
                  truyền thống tại Cầu Giấy, Đống Đa, Ba Đình, Thanh Xuân, Nam Từ Liêm, Hà Đông &
                  Hoàng Mai.
                </p>

                {/* Trust metrics row */}
                <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] font-medium text-white/90">
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4 text-[#F5C18A]" aria-hidden="true" />
                    <span>0đ phí môi giới</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-[#F5C18A]" aria-hidden="true" />
                    <span>Bàn giao trong 24h</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-[#F5C18A]" aria-hidden="true" />
                    <span>Hỗ trợ ĐKKD & VAT</span>
                  </span>
                </div>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={onOpenBooking}
                    className="cursor-pointer inline-flex items-center gap-2 rounded-full bg-[#F5C18A] px-6 py-3 text-[14px] font-semibold text-[#0F2942] shadow-lg transition-colors hover:bg-[#FAD2A7]"
                  >
                    <span>Nhận báo giá trong 15 phút</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <a
                    href="tel:0896928111"
                    className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-3 text-[14px] font-medium text-white backdrop-blur-md transition-colors hover:bg-white/20"
                  >
                    <Phone className="h-4 w-4 text-[#F5C18A]" aria-hidden="true" />
                    <span>Gọi 0896928111</span>
                  </a>
                </div>
              </div>

              {/* Right: Clean Floating Apple Glass Preview Card */}
              <div className="hidden justify-self-end lg:block">
                <div className="w-[330px] rounded-[26px] border border-white/20 bg-white/95 p-6 text-[#0F172A] shadow-2xl backdrop-blur-xl">
                  <div className="flex items-center justify-between text-[12px] font-semibold text-[#B4692C]">
                    <span className="inline-flex items-center gap-1.5">
                      <Building2 className="h-4 w-4" aria-hidden="true" />
                      <span>Quận {activeScene.district}</span>
                    </span>
                    <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[11px] text-[#15803D]">
                      Còn trống
                    </span>
                  </div>
                  <p className="mt-2.5 text-[20px] font-bold text-[#0F2942]">
                    {activeScene.building}
                  </p>
                  <p className="mt-1 text-[13px] text-slate-500">{activeScene.specBadge}</p>

                  <div className="mt-5 flex items-end justify-between border-t border-slate-100 pt-4">
                    <div>
                      <span className="block text-[11px] text-slate-500">Trọn gói tham khảo</span>
                      <strong className="text-[18px] font-bold text-[#0F2942]">
                        {activeScene.priceVnd}
                      </strong>
                    </div>
                    <span className="text-[13px] font-semibold text-[#B4692C]">
                      {activeScene.priceUsd}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Clean White Apple-Rounded Search Bar (High conversion like Maison Office) */}
            <form
              onSubmit={handleSubmit}
              className="mt-9 grid grid-cols-1 gap-2.5 rounded-[24px] bg-white p-2.5 text-[#0F172A] shadow-xl sm:grid-cols-[1fr_1fr_auto] sm:rounded-full sm:p-2"
              aria-label="Tìm kiếm nhanh văn phòng tại Hà Nội"
            >
              <label className="flex items-center gap-3 rounded-2xl px-4 py-2 text-left transition-colors focus-within:bg-slate-50 sm:rounded-full">
                <MapPin className="h-4 w-4 shrink-0 text-[#B4692C]" aria-hidden="true" />
                <div className="w-full">
                  <span className="block text-[11px] font-semibold text-slate-400 uppercase">
                    Chọn quận Hà Nội
                  </span>
                  <select
                    value={district}
                    onChange={(e) => setDistrict(e.target.value as District | "Tất cả")}
                    className="cursor-pointer w-full bg-transparent text-[14px] font-semibold text-[#0F2942] focus:outline-none"
                  >
                    <option value="Tất cả">Tất cả 7 quận Hà Nội</option>
                    {DISTRICTS.map((d) => (
                      <option key={d} value={d}>
                        Quận {d}
                      </option>
                    ))}
                  </select>
                </div>
              </label>

              <label className="flex items-center gap-3 rounded-2xl border-t border-slate-100 px-4 py-2 text-left transition-colors focus-within:bg-slate-50 sm:rounded-full sm:border-t-0 sm:border-l">
                <Search className="h-4 w-4 shrink-0 text-[#B4692C]" aria-hidden="true" />
                <div className="w-full">
                  <span className="block text-[11px] font-semibold text-slate-400 uppercase">
                    Loại hình văn phòng
                  </span>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as OfficeType | "Tất cả")}
                    className="cursor-pointer w-full bg-transparent text-[14px] font-semibold text-[#0F2942] focus:outline-none"
                  >
                    <option value="Tất cả">Mọi loại hình (Trọn gói, Ảo, Coworking...)</option>
                    {OFFICE_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </label>

              <button
                type="submit"
                className="cursor-pointer inline-flex items-center justify-center gap-2 rounded-2xl bg-[#0F2942] px-7 py-3 text-[14px] font-semibold text-white transition-colors hover:bg-[#173A5E] sm:rounded-full"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
                <span>Tìm văn phòng</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
