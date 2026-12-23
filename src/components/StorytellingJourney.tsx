import { useEffect, useRef, useState } from "react";
import { ArrowRight, Building2, Compass, KeyRound, MapPin, Sparkles } from "lucide-react";
import type { District } from "../types/office";
import { computeTiltState, NEUTRAL_TILT, type TiltState } from "../lib/tilt3d";
import { ScrollReveal3D } from "./ScrollReveal3D";

interface StoryChapter {
  id: string;
  number: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  narrative: string;
  metricValue: string;
  metricLabel: string;
  badge: string;
  locationLabel: string;
  districtFilter: District;
  imageUrl: string;
  accentGlow: string;
  baseRotateY: number;
  baseRotateX: number;
}

const CHAPTERS: StoryChapter[] = [
  {
    id: "vi-the",
    number: "01",
    eyebrow: "Chương 01 • Vị thế",
    title: "Bắt đầu từ tọa độ định danh thương hiệu.",
    subtitle: "Mỗi quận Hà Nội mang một nhịp đập kinh doanh riêng.",
    narrative:
      "Từ lõi tài chính Hoàn Kiếm, trục ngoại giao Liễu Giai – Ba Đình cho đến thủ phủ công nghệ Cầu Giấy và khu đô thị mới Nam Từ Liêm — đặt đúng vị trí giúp doanh nghiệp rút ngắn khoảng cách với đối tác và nhân tài.",
    metricValue: "6 Quận",
    metricLabel: "Trọng điểm trung tâm Hà Nội",
    badge: "Tọa độ chiến lược",
    locationLabel: "Hoàn Kiếm • Ba Đình • Cầu Giấy",
    districtFilter: "Ba Đình",
    imageUrl:
      "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1400&q=85",
    accentGlow: "from-[#C67B48]/35 via-[#F2C9A5]/15 to-transparent",
    baseRotateY: -8,
    baseRotateX: 4,
  },
  {
    id: "khong-gian",
    number: "02",
    eyebrow: "Chương 02 • Kiến trúc",
    title: "Nơi ánh sáng tự nhiên đánh thức hiệu suất.",
    subtitle: "Mặt sàn không cột, kính Low-E cách âm và chuẩn xanh LEED.",
    narrative:
      "Một văn phòng tốt không chỉ để đặt bàn làm việc. Không gian thoáng đạt, trần cao, hệ thống lọc khí tươi và phòng họp thông minh tạo nên trải nghiệm khiến đội ngũ muốn đến văn phòng mỗi sáng.",
    metricValue: "100%",
    metricLabel: "Tòa nhà kiểm duyệt chất lượng",
    badge: "Chuẩn quốc tế LEED",
    locationLabel: "Capital Place • CornerStone",
    districtFilter: "Hoàn Kiếm",
    imageUrl:
      "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1400&q=85",
    accentGlow: "from-[#E8B892]/30 via-[#8C4B27]/20 to-transparent",
    baseRotateY: 6,
    baseRotateX: 3,
  },
  {
    id: "chuyen-giao",
    number: "03",
    eyebrow: "Chương 03 • Chuyển giao",
    title: "Từ buổi khảo sát đầu tiên đến ngày nhận chìa khóa.",
    subtitle: "Không chi phí ẩn. Không mất hàng tháng đàm phán.",
    narrative:
      "Chuyên viên V-Office chọn lọc sẵn 3–5 mặt bằng sát nhu cầu nhất, đồng hành đàm phán trực tiếp với chủ đầu tư và bàn giao văn phòng trọn gói chỉ trong 24 giờ để đội ngũ của bạn vận hành ngay.",
    metricValue: "24 giờ",
    metricLabel: "Sẵn sàng bàn giao văn phòng trọn gói",
    badge: "0đ phí môi giới",
    locationLabel: "Keangnam • Lotte Center",
    districtFilter: "Nam Từ Liêm",
    imageUrl:
      "https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=1400&q=85",
    accentGlow: "from-[#D99B66]/35 via-[#C67B48]/18 to-transparent",
    baseRotateY: -5,
    baseRotateX: 5,
  },
];

interface StorytellingJourneyProps {
  onExploreDistrict: (district: District) => void;
}

export function StorytellingJourney({ onExploreDistrict }: StorytellingJourneyProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [pointerTilt, setPointerTilt] = useState<TiltState>(NEUTRAL_TILT);
  const [hovered, setHovered] = useState(false);
  const [sectionScroll, setSectionScroll] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const chapterRefs = useRef<(HTMLDivElement | null)[]>([]);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let rafId = 0;
    const update = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = Math.max(1, rect.height - window.innerHeight);
      const raw = Math.min(1, Math.max(0, -rect.top / total));
      setSectionScroll(raw);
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

  useEffect(() => {
    const elements = chapterRefs.current.filter((el): el is HTMLDivElement => el !== null);
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute("data-chapter-index"));
            if (!Number.isNaN(idx)) {
              setActiveIndex(idx);
            }
          }
        });
      },
      { rootMargin: "-35% 0px -35% 0px", threshold: 0.1 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const current = CHAPTERS[activeIndex] ?? CHAPTERS[0];

  const handleStageMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    setPointerTilt(
      computeTiltState(
        (e.clientX - rect.left) / rect.width,
        (e.clientY - rect.top) / rect.height,
        10
      )
    );
  };

  // Continuous 3D sweep as the user scrolls through chapters 01 -> 03
  const scrollSweepY = Number((Math.sin(sectionScroll * Math.PI * 2) * 10).toFixed(2));
  const scrollSweepX = Number((6 - sectionScroll * 8).toFixed(2));
  const rotateX = hovered ? pointerTilt.rotateX : Number(((current.baseRotateX + scrollSweepX) / 2).toFixed(2));
  const rotateY = hovered ? pointerTilt.rotateY : Number((current.baseRotateY + scrollSweepY * 0.5).toFixed(2));

  return (
    <section
      ref={sectionRef}
      id="cau-chuyen"
      className="relative bg-[#120C09] py-24 text-[#FAF5F0] sm:py-32"
      aria-label="Câu chuyện chọn không gian văn phòng V-Office"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <ScrollReveal3D>
          <div className="max-w-[720px]">
            <p className="inline-flex items-center gap-2 text-[12px] font-semibold tracking-[0.2em] text-[#E8B892] uppercase">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Câu chuyện V-Office</span>
            </p>
            <h2 className="font-editorial mt-3 text-[34px] leading-[1.08] font-semibold tracking-[-0.02em] text-[#FAF5F0] sm:text-[52px]">
              Hành trình kiến tạo
              <span className="block italic font-medium text-[#F2C9A5]">trụ sở xứng tầm tại Hà Nội.</span>
            </h2>
          </div>
        </ScrollReveal3D>

        {/* Chapter quick selector pills (mobile + desktop) */}
        <div className="mt-8 flex flex-wrap gap-2">
          {CHAPTERS.map((chap, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={chap.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`cursor-pointer inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2C9A5] ${
                  isActive
                    ? "bg-[#F2C9A5] text-[#1A110C]"
                    : "border border-[#F2C9A5]/20 bg-white/[0.03] text-[#FAF5F0]/75 hover:bg-white/[0.08]"
                }`}
              >
                <span className="font-semibold">{chap.number}</span>
                <span>{chap.eyebrow.split("•")[1]?.trim()}</span>
              </button>
            );
          })}
        </div>

        {/* Scrollytelling Split Layout */}
        <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-start">
          {/* Left: Narrative Chapters */}
          <div className="space-y-6 lg:space-y-12">
            {CHAPTERS.map((chap, idx) => {
              const isActive = idx === activeIndex;
              return (
                <div
                  key={chap.id}
                  ref={(el) => {
                    chapterRefs.current[idx] = el;
                  }}
                  data-chapter-index={idx}
                  onClick={() => setActiveIndex(idx)}
                  className={`cursor-pointer rounded-[26px] border p-7 transition-all duration-500 sm:p-9 ${
                    isActive
                      ? "border-[#F2C9A5]/35 bg-[#1D140F] shadow-[0_24px_60px_rgba(0,0,0,0.5)]"
                      : "border-[#F2C9A5]/10 bg-white/[0.02] opacity-60 hover:opacity-90"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] font-semibold tracking-wider text-[#E8B892] uppercase">
                      {chap.eyebrow}
                    </span>
                    <span className="text-[12px] font-medium text-[#A8998E]">{chap.badge}</span>
                  </div>

                  <h3 className="font-editorial mt-3 text-[24px] leading-snug font-semibold tracking-[-0.015em] text-[#FAF5F0] sm:text-[28px]">
                    {chap.title}
                  </h3>
                  <p className="mt-2 text-[15px] font-medium text-[#F2C9A5]/90">{chap.subtitle}</p>
                  <p className="mt-3 text-[15px] leading-relaxed text-[#B8A99D]">
                    {chap.narrative}
                  </p>

                  <div className="mt-6 flex items-center justify-between border-t border-[#F2C9A5]/12 pt-5">
                    <div>
                      <span className="block text-[22px] font-semibold text-[#FAF5F0]">
                        {chap.metricValue}
                      </span>
                      <span className="text-[12px] text-[#A8998E]">{chap.metricLabel}</span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onExploreDistrict(chap.districtFilter);
                      }}
                      className="cursor-pointer inline-flex items-center gap-1.5 rounded-full bg-[#F2C9A5]/12 px-4 py-2 text-[13px] font-medium text-[#F2C9A5] transition-colors hover:bg-[#F2C9A5] hover:text-[#1A110C]"
                    >
                      <span>Xem quận {chap.districtFilter}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right: Sticky 3D Visual Stage */}
          <div className="lg:sticky lg:top-24">
            <div
              ref={stageRef}
              onPointerEnter={() => setHovered(true)}
              onPointerMove={handleStageMove}
              onPointerLeave={() => {
                setHovered(false);
                setPointerTilt(NEUTRAL_TILT);
              }}
              className="perspective-hero relative"
            >
              {/* Chapter ambient glow */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute -inset-6 rounded-[40px] bg-gradient-to-br ${current.accentGlow} blur-3xl transition-all duration-700`}
              />

              <div
                className="preserve-3d relative rounded-[30px] border border-[#F2C9A5]/20 bg-[#1A110C] p-3 shadow-[0_32px_90px_rgba(0,0,0,0.75)] transition-transform duration-500 ease-out will-change-transform"
                style={{
                  transform: `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
                }}
              >
                <div className="relative aspect-[4/3] overflow-hidden rounded-[22px] bg-[#16100D]">
                  <img
                    key={current.id}
                    src={current.imageUrl}
                    alt={current.title}
                    className="h-full w-full object-cover transition-transform duration-700"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                    style={{
                      opacity: hovered ? 1 : 0.3,
                      background: `radial-gradient(circle at ${pointerTilt.glareX}% ${pointerTilt.glareY}%, rgba(255,255,255,0.22), transparent 58%)`,
                    }}
                  />

                  {/* Bottom overlay caption inside the 3D frame */}
                  <div className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-4">
                    <div>
                      <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#F2C9A5]">
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{current.locationLabel}</span>
                      </span>
                      <p className="font-editorial mt-1 text-[20px] font-semibold text-white">
                        {current.eyebrow}
                      </p>
                    </div>
                    <span className="font-editorial text-[38px] leading-none font-bold tracking-tighter text-[#F2C9A5]/30">
                      {current.number}
                    </span>
                  </div>
                </div>

                {/* Floating 3D Depth Card — Top Right */}
                <div className="layer-z-40 pointer-events-none absolute top-6 right-6 hidden rounded-2xl border border-[#F2C9A5]/25 bg-[#1A110C]/80 px-4 py-2.5 backdrop-blur-xl sm:block">
                  <div className="flex items-center gap-2 text-[12px] font-medium text-white">
                    {activeIndex === 0 && <Compass className="h-4 w-4 text-[#F2C9A5]" />}
                    {activeIndex === 1 && <Building2 className="h-4 w-4 text-[#F2C9A5]" />}
                    {activeIndex === 2 && <KeyRound className="h-4 w-4 text-[#F2C9A5]" />}
                    <span>{current.badge}</span>
                  </div>
                </div>

                {/* Floating 3D Depth Metric Pill — Bottom Left */}
                <div className="layer-z-60 mt-3 grid grid-cols-3 gap-2.5 rounded-2xl border border-[#F2C9A5]/15 bg-white/[0.03] p-3.5 text-center backdrop-blur-md">
                  <div>
                    <span className="block text-[11px] text-[#A8998E]">Chương</span>
                    <strong className="text-[14px] text-white">{current.number} / 03</strong>
                  </div>
                  <div className="border-x border-[#F2C9A5]/15">
                    <span className="block text-[11px] text-[#A8998E]">Điểm nhấn</span>
                    <strong className="text-[14px] text-[#F2C9A5]">{current.metricValue}</strong>
                  </div>
                  <div>
                    <span className="block text-[11px] text-[#A8998E]">Khu vực</span>
                    <strong className="text-[14px] text-white">{current.districtFilter}</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
