import { useEffect, useState } from "react";
import { CalendarCheck2, MessageCircle, Phone } from "lucide-react";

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
    <div
      className={`fixed right-4 bottom-4 z-40 flex flex-col items-end gap-2.5 transition-all duration-300 sm:right-6 sm:bottom-6 ${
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
        className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-[13px] font-semibold text-[#0068FF] shadow-[0_10px_28px_rgba(15,41,66,0.16)] transition-transform hover:-translate-y-0.5"
      >
        <MessageCircle className="h-4 w-4" aria-hidden="true" />
        <span className="hidden sm:inline">Chat Zalo</span>
      </a>

      <a
        href={`tel:${HOTLINE}`}
        tabIndex={visible ? 0 : -1}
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
        <span className="hidden sm:inline">Đặt lịch xem</span>
      </button>
    </div>
  );
}
