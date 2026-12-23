import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Building2,
  ChevronLeft,
  ChevronRight,
  Hand,
  MapPin,
  Play,
  Search,
  ShieldCheck,
} from "lucide-react";
import { DISTRICTS, OFFICE_TYPES, type District, type OfficeType } from "../types/office";
import { computeHeroScroll3D } from "../lib/scroll3d";

interface HeroScene {
  id: string;
  label: string;
  district: District;
  building: string;
  priceTag: string;
  specBadge: string;
  imageUrl: string;
}

const HERO_SCENES: HeroScene[] = [
  {
    id: "capital-place",
    label: "Ba Đình",
    district: "Ba Đình",
    building: "Capital Place",
    priceTag: "$34 / m²",
    specBadge: "LEED Gold • Hạng A",
    imageUrl:
      "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1400&q=85",
  },
  {
    id: "cornerstone",
    label: "Hoàn Kiếm",
    district: "Hoàn Kiếm",
    building: "CornerStone Building",
    priceTag: "$38 / m²",
    specBadge: "Lõi Tài Chính • Hạng A",
    imageUrl:
      "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1400&q=85",
  },
  {
    id: "keangnam-72",
    label: "Nam Từ Liêm",
    district: "Nam Từ Liêm",
    building: "Keangnam Landmark 72",
    priceTag: "$29 / m²",
    specBadge: "Trọn Gói • Tầng 45+",
    imageUrl:
      "https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=1400&q=85",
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

  // Drag-to-Explore 3D rotation state
  const [dragRotation, setDragRotation] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; rotX: number; rotY: number } | null>(null);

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

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      rotX: dragRotation.x,
      rotY: dragRotation.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setDragRotation({
      y: Math.max(-28, Math.min(28, dragStartRef.current.rotY + dx * 0.18)),
      x: Math.max(-20, Math.min(20, dragStartRef.current.rotX - dy * 0.14)),
    });
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    dragStartRef.current = null;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onQuickSearch(district, type);
  };

  const activeScene = HERO_SCENES[sceneIndex] ?? HERO_SCENES[0];
  const scroll3d = computeHeroScroll3D(scrollProgress);

  const combinedRotateX = Number((scroll3d.stageRotateX * 0.7 + dragRotation.x).toFixed(2));
  const combinedRotateY = Number((scroll3d.stageRotateY * 1.4 + dragRotation.y).toFixed(2));

  const prevScene = () => setSceneIndex((i) => (i - 1 + HERO_SCENES.length) % HERO_SCENES.length);
  const nextScene = () => setSceneIndex((i) => (i + 1) % HERO_SCENES.length);

  return (
    <section className="relative overflow-hidden bg-[#0D0907] pt-[92px] pb-20 text-[#FAF5F0] sm:pt-[112px] sm:pb-24">
      {/* Warm bronze/champagne atmospheric studio lighting */}
      <div
        aria-hidden="true"
        className="hero-grid-3d pointer-events-none absolute inset-x-0 top-[240px] h-[540px] opacity-45"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[60px] right-[-5%] h-[540px] w-[580px] rounded-full bg-[#C67B48]/22 blur-[140px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[-80px] left-[-10%] h-[420px] w-[520px] rounded-full bg-[#8C4B27]/18 blur-[130px]"
      />

      <div className="relative mx-auto max-w-[1220px] px-5 sm:px-8">
        {/* Orbit-style Asymmetric 2-Column Interactive 3D Hero */}
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-10">
          {/* LEFT: Editorial Serif Copy + CTAs + 3-Thumbnail Scene Switcher */}
          <div
            className="animate-enter-3d will-change-transform"
            style={{
              transform: `translate3d(0, ${scroll3d.headlineTranslateY * 0.6}px, 0)`,
              opacity: scroll3d.headlineOpacity,
            }}
          >
            <p className="text-[12px] font-medium tracking-[0.24em] text-[#E8B892] uppercase">
              Khám phá không gian Hà Nội
            </p>

            <h1 className="font-editorial mt-4 text-[44px] leading-[1.06] font-semibold tracking-[-0.015em] text-[#FAF5F0] sm:text-[62px] lg:text-[68px]">
              Trải Nghiệm
              <span className="block">
                Văn Phòng{" "}
                <span className="italic font-medium text-[#F2C9A5]">3D</span>
              </span>
            </h1>

            <p className="mt-5 max-w-[460px] text-[16px] leading-[1.65] text-[#B8A99D]">
              Hành trình tương tác khám phá hơn 50 tòa nhà hạng A, B, văn phòng trọn gói và
              coworking tại 6 quận trung tâm Hà Nội — minh bạch giá thuê, 0đ phí môi giới.
            </p>

            {/* Champagne Pill CTA + Circular Play Button */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#khong-gian"
                className="cursor-pointer inline-flex items-center gap-2 rounded-full bg-[#F2C9A5] px-7 py-3.5 text-[14px] font-semibold text-[#1A110C] shadow-[0_12px_32px_rgba(242,201,165,0.22)] transition-all hover:bg-[#F7D8BC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2C9A5]"
              >
                <span>Khám phá ngay</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <a
                href="#cau-chuyen"
                aria-label="Xem hành trình câu chuyện 3 chương"
                className="cursor-pointer inline-flex h-12 w-12 items-center justify-center rounded-full border border-[#F2C9A5]/35 bg-white/[0.03] text-[#F2C9A5] transition-all hover:border-[#F2C9A5] hover:bg-[#F2C9A5]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2C9A5]"
              >
                <Play className="ml-0.5 h-4 w-4 fill-current" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={onOpenBooking}
                className="cursor-pointer text-[13px] font-medium text-[#E8B892] underline-offset-4 transition-colors hover:text-[#FAF5F0] hover:underline"
              >
                Đặt lịch xem miễn phí
              </button>
            </div>

            {/* Bottom-Left 3-Thumbnail Scene Switcher (Orbit signature) */}
            <div className="mt-12">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={prevScene}
                  aria-label="Cảnh văn phòng trước"
                  className="cursor-pointer inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#F2C9A5]/20 text-[#B8A99D] transition-colors hover:border-[#F2C9A5] hover:text-[#FAF5F0]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>

                <div className="flex items-center gap-3">
                  {HERO_SCENES.map((scene, idx) => {
                    const active = idx === sceneIndex;
                    return (
                      <button
                        key={scene.id}
                        type="button"
                        onClick={() => {
                          setSceneIndex(idx);
                          setDragRotation({ x: 0, y: 0 });
                        }}
                        aria-label={`Xem tòa nhà ${scene.building}`}
                        className={`cursor-pointer group relative h-16 w-16 overflow-hidden rounded-2xl border transition-all sm:h-[72px] sm:w-[72px] ${
                          active
                            ? "scale-105 border-[#F2C9A5] shadow-[0_0_24px_rgba(242,201,165,0.35)]"
                            : "border-white/15 opacity-60 hover:opacity-100"
                        }`}
                      >
                        <img
                          src={scene.imageUrl}
                          alt={scene.building}
                          className="h-full w-full object-cover"
                        />
                        <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent px-1 py-1 text-[10px] font-medium text-white">
                          {scene.label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={nextScene}
                  aria-label="Cảnh văn phòng tiếp theo"
                  className="cursor-pointer inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#F2C9A5]/20 text-[#B8A99D] transition-colors hover:border-[#F2C9A5] hover:text-[#FAF5F0]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-3 text-[12px] text-[#8A7B70]">
                Đang hiển thị:{" "}
                <span className="font-medium text-[#F2C9A5]">{activeScene.building}</span> •{" "}
                {activeScene.specBadge}
              </p>
            </div>
          </div>

          {/* RIGHT: Interactive Drag-to-Explore 3D Orbital Architectural Showcase */}
          <div className="animate-enter-3d-delay perspective-hero relative flex flex-col items-center justify-center py-6">
            <div
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className={`preserve-3d relative flex h-[360px] w-full max-w-[520px] select-none items-center justify-center transition-transform duration-200 ease-out will-change-transform sm:h-[460px] ${
                isDragging ? "cursor-grabbing" : "cursor-grab"
              }`}
              style={{
                transform: `translate3d(0, ${scroll3d.stageTranslateY}px, 0) rotateX(${combinedRotateX}deg) rotateY(${combinedRotateY}deg) scale(${scroll3d.stageScale})`,
              }}
            >
              {/* Outer Glowing 3D Orbital Ring 1 */}
              <div
                aria-hidden="true"
                className="orbit-ring-primary pointer-events-none absolute h-[320px] w-[470px] rounded-full border border-[#F2C9A5]/50 shadow-[0_0_45px_rgba(242,201,165,0.28)] sm:h-[380px] sm:w-[560px]"
              />
              {/* Outer Glowing 3D Orbital Ring 2 */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute h-[280px] w-[420px] rounded-full border border-[#C67B48]/40 sm:h-[340px] sm:w-[500px]"
                style={{ transform: "rotateX(76deg) rotateZ(-14deg) translateZ(-12px)" }}
              />

              {/* Central 3D Illuminated Architectural Orb */}
              <div className="relative h-[270px] w-[270px] overflow-hidden rounded-full border border-[#F2C9A5]/35 bg-[#1B120D] shadow-[inset_-24px_-24px_60px_rgba(0,0,0,0.85),0_0_80px_rgba(198,123,72,0.38)] sm:h-[340px] sm:w-[340px]">
                <img
                  key={activeScene.id}
                  src={activeScene.imageUrl}
                  alt={activeScene.building}
                  draggable={false}
                  className="h-full w-full object-cover transition-transform duration-700"
                />
                {/* Warm sunlit crescent shading (3D sphere illusion) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "radial-gradient(circle at 28% 25%, rgba(242,201,165,0.28) 0%, rgba(198,123,72,0.08) 38%, rgba(13,9,7,0.72) 88%)",
                  }}
                />
                <div className="absolute inset-x-0 bottom-6 px-6 text-center">
                  <span className="block text-[11px] font-medium tracking-[0.18em] text-[#F2C9A5] uppercase">
                    Quận {activeScene.district}
                  </span>
                  <p className="font-editorial mt-0.5 text-[20px] font-semibold text-white">
                    {activeScene.building}
                  </p>
                </div>
              </div>

              {/* Floating 3D Architectural Glass Shard — Top Left */}
              <div
                className="pointer-events-none absolute top-4 left-2 rounded-2xl border border-[#F2C9A5]/25 bg-[#1A110C]/80 px-4 py-2.5 text-left backdrop-blur-xl sm:top-6 sm:left-0"
                style={{
                  transform: `translate3d(0, ${scroll3d.floatOffsetSlow}px, 58px)`,
                }}
              >
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#F2C9A5]">
                  <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{activeScene.specBadge}</span>
                </div>
                <p className="mt-0.5 text-[15px] font-semibold text-white">
                  Từ {activeScene.priceTag}
                </p>
              </div>

              {/* Floating 3D Architectural Glass Shard — Bottom Right */}
              <div
                className="pointer-events-none absolute right-2 bottom-4 flex items-center gap-2.5 rounded-2xl border border-[#F2C9A5]/25 bg-[#1A110C]/85 px-4 py-2.5 text-left backdrop-blur-xl sm:right-0 sm:bottom-6"
                style={{
                  transform: `translate3d(0, ${scroll3d.floatOffsetFast * 0.55}px, 72px)`,
                }}
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#F2C9A5] text-[#1A110C]">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[13px] font-semibold text-white">0đ phí môi giới</p>
                  <p className="text-[11px] text-[#B8A99D]">50+ tòa nhà Hà Nội</p>
                </div>
              </div>
            </div>

            {/* Orbit-style bottom-right "Drag to Explore" cue */}
            <div className="mt-2 flex w-full max-w-[520px] items-center justify-end gap-2 text-[12px] text-[#A8998E]">
              <Hand className="h-3.5 w-3.5 text-[#F2C9A5]" aria-hidden="true" />
              <span>Kéo khối 3D hoặc cuộn chuột để khám phá</span>
            </div>
          </div>
        </div>

        {/* Sleek Warm Obsidian Quick Search Bar */}
        <form
          onSubmit={handleSubmit}
          className="mx-auto mt-10 grid max-w-[860px] grid-cols-1 gap-3 rounded-[24px] border border-[#F2C9A5]/18 bg-[#16100D]/90 p-3 backdrop-blur-xl sm:grid-cols-[1fr_1fr_auto] sm:rounded-full sm:p-2"
          aria-label="Tìm kiếm nhanh văn phòng tại Hà Nội"
        >
          <label className="flex items-center gap-2.5 rounded-2xl px-4 py-2 text-left transition-colors focus-within:bg-white/[0.04] sm:rounded-full">
            <MapPin className="h-4 w-4 shrink-0 text-[#F2C9A5]" aria-hidden="true" />
            <div className="w-full">
              <span className="block text-[11px] font-medium tracking-wide text-[#A8998E] uppercase">
                Khu vực Hà Nội
              </span>
              <select
                value={district}
                onChange={(e) => setDistrict(e.target.value as District | "Tất cả")}
                className="cursor-pointer w-full bg-transparent text-[14px] font-medium text-[#FAF5F0] focus:outline-none"
              >
                <option value="Tất cả" className="bg-[#16100D] text-[#FAF5F0]">
                  Tất cả 6 quận trung tâm
                </option>
                {DISTRICTS.map((d) => (
                  <option key={d} value={d} className="bg-[#16100D] text-[#FAF5F0]">
                    Quận {d}
                  </option>
                ))}
              </select>
            </div>
          </label>

          <label className="flex items-center gap-2.5 rounded-2xl border-t border-[#F2C9A5]/12 px-4 py-2 text-left transition-colors focus-within:bg-white/[0.04] sm:rounded-full sm:border-t-0 sm:border-l">
            <Search className="h-4 w-4 shrink-0 text-[#F2C9A5]" aria-hidden="true" />
            <div className="w-full">
              <span className="block text-[11px] font-medium tracking-wide text-[#A8998E] uppercase">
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
            className="cursor-pointer inline-flex items-center justify-center gap-2 rounded-2xl bg-[#F2C9A5] px-6 py-3 text-[14px] font-semibold text-[#1A110C] transition-colors hover:bg-[#F7D8BC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2C9A5] sm:rounded-full"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            <span>Tìm ngay</span>
          </button>
        </form>
      </div>
    </section>
  );
}
