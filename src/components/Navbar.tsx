import { useState } from "react";
import { Building2, Menu, X } from "lucide-react";

interface NavbarProps {
  onOpenBooking: () => void;
  bookingCount: number;
}

const NAV_LINKS = [
  { href: "#cau-chuyen", label: "Câu chuyện" },
  { href: "#loi-the", label: "Lợi thế" },
  { href: "#khong-gian", label: "Không gian" },
  { href: "#quy-trinh", label: "Quy trình" },
  { href: "#lien-he", label: "Liên hệ" },
];

export function Navbar({ onOpenBooking, bookingCount }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="apple-glass fixed inset-x-0 top-0 z-40 border-b border-black/[0.06]">
      <div className="mx-auto flex h-[52px] max-w-[1200px] items-center justify-between px-5 sm:px-8">
        <a
          href="#"
          className="flex items-center gap-2 text-[17px] font-semibold tracking-tight text-[#1D1D1F] transition-opacity hover:opacity-75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] focus-visible:rounded-md"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#1D1D1F] text-white">
            <Building2 className="h-4 w-4" aria-hidden="true" />
          </span>
          <span>V-Office</span>
        </a>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Điều hướng chính">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-[13px] font-normal text-[#1D1D1F]/80 transition-colors hover:text-[#1D1D1F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] focus-visible:rounded"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenBooking}
            className="cursor-pointer inline-flex items-center gap-1.5 rounded-full bg-[#0071E3] px-4 py-1.5 text-[13px] font-medium text-white transition-colors hover:bg-[#0077ED] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] focus-visible:ring-offset-2"
          >
            <span>Đặt lịch xem</span>
            {bookingCount > 0 && (
              <span className="ml-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-white/20 px-1 text-[11px] font-semibold">
                {bookingCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="cursor-pointer inline-flex h-9 w-9 items-center justify-center rounded-full text-[#1D1D1F] transition-colors hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] md:hidden"
            aria-label={mobileOpen ? "Đóng menu" : "Mở menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-black/[0.06] bg-white/95 px-6 py-4 backdrop-blur-xl md:hidden">
          <nav className="flex flex-col gap-3" aria-label="Điều hướng di động">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="py-1.5 text-[15px] font-medium text-[#1D1D1F] hover:text-[#0071E3]"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
