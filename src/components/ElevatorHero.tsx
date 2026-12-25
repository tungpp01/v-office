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
  computeElevatorFrame,
  computeElevatorProgress,
  getScrollTargetForScene,
} from "../lib/elevatorScroll";
import { trackCallClick } from "../lib/tracking";

interface ElevatorSceneConfig {
  id: string;
  stopCode: string;
  shortLabel: string;
  eyebrow: string;
  title: string;
  highlight: string;
  description: string;
  priceBadge?: string;
  metaBadge: string;
  imageUrl: string;
  imageAlt: string;
  showSearchBar?: boolean;
}

const ELEVATOR_SCENES: ElevatorSceneConfig[] = [
  {
    id: "scene-0-tower",
    stopCode: "01",
    shortLabel: "Toàn cảnh tòa nhà",
    eyebrow: "Hệ thống 10 cơ sở văn phòng trực tiếp tại 7 quận Hà Nội",
    title: "Cho Thuê Văn Phòng Hà Nội",
    highlight: "Trọn Gói · Trực Tiếp · Giá Gốc.",
    description:
      "Đầy đủ mô hình từ Văn phòng ảo (từ 1,2tr/tháng), Coworking, Văn phòng trọn gói đến mặt sàn truyền thống tại Cầu Giấy, Đống Đa, Ba Đình, Thanh Xuân, Nam Từ Liêm, Hà Đông & Hoàng Mai.",
    priceBadge: "Từ $9 – $26 / m²",
    metaBadge: "Tòa nhà Việt Á • Số 9 Phố Duy Tân, Cầu Giấy",
    imageUrl: "/images/elevator/scene-0-tower-day.jpg",
    imageAlt: "Toàn cảnh tòa nhà văn phòng V-Office tại Hà Nội ban ngày",
    showSearchBar: true,
  },
  {
    id: "scene-1-entrance",
    stopCode: "02",
    shortLabel: "Lối vào & tiếp khách",
    eyebrow: "Cảnh 02 • Lối vào tòa nhà",
    title: "Không Gian Đón Tiếp",
    highlight: "Chuyên Nghiệp Ngay Từ Bước Chân Đầu Tiên.",
    description:
      "Vị trí trung tâm thuận tiện giao dịch tại Tầng 6, Tòa nhà Việt Á, Số 9 Phố Duy Tân, Cầu Giấy cùng hệ thống 10 cơ sở khắp 7 quận Hà Nội.",
    priceBadge: "0đ phí môi giới",
    metaBadge: "An ninh 24/7 • Kiểm soát thẻ từ",
    imageUrl: "/images/elevator/scene-1-entrance-lounge.jpg",
    imageAlt: "Khu vực lối vào và tiếp khách tại văn phòng V-Office",
  },
  {
    id: "scene-2-reception",
    stopCode: "03",
    shortLabel: "Sảnh lễ tân",
    eyebrow: "Cảnh 03 • Sảnh lễ tân",
    title: "Lễ Tân Song Ngữ",
    highlight: "Hỗ Trợ ĐKKD, Thư Từ & Tiếp Khách.",
    description:
      "Đặt biển tên công ty tại sảnh, lễ tân trực giờ hành chính tiếp nhận thư từ, công văn thuế và đón tiếp đối tác chu đáo cho doanh nghiệp.",
    priceBadge: "Văn phòng ảo từ 1.200.000 đ/tháng",
    metaBadge: "Hỗ trợ đăng ký kinh doanh & VAT",
    imageUrl: "/images/elevator/scene-2-reception.jpg",
    imageAlt: "Quầy lễ tân V-Office đón tiếp khách hàng và nhận bưu phẩm",
  },
  {
    id: "scene-3-coworking",
    stopCode: "04",
    shortLabel: "Không gian chung",
    eyebrow: "Cảnh 04 • Không gian làm việc chung & Pantry",
    title: "Coworking & Pantry",
    highlight: "Ánh Sáng Tự Nhiên · Trà Café Miễn Phí.",
    description:
      "Chỗ ngồi làm việc linh hoạt & cố định, Wifi cáp quang tốc độ cao dự phòng kép, khu pantry café thư giãn và kết nối cộng đồng doanh nghiệp.",
    priceBadge: "Coworking từ 1.800.000 đ/chỗ/tháng",
    metaBadge: "Wifi cáp quang • Máy in & scan",
    imageUrl: "/images/elevator/scene-3-coworking-pantry.jpg",
    imageAlt: "Không gian làm việc chung và khu pantry view thành phố tại V-Office",
  },
  {
    id: "scene-4-private",
    stopCode: "05",
    shortLabel: "Phòng làm việc riêng",
    eyebrow: "Cảnh 05 • Phòng làm việc riêng",
    title: "Văn Phòng Trọn Gói",
    highlight: "Bàn Giao Đầy Đủ Nội Thất Trong 24h.",
    description:
      "Phòng làm việc riêng tư, yên tĩnh cho đội ngũ 5–50 nhân sự, đã trang bị đầy đủ bàn ghế, điều hòa và điện nước trọn gói, không phát sinh chi phí ẩn.",
    priceBadge: "Trọn gói từ 6.500.000 đ/phòng/tháng",
    metaBadge: "Diện tích 15 – 250 m² • Tầng 6 Việt Á",
    imageUrl: "/images/elevator/scene-4-private-offices.jpg",
    imageAlt: "Hành lang và hệ thống phòng làm việc riêng trọn gói V-Office",
  },
  {
    id: "scene-5-meeting",
    stopCode: "06",
    shortLabel: "Phòng họp & tiện ích",
    eyebrow: "Cảnh 06 • Phòng họp tiêu chuẩn",
    title: "Phòng Họp Tiếp Đối Tác",
    highlight: "Đầy Đủ Màn Hình Trình Chiếu & Bảng Kính.",
    description:
      "Hệ thống phòng họp chuẩn doanh nghiệp sẵn sàng sử dụng, miễn phí giờ phòng họp hàng tháng cho khách thuê trọn gói và đặt lịch linh hoạt theo giờ.",
    priceBadge: "Miễn phí giờ phòng họp hàng tháng",
    metaBadge: "Màn hình trình chiếu • Bảng kính",
    imageUrl: "/images/elevator/scene-5-meeting-room.jpg",
    imageAlt: "Phòng họp tiêu chuẩn doanh nghiệp tại V-Office Hà Nội",
  },
  {
    id: "scene-6-night",
    stopCode: "07",
    shortLabel: "Liên hệ & báo giá",
    eyebrow: "Cảnh 07 • Tòa nhà về đêm",
    title: "Sẵn Sàng Nâng Cấp Văn Phòng Tại Hà Nội?",
    highlight: "Nhận Báo Giá Gốc & Lịch Khảo Sát Miễn Phí.",
    description:
      "Chuyên viên V-Office gửi danh sách 3–5 tòa nhà khớp chính xác diện tích, quận và ngân sách trong 15 phút. Hotline 24/7: 0896928111.",
    priceBadge: "Hotline 24/7: 0896928111",
    metaBadge: "officevietnamv@gmail.com • 10 cơ sở Hà Nội",
    imageUrl: "/images/elevator/scene-6-tower-night.jpg",
    imageAlt: "Toàn cảnh tòa nhà văn phòng V-Office về đêm tại Hà Nội",
    showSearchBar: true,
  },
];

interface ElevatorHeroProps {
  onQuickSearch: (district: District | "Tất cả", type: OfficeType | "Tất cả") => void;
  onOpenBooking: () => void;
}

export function ElevatorHero({ onQuickSearch, onOpenBooking }: ElevatorHeroProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [manualSceneIndex, setManualSceneIndex] = useState(0);
  const [district, setDistrict] = useState<District | "Tất cả">("Tất cả");
  const [type, setType] = useState<OfficeType | "Tất cả">("Tất cả");

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePref = () => setReducedMotion(mq.matches);
    updatePref();
    mq.addEventListener?.("change", updatePref);
    return () => mq.removeEventListener?.("change", updatePref);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    let rafId = 0;

    const syncProgress = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const nextT = computeElevatorProgress(rect.top, rect.height, window.innerHeight);
      setProgress(nextT);
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(syncProgress);
    };

    syncProgress();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [reducedMotion]);

  const effectiveProgress = reducedMotion
    ? manualSceneIndex / (ELEVATOR_SCENES.length - 1)
    : progress;
  const frame = computeElevatorFrame(effectiveProgress, ELEVATOR_SCENES.length);
  const activeScene = ELEVATOR_SCENES[frame.activeIndex] ?? ELEVATOR_SCENES[0];

  const handleJumpToScene = (index: number) => {
    if (reducedMotion) {
      setManualSceneIndex(index);
      return;
    }
    const el = containerRef.current;
    if (!el) return;
    const docTop = window.scrollY + el.getBoundingClientRect().top;
    const targetY = getScrollTargetForScene(
      docTop,
      el.offsetHeight,
      window.innerHeight,
      index,
      ELEVATOR_SCENES.length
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
      aria-label="Hành trình tham quan tòa nhà văn phòng V-Office Hà Nội"
      className={`relative bg-[#0B1F33] text-white ${
        reducedMotion ? "min-h-[780px]" : "h-[1040vh]"
      }`}
    >
      {/* Sticky full-viewport elevator stage */}
      <div
        className={`${
          reducedMotion ? "relative min-h-[780px]" : "sticky top-0 h-screen"
        } w-full overflow-hidden`}
      >
        {/* 7-Scene Layered Background with Safe Overscan (never exposes edges) */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {ELEVATOR_SCENES.map((scene, idx) => {
            const tr = frame.scenes[idx];
            const isVisible = reducedMotion ? idx === manualSceneIndex : tr.opacity > 0.005;
            return (
              <div
                key={scene.id}
                aria-hidden="true"
                className="absolute inset-0 will-change-transform"
                style={{
                  opacity: reducedMotion ? (idx === manualSceneIndex ? 1 : 0) : tr.opacity,
                  visibility: isVisible ? "visible" : "hidden",
                  transform: reducedMotion
                    ? "scale(1.04)"
                    : `translate3d(0, ${tr.translateYPercent}%, 0) scale(${tr.scale})`,
                  transition: reducedMotion ? "opacity 220ms ease" : undefined,
                }}
              >
                <img
                  src={scene.imageUrl}
                  alt={scene.imageAlt}
                  className="h-full w-full object-cover"
                  loading={idx <= 1 ? "eager" : "lazy"}
                />
              </div>
            );
          })}

          {/* High-contrast V-Office Navy readability scrim */}
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(105deg, rgba(11,31,51,0.92) 0%, rgba(15,41,66,0.74) 50%, rgba(11,31,51,0.48) 100%)",
            }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-44"
            style={{
              background: "linear-gradient(to top, rgba(11,31,51,0.92), rgba(11,31,51,0))",
            }}
          />
        </div>

        {/* Real DOM Foreground Content (SEO + Screen Reader Friendly) */}
        <div className="relative z-10 mx-auto flex h-full max-w-[1280px] flex-col justify-between px-5 pt-[88px] pb-6 sm:px-8 sm:pt-[96px] sm:pb-8">
          {/* Top Status Row */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[12px] font-medium text-white backdrop-blur-md">
              <Building2 className="h-3.5 w-3.5 text-[#F5C18A]" aria-hidden="true" />
              <span>{activeScene.eyebrow}</span>
            </span>

            <button
              type="button"
              onClick={handleSkipBelow}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/25 px-3.5 py-1.5 text-[12px] font-medium text-white/90 backdrop-blur-md transition-colors hover:bg-white hover:text-[#0F2942]"
            >
              <span>Xem ngay danh sách 10 tòa nhà</span>
              <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {/* Center Editorial + Elevator Stop Rail */}
          <div className="my-auto grid grid-cols-1 items-center gap-6 py-4 lg:grid-cols-[1fr_280px]">
            <div className="max-w-[720px]">
              {/* Primary H1 always present in DOM for SEO */}
              {frame.activeIndex === 0 ? (
                <h1 className="text-[32px] leading-[1.15] font-bold tracking-[-0.02em] text-white sm:text-[48px] lg:text-[54px]">
                  {activeScene.title}
                  <span className="mt-1.5 block font-semibold text-[#F5C18A]">
                    {activeScene.highlight}
                  </span>
                </h1>
              ) : (
                <>
                  <span className="sr-only">
                    Cho Thuê Văn Phòng Hà Nội — Trọn Gói, Trực Tiếp, Giá Gốc | V-Office
                  </span>
                  <h2 className="text-[30px] leading-[1.15] font-bold tracking-[-0.02em] text-white sm:text-[44px] lg:text-[50px]">
                    {activeScene.title}
                    <span className="mt-1.5 block font-semibold text-[#F5C18A]">
                      {activeScene.highlight}
                    </span>
                  </h2>
                </>
              )}

              <p className="mt-4 max-w-[600px] text-[15px] leading-relaxed text-slate-200 sm:text-[17px]">
                {activeScene.description}
              </p>

              {/* Real V-Office Trust & Price Badges */}
              <div className="mt-5 flex flex-wrap items-center gap-2.5 text-[13px]">
                {activeScene.priceBadge && (
                  <span className="rounded-full bg-[#F5C18A] px-3.5 py-1 font-bold text-[#0F2942]">
                    {activeScene.priceBadge}
                  </span>
                )}
                <span className="rounded-full border border-white/20 bg-white/10 px-3.5 py-1 font-medium text-white backdrop-blur-md">
                  {activeScene.metaBadge}
                </span>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] font-medium text-white/90">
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
                  onClick={() => trackCallClick("elevator_hero")}
                  className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-5 py-3 text-[14px] font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/20"
                >
                  <Phone className="h-4 w-4 text-[#F5C18A]" aria-hidden="true" />
                  <span>Gọi 0896928111</span>
                </a>
              </div>
            </div>

            {/* Right Elevator Rail (Desktop) */}
            <aside
              aria-label="Chọn điểm dừng tham quan tòa nhà"
              className="hidden rounded-[26px] border border-white/15 bg-[#0B1F33]/65 p-4 backdrop-blur-xl lg:block"
            >
              <div className="flex items-center justify-between px-2 pb-2.5 text-[11px] font-semibold tracking-[0.16em] text-slate-300 uppercase">
                <span>Hành trình thang máy</span>
                <span className="text-[#F5C18A]">
                  {activeScene.stopCode} / 0{ELEVATOR_SCENES.length}
                </span>
              </div>

              {/* Vertical Progress Bar + 7 Stops */}
              <div className="space-y-1">
                {ELEVATOR_SCENES.map((scene, idx) => {
                  const isCurrent = idx === frame.activeIndex;
                  const isPassed = idx < frame.activeIndex;
                  return (
                    <button
                      key={scene.id}
                      type="button"
                      onClick={() => handleJumpToScene(idx)}
                      className={`cursor-pointer flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-[13px] transition-all ${
                        isCurrent
                          ? "bg-white text-[#0F2942] font-bold shadow-sm"
                          : isPassed
                            ? "text-white/85 hover:bg-white/10"
                            : "text-white/60 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                          isCurrent
                            ? "bg-[#0F2942] text-[#F5C18A]"
                            : isPassed
                              ? "bg-[#F5C18A]/25 text-[#F5C18A]"
                              : "bg-white/10 text-white/70"
                        }`}
                      >
                        {scene.stopCode}
                      </span>
                      <span className="truncate">{scene.shortLabel}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-3 px-2">
                <div className="h-1.5 overflow-hidden rounded-full bg-white/15">
                  <div
                    className="h-full rounded-full bg-[#F5C18A] transition-[width] duration-100"
                    style={{ width: `${Math.round(effectiveProgress * 100)}%` }}
                  />
                </div>
                <p className="mt-2 text-center text-[11px] text-slate-300">
                  {reducedMotion
                    ? "Bấm các điểm dừng để xem từng không gian"
                    : "Cuộn chuột để di chuyển qua 7 không gian"}
                </p>
              </div>
            </aside>
          </div>

          {/* Bottom Bar: Mobile Stop Dots + Quick Search Bar (on Scene 0 & Scene 6) */}
          <div className="space-y-3">
            {/* Mobile Compact Elevator Stops */}
            <div className="flex items-center justify-between gap-2 lg:hidden">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {ELEVATOR_SCENES.map((scene, idx) => (
                  <button
                    key={scene.id}
                    type="button"
                    onClick={() => handleJumpToScene(idx)}
                    className={`cursor-pointer shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                      idx === frame.activeIndex
                        ? "bg-[#F5C18A] text-[#0F2942]"
                        : "bg-white/15 text-white/80"
                    }`}
                  >
                    {scene.stopCode}
                  </button>
                ))}
              </div>
              <span className="shrink-0 text-[11px] text-slate-300">
                {Math.round(effectiveProgress * 100)}%
              </span>
            </div>

            {activeScene.showSearchBar ? (
              <form
                onSubmit={handleSubmit}
                aria-label="Tìm kiếm nhanh văn phòng Hà Nội"
                className="grid grid-cols-1 gap-2.5 rounded-[24px] border border-white/40 bg-white/96 p-2.5 text-[#0F172A] shadow-[0_20px_50px_rgba(0,0,0,0.28)] backdrop-blur-xl sm:grid-cols-[1fr_1fr_auto] sm:rounded-full sm:p-2"
              >
                <label className="flex items-center gap-2.5 rounded-full px-3.5 py-2 hover:bg-slate-50">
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

                <label className="flex items-center gap-2.5 rounded-full border-t border-slate-100 px-3.5 py-2 hover:bg-slate-50 sm:border-t-0 sm:border-l">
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
                  className="cursor-pointer inline-flex items-center justify-center gap-2 rounded-full bg-[#0F2942] px-6 py-3 text-[13px] font-bold text-white transition-colors hover:bg-[#173A5E]"
                >
                  <Search className="h-4 w-4 text-[#F5C18A]" aria-hidden="true" />
                  <span>Tìm văn phòng</span>
                </button>
              </form>
            ) : (
              <div className="flex items-center justify-center gap-2 text-[12px] text-white/75">
                <ArrowDown className="h-3.5 w-3.5 animate-bounce text-[#F5C18A]" aria-hidden="true" />
                <span>Tiếp tục cuộn xuống để đi tới không gian tiếp theo</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
