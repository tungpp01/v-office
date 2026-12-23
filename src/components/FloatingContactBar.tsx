import { useEffect, useState } from "react";
import { CalendarCheck2, MessageCircle, Phone } from "lucide-react";
import { trackCallClick, trackZaloClick } from "../lib/tracking";

interface FloatingContactBarProps {
  onOpenBooking: () => void;
}

const HOTLINE = "0896928111";

export function FloatingContactBar({ onOpenBooking }: FloatingContactBarProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 260);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      {/* Desktop Floating Dock (shows after scrolling past Hero) */}
      <div
        className={`fixed right-6 bottom-6 z-40 hidden flex-col items-end gap-2.5 transition-all duration-300 md:flex ${
          visible
            ? "translate-y-0 opacity-100"
            : "pointer-events-none translate-y-4 opacity-0"
        }`}
        aria-label="Liên hệ nhanh V-Office"
        aria-hidden={!visible}
      >
        <a
          href={`https://zalo.me/${HOTLINE}`}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={visible ? 0 : -1}
          onClick={() => trackZaloClick("desktop_floating_dock")}
          className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-[13px] font-semibold text-[#0068FF] shadow-[0_10px_28px_rgba(15,41,66,0.16)] transition-transform hover:-translate-y-0.5"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          <span>Chat Zalo</span>
        </a>

        <a
          href={`tel:${HOTLINE}`}
          tabIndex={visible ? 0 : -1}
          onClick={() => trackCallClick("desktop_floating_dock")}
          className="inline-flex items-center gap-2 rounded-full bg-[#B4692C] px-4 py-2.5 text-[13px] font-semibold text-white shadow-[0_10px_28px_rgba(180,105,44,0.35)] transition-transform hover:-translate-y-0.5 hover:bg-[#9E5B24]"
        >
          <Phone className="h-4 w-4" aria-hidden="true" />
          <span>{HOTLINE}</span>
        </a>

        <button
          type="button"
          onClick={onOpenBooking}
          tabIndex={visible ? 0 : -1}
          className="cursor-pointer inline-flex items-center gap-2 rounded-full bg-[#0F2942] px-4 py-2.5 text-[13px] font-semibold text-white shadow-[0_10px_28px_rgba(15,41,66,0.32)] transition-transform hover:-translate-y-0.5 hover:bg-[#173A5E]"
        >
          <CalendarCheck2 className="h-4 w-4 text-[#F5C18A]" aria-hidden="true" />
          <span>Đặt lịch xem</span>
        </button>
      </div>

      {/* Mobile Sticky Bottom Conversion Bar (High-conversion Google Ads Mobile UX) */}
      <nav
        aria-label="Liên hệ nhanh trên di động"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/90 bg-white/95 px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-8px_28px_rgba(15,41,66,0.12)] backdrop-blur-md md:hidden"
      >
        <div className="mx-auto grid max-w-[520px] grid-cols-3 gap-2">
          <a
            href={`tel:${HOTLINE}`}
            onClick={() => trackCallClick("mobile_sticky_bar")}
            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#B4692C] px-3 py-2.5 text-[12px] font-semibold text-white active:scale-[0.98]"
          >
            <Phone className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Gọi ngay</span>
          </a>

          <a
            href={`https://zalo.me/${HOTLINE}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackZaloClick("mobile_sticky_bar")}
            className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#0068FF]/25 bg-[#0068FF]/8 px-3 py-2.5 text-[12px] font-semibold text-[#0068FF] active:scale-[0.98]"
          >
            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Chat Zalo</span>
          </a>

          <button
            type="button"
            onClick={onOpenBooking}
            className="cursor-pointer inline-flex items-center justify-center gap-1.5 rounded-full bg-[#0F2942] px-3 py-2.5 text-[12px] font-semibold text-white active:scale-[0.98]"
          >
            <CalendarCheck2 className="h-3.5 w-3.5 text-[#F5C18A]" aria-hidden="true" />
            <span>Báo giá</span>
          </button>
        </div>
      </nav>
    </>
  );
}
