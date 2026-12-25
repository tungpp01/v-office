import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  MapPin,
  Phone,
  Search,
  ShieldCheck,
} from "lucide-react";
import { DISTRICTS, OFFICE_TYPES, type District, type OfficeType } from "../types/office";
import {
  clamp01,
  computeCoverSize,
  computeTimelineTarget,
  computeVideoFlightState,
  easeInOutQuad,
  evaluateSceneLayer,
  getScrollYForTimelineT,
  mapScenePointToScreen,
  SCENE_KEYFRAMES,
  T_END,
} from "../lib/elevatorScroll";
import { trackCallClick } from "../lib/tracking";

interface SceneStill {
  k: number;
  stopCode: string;
  railLabel: string;
  counterLabel: string;
  targetT: number;
  imageUrl: string;
  imageAlt: string;
}

interface SceneTagSpec {
  id: string;
  text: string;
  k: number;
  u: number;
  v: number;
  tIn: number;
  tOut: number;
}

const SCENE_STILLS: SceneStill[] = [
  {
    k: 0,
    stopCode: "01",
    railLabel: "TOÀN CẢNH",
    counterLabel: "TÒA NHÀ VIỆT Á",
    targetT: 0,
    imageUrl: "/images/elevator/scene-0-tower-day.jpg",
    imageAlt: "Toàn cảnh tòa nhà văn phòng V-Office ban ngày tại Hà Nội",
  },
  {
    k: 1,
    stopCode: "02",
    railLabel: "LỐI VÀO",
    counterLabel: "KHU ĐÓN TIẾP",
    targetT: 2.35,
    imageUrl: "/images/elevator/scene-1-entrance-lounge.jpg",
    imageAlt: "Lối vào và khu đón tiếp khách hàng tại V-Office",
  },
  {
    k: 2,
    stopCode: "03",
    railLabel: "LỄ TÂN",
    counterLabel: "SẢNH LỄ TÂN",
    targetT: 3.9,
    imageUrl: "/images/elevator/scene-2-reception.jpg",
    imageAlt: "Quầy lễ tân song ngữ và khu tiếp nhận thư từ V-Office",
  },
  {
    k: 3,
    stopCode: "04",
    railLabel: "COWORKING",
    counterLabel: "KHÔNG GIAN CHUNG",
    targetT: 5.9,
    imageUrl: "/images/elevator/scene-3-coworking-pantry.jpg",
    imageAlt: "Không gian làm việc chung và khu pantry V-Office",
  },
  {
    k: 4,
    stopCode: "05",
    railLabel: "PHÒNG RIÊNG",
    counterLabel: "TRỌN GÓI TẦNG 6",
    targetT: 7.5,
    imageUrl: "/images/elevator/scene-4-private-offices.jpg",
    imageAlt: "Hệ thống phòng làm việc riêng trọn gói tại V-Office",
  },
  {
    k: 5,
    stopCode: "06",
    railLabel: "PHÒNG HỌP",
    counterLabel: "PHÒNG HỌP TIÊU CHUẨN",
    targetT: 8.75,
    imageUrl: "/images/elevator/scene-5-meeting-room.jpg",
    imageAlt: "Phòng họp tiêu chuẩn doanh nghiệp tại V-Office Hà Nội",
  },
  {
    k: 6,
    stopCode: "07",
    railLabel: "LIÊN HỆ",
    counterLabel: "V-OFFICE HÀ NỘI",
    targetT: 10,
    imageUrl: "/images/elevator/scene-6-tower-night.jpg",
    imageAlt: "Tòa nhà văn phòng V-Office về đêm tại Hà Nội",
  },
];

// Spatial scene tags using ONLY real V-Office facts & calibrated (u, v) coordinates
const SCENE_TAGS: SceneTagSpec[] = [
  { id: "t1", text: "SỐ 9 PHỐ DUY TÂN", k: 1, u: 0.28, v: 0.66, tIn: 2.05, tOut: 2.75 },
  { id: "t2", text: "0Đ PHÍ MÔI GIỚI", k: 1, u: 0.72, v: 0.64, tIn: 2.2, tOut: 2.75 },
  { id: "t3", text: "LỄ TÂN SONG NGỮ", k: 2, u: 0.48, v: 0.56, tIn: 3.55, tOut: 4.35 },
  { id: "t4", text: "VĂN PHÒNG ẢO 1,2TR", k: 2, u: 0.78, v: 0.62, tIn: 3.72, tOut: 4.35 },
  { id: "t5", text: "PANTRY & TRÀ CAFÉ", k: 3, u: 0.34, v: 0.56, tIn: 5.35, tOut: 6.45 },
  { id: "t6", text: "COWORKING 1,8TR/CHỖ", k: 3, u: 0.72, v: 0.62, tIn: 5.55, tOut: 6.45 },
  { id: "t7", text: "TRỌN GÓI TỪ 6,5TR", k: 4, u: 0.48, v: 0.52, tIn: 6.95, tOut: 8.05 },
  { id: "t8", text: "BÀN GIAO TRONG 24H", k: 4, u: 0.74, v: 0.62, tIn: 7.15, tOut: 8.05 },
  { id: "t9", text: "PHÒNG HỌP TIÊU CHUẨN", k: 5, u: 0.46, v: 0.62, tIn: 8.5, tOut: 9.08 },
];

interface ElevatorHeroProps {
  onQuickSearch: (district: District | "Tất cả", type: OfficeType | "Tất cả") => void;
  onOpenBooking: () => void;
}

export function ElevatorHero({ onQuickSearch, onOpenBooking }: ElevatorHeroProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const targetTRef = useRef(0);
  const curTRef = useRef(0);
  const videoReadyRef = useRef(false);
  const lastVideoSeekRef = useRef(-1);

  const [curT, setCurT] = useState(0);
  const [videoLoaded, setVideoLoaded] = useState(false);
  const [viewport, setViewport] = useState({ W: 1440, H: 900 });
  const [reducedMotion, setReducedMotion] = useState(false);
  const [manualStopIndex, setManualStopIndex] = useState(0);
  const [district, setDistrict] = useState<District | "Tất cả">("Tất cả");
  const [type, setType] = useState<OfficeType | "Tất cả">("Tất cả");

  // Detect prefers-reduced-motion
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePref = () => setReducedMotion(mq.matches);
    updatePref();
    mq.addEventListener?.("change", updatePref);
    return () => mq.removeEventListener?.("change", updatePref);
  }, []);

  // Track viewport size for exact cover-fit & pan clamping
  useEffect(() => {
    const syncSize = () => {
      setViewport({ W: window.innerWidth || 1440, H: window.innerHeight || 900 });
    };
    syncSize();
    window.addEventListener("resize", syncSize, { passive: true });
    return () => window.removeEventListener("resize", syncSize);
  }, []);

  // Continuous 60fps damped lerp loop (cur += (target - cur) * 0.085) + video scroll scrubbing
  useEffect(() => {
    if (reducedMotion) return;

    let rafId = 0;

    const updateTargetFromScroll = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      targetTRef.current = computeTimelineTarget(rect.top, rect.height, window.innerHeight);
    };

    const tick = () => {
      const target = targetTRef.current;
      let cur = curTRef.current;
      const diff = target - cur;

      if (Math.abs(diff) < 0.0005) {
        cur = target;
      } else {
        cur += diff * 0.11;
      }

      if (Math.abs(cur - curTRef.current) > 0.0002 || cur === target) {
        const changed = Math.abs(cur - curTRef.current) > 0.0004;
        curTRef.current = cur;
        if (changed) {
          setCurT(cur);
        }

        // Scrub real uploaded video smoothly across the entire timeline t in [0 .. 10]
        const video = videoRef.current;
        if (video && videoReadyRef.current && Number.isFinite(video.duration) && video.duration > 0) {
          const vState = computeVideoFlightState(cur);
          const desiredTime = clamp01(vState.normalizedTime) * Math.max(0.1, video.duration - 0.04);
          if (Math.abs(desiredTime - lastVideoSeekRef.current) > 0.016 && !video.seeking) {
            lastVideoSeekRef.current = desiredTime;
            try {
              video.currentTime = desiredTime;
            } catch {
              // ignore seek errors while buffering
            }
          }
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    updateTargetFromScroll();
    curTRef.current = targetTRef.current;
    setCurT(curTRef.current);

    window.addEventListener("scroll", updateTargetFromScroll, { passive: true });
    window.addEventListener("resize", updateTargetFromScroll, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", updateTargetFromScroll);
      window.removeEventListener("resize", updateTargetFromScroll);
    };
  }, [reducedMotion]);

  const t = reducedMotion ? SCENE_STILLS[manualStopIndex]?.targetT ?? 0 : curT;
  const cover = computeCoverSize(viewport.W, viewport.H);
  const layers = SCENE_KEYFRAMES.map((keys, k) =>
    evaluateSceneLayer(k, keys, t, viewport.W, viewport.H, cover)
  );
  const videoState = reducedMotion
    ? { opacity: 0, normalizedTime: 0, active: false }
    : computeVideoFlightState(t);

  // Determine active stop index from timeline t
  const activeStopIndex =
    t < 1.7 ? 0 : t < 3.4 ? 1 : t < 4.55 ? 2 : t < 6.7 ? 3 : t < 8.2 ? 4 : t < 9.25 ? 5 : 6;
  const activeStop = SCENE_STILLS[activeStopIndex] ?? SCENE_STILLS[0];

  // Hero opening exit (blur + rise out smoothly as user begins scrolling at t in [0.6 .. 1.5])
  const hk = clamp01((t - 0.6) / 0.9);
  // Finale entrance at t >= 8.8
  const isFinale = t >= 8.8;
  // Night tower vertical warm light trace (t in [9.5 .. 10])
  const traceProgress = easeInOutQuad(clamp01((t - 9.5) / 0.5));
  const traceOpacity = Math.min(1, clamp01((t - 9.5) / 0.5) * 3);
  const nightLayer = layers[6];
  const traceTop = mapScenePointToScreen(0.615, 0.14, viewport.W, viewport.H, cover, nightLayer);
  const traceBottom = mapScenePointToScreen(0.615, 0.87, viewport.W, viewport.H, cover, nightLayer);
  const traceHeight = Math.max(0, traceBottom.y - traceTop.y);

  // Bottom dashes active index (0..4)
  const showDashes = t >= 1.7 && t < 9.15;
  const activeDash = t < 3.3 ? 0 : t < 4.55 ? 1 : t < 6.6 ? 2 : t < 8.1 ? 3 : 4;

  const handleJumpToStop = (stopIdx: number) => {
    if (reducedMotion) {
      setManualStopIndex(stopIdx);
      return;
    }
    const el = containerRef.current;
    if (!el) return;
    const docTop = window.scrollY + el.getBoundingClientRect().top;
    const targetY = getScrollYForTimelineT(
      docTop,
      el.offsetHeight,
      window.innerHeight,
      SCENE_STILLS[stopIdx]?.targetT ?? 0
    );
    window.scrollTo({ top: targetY, behavior: "smooth" });
  };

  const handleSkipBelow = () => {
    document.getElementById("dich-vu")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onQuickSearch(district, type);
  };

  return (
    <section
      ref={containerRef}
      aria-label="Hành trình đi thang máy tham quan văn phòng V-Office Hà Nội"
      className={`relative bg-[#0B1F33] text-white ${
        reducedMotion ? "min-h-[780px]" : "h-[560vh]"
      }`}
    >
      {/* Sticky full-viewport stage */}
      <div
        className={`${
          reducedMotion ? "relative min-h-[780px]" : "sticky top-0 h-screen"
        } w-full overflow-hidden bg-[#0F2942]`}
      >
        {/* 1. Seven Keyframe Still Layers (always underneath; crisp hero at t=0, night tower at t=10, instant fallback while video loads) */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {SCENE_STILLS.map((still, k) => {
            const layer = layers[k];
            return (
              <div
                key={still.k}
                aria-hidden="true"
                className="absolute inset-0 will-change-transform"
                style={{
                  opacity: layer.opacity,
                  visibility: layer.visible ? "visible" : "hidden",
                  transform: `translate3d(${layer.panX * viewport.W}px, ${
                    layer.panY * viewport.H
                  }px, 0) scale(${layer.scale})`,
                  transformOrigin: "50% 50%",
                }}
              >
                <img
                  src={still.imageUrl}
                  alt={still.imageAlt}
                  className="absolute top-1/2 left-1/2 block max-w-none -translate-x-1/2 -translate-y-1/2"
                  style={{ width: `${cover.iw}px`, height: `${cover.ih}px` }}
                  loading={k <= 1 || k === 6 ? "eager" : "lazy"}
                />
              </div>
            );
          })}

          {/* 2. Scroll-Scrubbed Real Video Layer (/videos/elevator-ride.mp4) — active immediately from top */}
          {!reducedMotion && (
            <video
              ref={videoRef}
              src="/videos/elevator-ride.mp4"
              poster="/images/elevator/scene-0-tower-day.jpg"
              muted
              playsInline
              preload="auto"
              onLoadedMetadata={(e) => {
                videoReadyRef.current = true;
                setVideoLoaded(true);
                const v = e.currentTarget;
                if (v.currentTime === 0) {
                  try {
                    v.currentTime = 0.001;
                  } catch {
                    // ignore
                  }
                }
              }}
              onCanPlay={() => {
                videoReadyRef.current = true;
                setVideoLoaded(true);
              }}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover"
              style={{
                opacity: videoLoaded ? videoState.opacity : 0,
                visibility: videoLoaded && videoState.active ? "visible" : "hidden",
              }}
            />
          )}

          {/* 3. Night Tower Warm Vertical Light Trace (#trace at t in [9.5 .. 10]) */}
          {nightLayer.visible && traceOpacity > 0.01 && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute w-[3px] -ml-[1.5px] rounded-full"
              style={{
                left: `${traceTop.x}px`,
                top: `${traceTop.y}px`,
                height: `${traceHeight}px`,
                transformOrigin: "50% 100%",
                transform: `scaleY(${traceProgress})`,
                opacity: traceOpacity,
                background:
                  "linear-gradient(0deg, rgba(245,193,138,0.25), #FFF6E6 70%, #FFFFFF)",
                boxShadow:
                  "0 0 14px rgba(245,193,138,0.95), 0 0 32px rgba(180,105,44,0.6)",
              }}
            />
          )}

          {/* 4. Top/Bottom Readability Shade */}
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(11,31,51,0.62) 0%, rgba(11,31,51,0.18) 28%, rgba(11,31,51,0.18) 70%, rgba(11,31,51,0.72) 100%)",
            }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(100deg, rgba(11,31,51,0.78) 0%, rgba(15,41,66,0.35) 55%, rgba(11,31,51,0.12) 100%)",
            }}
          />
        </div>

        {/* 5. Spatial Scene Tags (stem + glowing dot mapped to (u, v) and clamped inside viewport) */}
        <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
          {SCENE_TAGS.map((tag) => {
            const layer = layers[tag.k];
            const show =
              t >= tag.tIn &&
              t <= tag.tOut &&
              (videoLoaded && videoState.opacity > 0.8 ? true : layer.opacity > 0.35);
            const pos = mapScenePointToScreen(
              tag.u,
              tag.v,
              viewport.W,
              viewport.H,
              cover,
              videoLoaded && videoState.opacity > 0.8
                ? { scale: 1, panX: 0, panY: 0 }
                : layer
            );
            const safeX = Math.max(96, Math.min(viewport.W - 96, pos.x));
            const safeY = Math.max(120, Math.min(viewport.H - 120, pos.y));
            return (
              <div
                key={tag.id}
                aria-hidden={!show}
                className="absolute flex flex-col items-center transition-opacity duration-400"
                style={{
                  left: `${safeX}px`,
                  top: `${safeY}px`,
                  transform: "translate(-50%, -100%)",
                  opacity: show ? 1 : 0,
                }}
              >
                <span
                  className={`rounded-full border border-white/35 bg-[#0B1F33]/75 px-3 py-1 text-[10px] font-semibold tracking-[0.16em] text-white backdrop-blur-md transition-transform duration-500 sm:text-[11px] ${
                    show ? "translate-y-0 scale-100" : "translate-y-2 scale-90"
                  }`}
                >
                  {tag.text}
                </span>
                <i
                  className="block w-px bg-white/80 transition-all duration-500"
                  style={{ height: show ? "38px" : "0px" }}
                />
                <b
                  className="block h-2 w-2 rounded-full bg-[#F5C18A] shadow-[0_0_10px_rgba(245,193,138,0.95)] transition-transform duration-300"
                  style={{ transform: show ? "scale(1)" : "scale(0)" }}
                />
              </div>
            );
          })}
        </div>

        {/* 6. Real DOM Interactive UI Layer */}
        <div className="relative z-20 mx-auto flex h-full max-w-[1320px] flex-col justify-between px-5 pt-[86px] pb-6 sm:px-8 sm:pt-[96px] sm:pb-8">
          {/* Top Bar: Quick Skip Button */}
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#0B1F33]/60 px-3.5 py-1.5 text-[12px] font-medium text-white backdrop-blur-md">
              <Building2 className="h-3.5 w-3.5 text-[#F5C18A]" aria-hidden="true" />
              <span>Hệ thống 10 cơ sở văn phòng trực tiếp tại 7 quận Hà Nội</span>
            </span>

            <button
              type="button"
              onClick={handleSkipBelow}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-[#0B1F33]/60 px-3.5 py-1.5 text-[12px] font-semibold text-white backdrop-blur-md transition-colors hover:bg-white hover:text-[#0F2942]"
            >
              <span>Xem ngay 10 tòa nhà</span>
              <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {/* Center Stage: Opening Hero (t < 1.65) & Night Finale (t >= 9.25) */}
          <div className="relative my-auto min-h-[260px] py-4">
            {/* Opening Hero Copy (blurs & rises out smoothly on scroll) */}
            <div
              className="max-w-[700px] transition-none"
              style={{
                opacity: 1 - hk,
                filter: hk > 0.01 ? `blur(${(hk * 8).toFixed(1)}px)` : undefined,
                transform: `translate3d(0, ${(-hk * 30).toFixed(1)}px, 0)`,
                pointerEvents: hk > 0.5 ? "none" : "auto",
              }}
            >
              <h1 className="text-[32px] leading-[1.15] font-bold tracking-[-0.02em] text-white sm:text-[50px] lg:text-[56px]">
                Cho Thuê Văn Phòng Hà Nội
                <span className="mt-1.5 block font-semibold text-[#F5C18A]">
                  Trọn Gói · Trực Tiếp · Giá Gốc.
                </span>
              </h1>

              <p className="mt-4 max-w-[580px] text-[15px] leading-relaxed text-slate-100 sm:text-[17px]">
                Đầy đủ mô hình từ <strong>Văn phòng ảo (từ 1,2tr/tháng)</strong>,{" "}
                <strong>Coworking</strong>, <strong>Văn phòng trọn gói</strong> đến mặt sàn truyền
                thống tại Cầu Giấy, Đống Đa, Ba Đình, Thanh Xuân, Nam Từ Liêm, Hà Đông & Hoàng Mai.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] font-medium text-white/95">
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

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onOpenBooking}
                  className="cursor-pointer inline-flex items-center gap-2 rounded-full bg-[#F5C18A] px-6 py-3 text-[14px] font-bold text-[#0F2942] shadow-[0_12px_30px_rgba(245,193,138,0.3)] transition-colors hover:bg-[#F9D5AE]"
                >
                  <span>Nhận báo giá trong 15 phút</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <a
                  href="tel:0896928111"
                  onClick={() => trackCallClick("elevator_hero_open")}
                  className="inline-flex items-center gap-2 rounded-full border border-white/35 bg-[#0B1F33]/50 px-5 py-3 text-[14px] font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/20"
                >
                  <Phone className="h-4 w-4 text-[#F5C18A]" aria-hidden="true" />
                  <span>Gọi 0896928111</span>
                </a>
              </div>
            </div>

            {/* Night Finale Copy (staggered blur-rise in at t >= 9.25) */}
            <div
              className="absolute inset-x-0 top-1/2 max-w-[660px] -translate-y-1/2"
              style={{ pointerEvents: isFinale ? "auto" : "none" }}
              aria-hidden={!isFinale}
            >
              <p
                className="text-[12px] font-semibold tracking-[0.22em] text-[#F5C18A] uppercase transition-all duration-700"
                style={{
                  opacity: isFinale ? 1 : 0,
                  filter: isFinale ? "blur(0px)" : "blur(10px)",
                  transform: isFinale ? "none" : "translateY(24px)",
                }}
              >
                V-Office Hà Nội • 10 cơ sở tại 7 quận
              </p>
              <h2
                className="mt-2.5 text-[30px] leading-[1.15] font-bold tracking-[-0.02em] text-white transition-all delay-75 duration-700 sm:text-[46px]"
                style={{
                  opacity: isFinale ? 1 : 0,
                  filter: isFinale ? "blur(0px)" : "blur(10px)",
                  transform: isFinale ? "none" : "translateY(24px)",
                }}
              >
                Sẵn Sàng Nâng Cấp Văn Phòng Tại Hà Nội?
              </h2>
              <p
                className="mt-3 max-w-[540px] text-[15px] leading-relaxed text-slate-200 transition-all delay-150 duration-700 sm:text-[16px]"
                style={{
                  opacity: isFinale ? 1 : 0,
                  filter: isFinale ? "blur(0px)" : "blur(10px)",
                  transform: isFinale ? "none" : "translateY(24px)",
                }}
              >
                Nhận bộ đề xuất mặt bằng cá nhân hóa và lịch khảo sát miễn phí ngay hôm nay. Hotline
                24/7: <strong>0896928111</strong> • Email: <strong>officevietnamv@gmail.com</strong>.
              </p>
              <div
                className="mt-6 flex flex-wrap items-center gap-3 transition-all delay-200 duration-700"
                style={{
                  opacity: isFinale ? 1 : 0,
                  filter: isFinale ? "blur(0px)" : "blur(10px)",
                  transform: isFinale ? "none" : "translateY(24px)",
                }}
              >
                <button
                  type="button"
                  onClick={onOpenBooking}
                  className="cursor-pointer inline-flex items-center gap-2 rounded-full bg-[#F5C18A] px-6 py-3 text-[14px] font-bold text-[#0F2942] transition-colors hover:bg-[#F9D5AE]"
                >
                  <span>Nhận tư vấn miễn phí</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={handleSkipBelow}
                  className="cursor-pointer inline-flex items-center gap-2 rounded-full border border-white/40 bg-[#0B1F33]/50 px-5 py-3 text-[14px] font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/20"
                >
                  <span>Khám phá 10 cơ sở</span>
                  <ArrowDown className="h-4 w-4 text-[#F5C18A]" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Right-Side Vertical Rail (Desktop) */}
            <aside
              aria-label="Thanh hành trình thang máy V-Office"
              className="pointer-events-auto absolute top-1/2 right-0 hidden -translate-y-1/2 flex-col items-end gap-2 lg:flex"
            >
              <div className="rounded-[24px] border border-white/15 bg-[#0B1F33]/65 px-3 py-3.5 backdrop-blur-xl">
                <div className="mb-2 flex items-center justify-between gap-4 px-1.5 text-[10px] font-semibold tracking-[0.18em] text-slate-300 uppercase">
                  <span>Hành trình</span>
                  <span className="text-[#F5C18A]">{activeStop.stopCode}/07</span>
                </div>
                <div className="space-y-1">
                  {SCENE_STILLS.map((s, idx) => {
                    const active = idx === activeStopIndex;
                    return (
                      <button
                        key={s.k}
                        type="button"
                        onClick={() => handleJumpToStop(idx)}
                        className={`cursor-pointer flex w-full items-center justify-end gap-2.5 rounded-lg px-2 py-1 text-[11px] font-semibold tracking-[0.12em] transition-all ${
                          active
                            ? "bg-white text-[#0F2942]"
                            : "text-white/70 hover:bg-white/10 hover:text-white"
                        }`}
                      >
                        <span>{s.railLabel}</span>
                        <span
                          className={`h-2 w-2 rounded-full ${
                            active
                              ? "bg-[#B4692C] shadow-[0_0_0_3px_rgba(180,105,44,0.35)]"
                              : idx < activeStopIndex
                                ? "bg-[#F5C18A]"
                                : "bg-white/35"
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </aside>
          </div>

          {/* Bottom HUD: Status Counter + Dashes + Quick Search Bar (on Opening & Finale) */}
          <div className="space-y-3">
            {hk < 0.4 || isFinale ? (
              <form
                onSubmit={handleSubmit}
                aria-label="Tìm kiếm nhanh văn phòng Hà Nội"
                className="grid grid-cols-1 gap-2 rounded-[22px] border border-white/40 bg-white/96 p-2 text-[#0F172A] shadow-[0_20px_50px_rgba(0,0,0,0.28)] backdrop-blur-xl sm:grid-cols-[1fr_1fr_auto] sm:rounded-full"
              >
                <label className="flex items-center gap-2.5 rounded-full px-3.5 py-1.5 hover:bg-slate-50">
                  <MapPin className="h-4 w-4 shrink-0 text-[#B4692C]" aria-hidden="true" />
                  <div className="w-full text-left">
                    <span className="block text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                      Chọn quận Hà Nội
                    </span>
                    <select
                      aria-label="Chọn quận Hà Nội"
                      value={district}
                      onChange={(e) => setDistrict(e.target.value as District | "Tất cả")}
                      className="cursor-pointer w-full bg-transparent text-[13px] font-semibold text-[#0F2942] focus:outline-none"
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

                <label className="flex items-center gap-2.5 rounded-full border-t border-slate-100 px-3.5 py-1.5 hover:bg-slate-50 sm:border-t-0 sm:border-l">
                  <Search className="h-4 w-4 shrink-0 text-[#B4692C]" aria-hidden="true" />
                  <div className="w-full text-left">
                    <span className="block text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                      Loại hình văn phòng
                    </span>
                    <select
                      aria-label="Chọn loại hình văn phòng"
                      value={type}
                      onChange={(e) => setType(e.target.value as OfficeType | "Tất cả")}
                      className="cursor-pointer w-full bg-transparent text-[13px] font-semibold text-[#0F2942] focus:outline-none"
                    >
                      <option value="Tất cả">Mọi loại hình (Trọn gói, Ảo, Coworking...)</option>
                      {OFFICE_TYPES.map((oType) => (
                        <option key={oType} value={oType}>
                          {oType}
                        </option>
                      ))}
                    </select>
                  </div>
                </label>

                <button
                  type="submit"
                  className="cursor-pointer inline-flex items-center justify-center gap-2 rounded-full bg-[#0F2942] px-6 py-2.5 text-[13px] font-bold text-white transition-colors hover:bg-[#173A5E]"
                >
                  <Search className="h-4 w-4 text-[#F5C18A]" aria-hidden="true" />
                  <span>Tìm văn phòng</span>
                </button>
              </form>
            ) : (
              <div className="flex flex-wrap items-end justify-between gap-4">
                {/* Bottom-Left Real V-Office Counter Slot */}
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.2em] text-[#F5C18A] uppercase">
                    {t < 8.1 ? "V-OFFICE HÀ NỘI" : "10 CƠ SỞ · 7 QUẬN"}
                  </p>
                  <p className="mt-1 text-[22px] font-light tracking-[0.06em] text-white sm:text-[30px]">
                    {activeStop.counterLabel}
                  </p>
                </div>

                {/* Center 5 Dashes */}
                {showDashes && (
                  <div className="hidden items-center gap-2 pb-2 sm:flex" aria-hidden="true">
                    {[0, 1, 2, 3, 4].map((d) => (
                      <span
                        key={d}
                        className={`h-[2px] rounded-full transition-all duration-300 ${
                          d === activeDash ? "w-10 bg-[#F5C18A]" : "w-6 bg-white/35"
                        }`}
                      />
                    ))}
                  </div>
                )}

                {/* Right Real Progress Hint */}
                <p className="pb-1 text-[11px] font-semibold tracking-[0.18em] text-white/80 uppercase">
                  {Math.round((t / T_END) * 100)}% • Cuộn để di chuyển
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
