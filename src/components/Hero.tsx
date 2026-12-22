import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Building2,
  ChevronDown,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { DISTRICTS, OFFICE_TYPES, type District, type OfficeType } from "../types/office";
import { computeTiltState, NEUTRAL_TILT, type TiltState } from "../lib/tilt3d";
import { computeHeroScroll3D } from "../lib/scroll3d";

interface HeroProps {
  onQuickSearch: (district: District | "Tất cả", type: OfficeType | "Tất cả") => void;
  onOpenBooking: () => void;
}

export function Hero({ onQuickSearch, onOpenBooking }: HeroProps) {
  const [district, setDistrict] = useState<District | "Tất cả">("Tất cả");
  const [type, setType] = useState<OfficeType | "Tất cả">("Tất cả");
  const [stageTilt, setStageTilt] = useState<TiltState>(NEUTRAL_TILT);
  const [stageHovered, setStageHovered] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) {
      setScrollProgress(1);
      return;
    }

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

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    const normX = (e.clientX - rect.left) / rect.width;
    const normY = (e.clientY - rect.top) / rect.height;
    setStageTilt(computeTiltState(normX, normY, 8));
  };

  const handleStagePointerLeave = () => {
    setStageHovered(false);
    setStageTilt(NEUTRAL_TILT);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onQuickSearch(district, type);
  };

  const scroll3d = computeHeroScroll3D(scrollProgress);
  const combinedRotateX = Number(
    (stageHovered ? stageTilt.rotateX : scroll3d.stageRotateX).toFixed(2)
  );
  const combinedRotateY = Number(
    (stageHovered ? stageTilt.rotateY : scroll3d.stageRotateY).toFixed(2)
  );

  return (
    <section className="relative overflow-hidden bg-black pt-[88px] pb-24 text-[#F5F5F7] sm:pt-[104px] sm:pb-32">
      {/* 3D Perspective Architectural Floor Grid */}
      <div
        aria-hidden="true"
        className="hero-grid-3d pointer-events-none absolute inset-x-0 top-[260px] h-[520px] opacity-60"
      />

      {/* Multi-layer ambient studio lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-12 left-1/2 h-[540px] w-[960px] -translate-x-1/2 rounded-full bg-[#0071E3]/22 blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[380px] right-[-10%] h-[380px] w-[520px] rounded-full bg-[#5E5CE6]/18 blur-[120px]"
      />

      <div className="relative mx-auto max-w-[1140px] px-5 text-center sm:px-8">
        {/* Headline block enters from 3D depth on load & gently recedes on scroll */}
        <div
          className="animate-enter-3d will-change-transform"
          style={{
            transform: `translate3d(0, ${scroll3d.headlineTranslateY}px, 0)`,
            opacity: scroll3d.headlineOpacity,
          }}
        >
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-1.5 text-[13px] font-medium text-white/85">
            <Sparkles className="h-3.5 w-3.5 text-[#2997FF]" aria-hidden="true" />
            <span>Chương Mở Đầu • Không Gian Doanh Nghiệp Hà Nội</span>
          </div>

          <h1 className="mx-auto max-w-[940px] text-[38px] leading-[1.05] font-semibold tracking-[-0.032em] text-white sm:text-[60px] lg:text-[74px]">
            Mỗi trụ sở lớn.
            <span className="block bg-gradient-to-b from-white via-white/90 to-white/50 bg-clip-text text-transparent">
              Bắt đầu từ một không gian đúng.
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-[650px] text-[16px] leading-[1.55] text-[#A1A1A6] sm:text-[19px]">
            V-Office kết nối hơn 50 tòa nhà hạng A, B, văn phòng trọn gói và coworking tại 6 quận
            trung tâm Hà Nội — minh bạch giá thuê, 0đ phí môi giới.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
            <a
              href="#cau-chuyen"
              className="cursor-pointer inline-flex items-center gap-2 rounded-full bg-[#0071E3] px-7 py-3 text-[15px] font-medium text-white transition-colors hover:bg-[#0077ED] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2997FF] focus-visible:ring-offset-2 focus-visible:ring-offset-black"
            >
              <span>Khám phá câu chuyện</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={onOpenBooking}
              className="cursor-pointer inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.06] px-7 py-3 text-[15px] font-medium text-white transition-colors hover:bg-white/[0.12] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
            >
              <span>Đặt lịch xem miễn phí</span>
            </button>
          </div>

          {/* Sleek Apple-style quick search bar */}
          <form
            onSubmit={handleSubmit}
            className="mx-auto mt-9 grid max-w-[820px] grid-cols-1 gap-3 rounded-[24px] border border-white/15 bg-[#1D1D1F]/80 p-3 backdrop-blur-xl sm:grid-cols-[1fr_1fr_auto] sm:rounded-full sm:p-2"
            aria-label="Tìm kiếm nhanh văn phòng tại Hà Nội"
          >
            <label className="flex items-center gap-2.5 rounded-2xl px-4 py-2 text-left transition-colors focus-within:bg-white/[0.06] sm:rounded-full">
              <MapPin className="h-4 w-4 shrink-0 text-[#2997FF]" aria-hidden="true" />
              <div className="w-full">
                <span className="block text-[11px] font-medium tracking-wide text-[#A1A1A6] uppercase">
                  Khu vực Hà Nội
                </span>
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value as District | "Tất cả")}
                  className="cursor-pointer w-full bg-transparent text-[14px] font-medium text-white focus:outline-none"
                >
                  <option value="Tất cả" className="bg-[#1D1D1F] text-white">
                    Tất cả 6 quận trung tâm
                  </option>
                  {DISTRICTS.map((d) => (
                    <option key={d} value={d} className="bg-[#1D1D1F] text-white">
                      Quận {d}
                    </option>
                  ))}
                </select>
              </div>
            </label>

            <label className="flex items-center gap-2.5 rounded-2xl border-t border-white/10 px-4 py-2 text-left transition-colors focus-within:bg-white/[0.06] sm:rounded-full sm:border-t-0 sm:border-l">
              <Search className="h-4 w-4 shrink-0 text-[#2997FF]" aria-hidden="true" />
              <div className="w-full">
                <span className="block text-[11px] font-medium tracking-wide text-[#A1A1A6] uppercase">
                  Loại hình
                </span>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as OfficeType | "Tất cả")}
                  className="cursor-pointer w-full bg-transparent text-[14px] font-medium text-white focus:outline-none"
                >
                  <option value="Tất cả" className="bg-[#1D1D1F] text-white">
                    Mọi loại hình văn phòng
                  </option>
                  {OFFICE_TYPES.map((t) => (
                    <option key={t} value={t} className="bg-[#1D1D1F] text-white">
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </label>

            <button
              type="submit"
              className="cursor-pointer inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-6 py-3 text-[14px] font-semibold text-[#1D1D1F] transition-colors hover:bg-[#E8E8ED] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2997FF] sm:rounded-full"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              <span>Tìm ngay</span>
            </button>
          </form>
        </div>

        {/* Interactive Scroll-Driven 3D Architectural Stage */}
        <div
          ref={stageRef}
          onPointerEnter={() => setStageHovered(true)}
          onPointerMove={handleStagePointerMove}
          onPointerLeave={handleStagePointerLeave}
          className="animate-enter-3d-delay perspective-hero relative mx-auto mt-11 max-w-[1040px]"
        >
          <div
            className="preserve-3d relative rounded-[30px] border border-white/18 bg-[#111113] p-2.5 shadow-[0_45px_110px_rgba(0,113,227,0.18),0_35px_90px_rgba(0,0,0,0.8)] transition-transform duration-200 ease-out will-change-transform sm:p-3.5"
            style={{
              transform: `translate3d(0, ${scroll3d.stageTranslateY}px, 0) rotateX(${combinedRotateX}deg) rotateY(${combinedRotateY}deg) scale(${scroll3d.stageScale})`,
            }}
          >
            <div className="relative overflow-hidden rounded-[22px] bg-[#1D1D1F]">
              <img
                src="https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1800&q=85"
                alt="Không gian văn phòng hạng A hiện đại của V-Office tại Hà Nội"
                className="h-[270px] w-full object-cover sm:h-[430px] lg:h-[510px]"
                loading="eager"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent"
              />
              {/* Specular light sweep following scroll & pointer */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                style={{
                  opacity: stageHovered ? 1 : 0.45,
                  background: `radial-gradient(circle at ${
                    stageHovered ? stageTilt.glareX : 50 + (1 - scrollProgress) * 20
                  }% ${
                    stageHovered ? stageTilt.glareY : 25 + scrollProgress * 35
                  }%, rgba(255,255,255,0.26), transparent 55%)`,
                }}
              />
            </div>

            {/* 3D Floating Layer 1 — Top Left (parallax slow) */}
            <div
              className="pointer-events-none absolute top-7 left-7 hidden rounded-2xl border border-white/20 bg-black/70 px-4 py-3 text-left backdrop-blur-xl sm:block"
              style={{
                transform: `translate3d(0, ${scroll3d.floatOffsetSlow}px, 52px)`,
              }}
            >
              <div className="flex items-center gap-2 text-[12px] font-medium text-[#2997FF]">
                <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Capital Place • Ba Đình</span>
              </div>
              <p className="mt-0.5 text-[14px] font-semibold text-white">
                Chứng chỉ xanh LEED Gold
              </p>
            </div>

            {/* 3D Floating Layer 2 — Bottom Left (parallax fast) */}
            <div
              className="pointer-events-none absolute bottom-7 left-7 hidden rounded-2xl border border-white/15 bg-white/12 px-4 py-3 text-left backdrop-blur-xl md:block"
              style={{
                transform: `translate3d(0, ${scroll3d.floatOffsetFast}px, 76px)`,
              }}
            >
              <p className="text-[11px] font-medium tracking-wider text-white/75 uppercase">
                Hệ sinh thái Hà Nội
              </p>
              <p className="mt-0.5 text-[22px] font-semibold tracking-tight text-white">
                50+ <span className="text-[13px] font-normal text-white/80">tòa nhà Hạng A & B</span>
              </p>
            </div>

            {/* 3D Floating Layer 3 — Bottom Right (parallax slow) */}
            <div
              className="pointer-events-none absolute right-7 bottom-7 hidden items-center gap-2.5 rounded-2xl border border-white/20 bg-black/75 px-4 py-3 text-left backdrop-blur-xl sm:flex"
              style={{
                transform: `translate3d(0, ${scroll3d.floatOffsetSlow}px, 56px)`,
              }}
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0071E3] text-white">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-[13px] font-semibold text-white">0đ phí môi giới</p>
                <p className="text-[12px] text-white/70">Báo giá gốc chủ đầu tư</p>
              </div>
            </div>
          </div>

          <a
            href="#cau-chuyen"
            className="mt-7 inline-flex items-center gap-1.5 text-[13px] text-[#86868B] transition-colors hover:text-white"
          >
            <span>Cuộn chuột xuống để trải nghiệm chiều sâu 3D</span>
            <ChevronDown className="h-4 w-4 animate-bounce" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
