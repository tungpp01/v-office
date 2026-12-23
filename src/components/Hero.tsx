import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Building2,
  ChevronDown,
  MapPin,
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
  areaTag: string;
  building: string;
  priceTag: string;
  specBadge: string;
  imageUrl: string;
}

const HERO_SCENES: HeroScene[] = [
  {
    id: "viet-a",
    indexLabel: "01",
    district: "Cầu Giấy",
    areaTag: "01 · CẦU GIẤY — DUY TÂN",
    building: "Tòa nhà Việt Á",
    priceTag: "$20 / m²",
    specBadge: "Tầng 6 • Văn phòng trọn gói",
    imageUrl:
      "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1800&q=85",
  },
  {
    id: "icon4",
    indexLabel: "02",
    district: "Đống Đa",
    areaTag: "02 · ĐỐNG ĐA — ĐÊ LA THÀNH",
    building: "Tòa nhà ICON4",
    priceTag: "$26 / m²",
    specBadge: "Tầng 6 • Hạng A Thủ Lệ",
    imageUrl:
      "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1800&q=85",
  },
  {
    id: "ho-guom-plaza",
    indexLabel: "03",
    district: "Hà Đông",
    areaTag: "03 · HÀ ĐÔNG — TRẦN PHÚ",
    building: "Hồ Gươm Plaza",
    priceTag: "$16 / m²",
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
      const progress = Math.min(1, Math.max(0, window.scrollY / 620));
      setScrollProgress(progress);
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
    const normX = (e.clientX - rect.left) / rect.width;
    const normY = (e.clientY - rect.top) / rect.height;
    setTilt(computeTiltState(normX, normY, 3.5));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onQuickSearch(district, type);
  };

  const activeScene = HERO_SCENES[sceneIndex] ?? HERO_SCENES[0];
  const scroll3d = computeHeroScroll3D(scrollProgress);

  // "Walk into the space" 3D zoom & subtle Apple bezel tilt on scroll/hover
  const bgScale = Number((1.05 + scrollProgress * 0.1).toFixed(3));
  const frameRotateX = hovered ? tilt.rotateX : Number((scroll3d.stageRotateX * 0.28).toFixed(2));
  const frameRotateY = hovered ? tilt.rotateY : Number((scroll3d.stageRotateY * 0.35).toFixed(2));

  return (
    <section className="relative bg-[#0D0907] px-3 pt-[78px] pb-12 text-[#FAF5F0] sm:px-5 sm:pt-[84px] sm:pb-16">
      <div className="perspective-hero mx-auto max-w-[1360px]">
        {/* Full-screen AVELOR Architectural Canvas framed inside an Apple-rounded bezel */}
        <div
          ref={stageRef}
          onPointerEnter={() => setHovered(true)}
          onPointerMove={handlePointerMove}
          onPointerLeave={() => {
            setHovered(false);
            setTilt(NEUTRAL_TILT);
          }}
          className="animate-enter-3d apple-bezel-frame preserve-3d relative flex min-h-[78vh] flex-col justify-between overflow-hidden bg-[#140E0B] transition-transform duration-300 ease-out will-change-transform sm:min-h-[84vh] sm:rounded-[38px]"
          style={{
            transform: `rotateX(${frameRotateX}deg) rotateY(${frameRotateY}deg)`,
          }}
        >
          {/* Full-bleed Architectural Photography with Scroll 3D Walk-in Zoom */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <img
              key={activeScene.id}
              src={activeScene.imageUrl}
              alt={activeScene.building}
              className="h-full w-full object-cover transition-transform duration-700 ease-out will-change-transform"
              style={{
                transform: `scale(${bgScale}) translate3d(${tilt.rotateY * -1.8}px, ${
                  tilt.rotateX * 1.4
                }px, 0)`,
              }}
              loading="eager"
            />
            {/* Warm cinematic sunset/obsidian atmospheric gradient like AVELOR */}
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(105deg, rgba(13,9,7,0.86) 0%, rgba(22,14,10,0.58) 46%, rgba(13,9,7,0.34) 100%)",
              }}
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#0D0907]/90 via-transparent to-[#0D0907]/45"
            />
            {/* Subtle Apple specular sheen on hover */}
            <div
              aria-hidden="true"
              className="absolute inset-0 transition-opacity duration-300"
              style={{
                opacity: hovered ? 0.55 : 0.2,
                background: `radial-gradient(circle at ${tilt.glareX}% ${tilt.glareY}%, rgba(242,201,165,0.22), transparent 55%)`,
              }}
            />
          </div>

          {/* TOP ROW: AVELOR Section Marker (01 · CẦU GIẤY) + Scene Switcher Pills */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 px-6 pt-7 sm:px-12 sm:pt-10">
            <div className="flex items-center gap-3">
              <span className="h-[1px] w-8 bg-[#F2C9A5]/70" aria-hidden="true" />
              <span className="text-[11px] font-medium tracking-[0.26em] text-[#F2C9A5] uppercase">
                {activeScene.areaTag}
              </span>
            </div>

            <div className="flex items-center gap-2 rounded-full border border-white/15 bg-black/35 p-1 backdrop-blur-xl">
              {HERO_SCENES.map((scene, idx) => {
                const active = idx === sceneIndex;
                return (
                  <button
                    key={scene.id}
                    type="button"
                    onClick={() => setSceneIndex(idx)}
                    className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[11px] font-medium tracking-[0.12em] uppercase transition-all ${
                      active
                        ? "bg-[#F2C9A5] text-[#1A110C]"
                        : "text-white/75 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    {scene.indexLabel} · {scene.district}
                  </button>
                );
              })}
            </div>
          </div>

          {/* MIDDLE: Monumental AVELOR Editorial Serif Headline + Floating Apple Spec Card */}
          <div className="relative z-10 grid grid-cols-1 items-end gap-8 px-6 py-10 sm:px-12 lg:grid-cols-[1.35fr_0.85fr] lg:py-12">
            <div
              className="will-change-transform"
              style={{
                transform: `translate3d(0, ${scroll3d.headlineTranslateY * 0.45}px, 32px)`,
                opacity: scroll3d.headlineOpacity,
              }}
            >
              <h1 className="font-editorial text-[42px] leading-[1.04] font-medium tracking-[-0.015em] text-[#FAF5F0] sm:text-[64px] lg:text-[76px]">
                Vượt Mọi Chuẩn Mực
                <span className="block italic font-normal text-[#F2C9A5]">
                  Không Gian Làm Việc.
                </span>
              </h1>
              <p className="mt-5 max-w-[520px] text-[15px] leading-[1.65] text-[#E6DDD5]/85 sm:text-[17px]">
                Hệ thống 10 cơ sở văn phòng trọn gói, văn phòng ảo và coworking tại 7 quận trọng
                điểm Hà Nội — bước vào không gian làm việc đẳng cấp, báo giá gốc, 0đ phí môi giới.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <a
                  href="#khong-gian"
                  className="cursor-pointer inline-flex items-center gap-2 rounded-full bg-[#F2C9A5] px-7 py-3.5 text-[13px] font-semibold tracking-[0.08em] text-[#1A110C] uppercase shadow-[0_14px_34px_rgba(242,201,165,0.24)] transition-all hover:bg-[#F7D8BC]"
                >
                  <span>Khám phá 10 cơ sở</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={onOpenBooking}
                  className="cursor-pointer inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 py-3.5 text-[13px] font-medium tracking-[0.08em] text-white uppercase backdrop-blur-xl transition-colors hover:bg-white/20"
                >
                  <span>Đặt lịch xem riêng</span>
                </button>
              </div>
            </div>

            {/* Right: Floating 3D Apple-Rounded Glass Building Card */}
            <div
              className="hidden justify-self-end lg:block"
              style={{
                transform: `translate3d(0, ${scroll3d.floatOffsetSlow * 0.6}px, 54px)`,
              }}
            >
              <div className="w-[330px] rounded-[28px] border border-white/20 bg-black/50 p-6 backdrop-blur-2xl shadow-[0_24px_60px_rgba(0,0,0,0.45)]">
                <div className="flex items-center justify-between text-[11px] font-medium tracking-[0.16em] text-[#F2C9A5] uppercase">
                  <span className="inline-flex items-center gap-1.5">
                    <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Quận {activeScene.district}</span>
                  </span>
                  <span>{activeScene.indexLabel} / 03</span>
                </div>
                <p className="font-editorial mt-3 text-[26px] leading-tight font-medium text-white">
                  {activeScene.building}
                </p>
                <p className="mt-1 text-[13px] text-[#D2C5BA]">{activeScene.specBadge}</p>

                <div className="mt-5 flex items-center justify-between border-t border-white/12 pt-4">
                  <div>
                    <span className="block text-[11px] text-white/60">Giá thuê từ</span>
                    <strong className="text-[20px] font-semibold text-[#F2C9A5]">
                      {activeScene.priceTag}
                    </strong>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-medium text-white">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#F2C9A5]" aria-hidden="true" />
                    <span>0đ môi giới</span>
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* BOTTOM: Apple-Rounded Frosted Glass Quick Search Bar inside Hero */}
          <div className="relative z-10 px-5 pb-6 sm:px-12 sm:pb-9">
            <form
              onSubmit={handleSubmit}
              className="grid grid-cols-1 gap-2.5 rounded-[26px] border border-white/18 bg-black/45 p-2.5 backdrop-blur-2xl sm:grid-cols-[1fr_1fr_auto] sm:rounded-full sm:p-2"
              aria-label="Tìm kiếm nhanh văn phòng tại Hà Nội"
            >
              <label className="flex items-center gap-2.5 rounded-2xl px-4 py-2 text-left transition-colors focus-within:bg-white/[0.06] sm:rounded-full">
                <MapPin className="h-4 w-4 shrink-0 text-[#F2C9A5]" aria-hidden="true" />
                <div className="w-full">
                  <span className="block text-[10px] font-medium tracking-[0.18em] text-white/60 uppercase">
                    Khu vực Hà Nội
                  </span>
                  <select
                    value={district}
                    onChange={(e) => setDistrict(e.target.value as District | "Tất cả")}
                    className="cursor-pointer w-full bg-transparent text-[14px] font-medium text-[#FAF5F0] focus:outline-none"
                  >
                    <option value="Tất cả" className="bg-[#16100D] text-[#FAF5F0]">
                      Tất cả 7 quận Hà Nội
                    </option>
                    {DISTRICTS.map((d) => (
                      <option key={d} value={d} className="bg-[#16100D] text-[#FAF5F0]">
                        Quận {d}
                      </option>
                    ))}
                  </select>
                </div>
              </label>

              <label className="flex items-center gap-2.5 rounded-2xl border-t border-white/12 px-4 py-2 text-left transition-colors focus-within:bg-white/[0.06] sm:rounded-full sm:border-t-0 sm:border-l">
                <Search className="h-4 w-4 shrink-0 text-[#F2C9A5]" aria-hidden="true" />
                <div className="w-full">
                  <span className="block text-[10px] font-medium tracking-[0.18em] text-white/60 uppercase">
                    Loại hình
                  </span>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as OfficeType | "Tất cả")}
                    className="cursor-pointer w-full bg-transparent text-[14px] font-medium text-[#FAF5F0] focus:outline-none"
                  >
                    <option value="Tất cả" className="bg-[#16100D] text-[#FAF5F0]">
                      Mọi loại hình văn phòng
                    </option>
                    {OFFICE_TYPES.map((t) => (
                      <option key={t} value={t} className="bg-[#16100D] text-[#FAF5F0]">
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </label>

              <button
                type="submit"
                className="cursor-pointer inline-flex items-center justify-center gap-2 rounded-2xl bg-[#F2C9A5] px-7 py-3 text-[13px] font-semibold tracking-[0.08em] text-[#1A110C] uppercase transition-colors hover:bg-[#F7D8BC] sm:rounded-full"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
                <span>Tìm ngay</span>
              </button>
            </form>
          </div>
        </div>

        {/* Minimal scroll cue below the Apple-rounded Hero frame */}
        <div className="mt-5 flex items-center justify-center">
          <a
            href="#loi-the"
            className="inline-flex items-center gap-1.5 text-[11px] font-medium tracking-[0.2em] text-[#A8998E] uppercase transition-colors hover:text-[#F2C9A5]"
          >
            <span>Cuộn xuống khám phá không gian</span>
            <ChevronDown className="h-3.5 w-3.5 animate-bounce" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
