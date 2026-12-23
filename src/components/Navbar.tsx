import { useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";

interface NavbarProps {
  onOpenBooking: () => void;
  bookingCount: number;
  onNavigateHome: () => void;
  isSubPage?: boolean;
}

const NAV_LINKS = [
  { href: "#loi-the", label: "Lợi thế" },
  { href: "#khong-gian", label: "Không gian" },
  { href: "#cam-nang", label: "Cẩm nang" },
  { href: "#quy-trinh", label: "Quy trình" },
  { href: "#lien-he", label: "Liên hệ" },
];

export function Navbar({
  onOpenBooking,
  bookingCount,
  onNavigateHome,
  isSubPage = false,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    setMobileOpen(false);
    if (isSubPage && href.startsWith("#")) {
      e.preventDefault();
      onNavigateHome();
      setTimeout(() => {
        document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
      }, 80);
    }
  };

  return (
    <header className="orbit-glass-nav fixed inset-x-0 top-0 z-40 border-b border-[#F2C9A5]/10">
      <div className="mx-auto flex h-[64px] max-w-[1220px] items-center justify-between px-5 sm:px-8">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigateHome();
          }}
          className="flex items-baseline gap-0.5 text-[20px] font-semibold tracking-tight text-[#FAF5F0] transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2C9A5] focus-visible:rounded-md"
        >
          <span>V-Office</span>
          <span className="text-[#F2C9A5]">.</span>
        </a>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Điều hướng chính">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => handleLinkClick(e, link.href)}
              className="text-[13px] font-normal text-[#FAF5F0]/75 transition-colors hover:text-[#F2C9A5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2C9A5] focus-visible:rounded"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenBooking}
            className="cursor-pointer inline-flex items-center gap-1.5 rounded-full bg-[#F2C9A5] px-5 py-2 text-[13px] font-semibold text-[#1A110C] transition-colors hover:bg-[#F7D8BC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2C9A5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D0907]"
          >
            <span>Đặt lịch ngay</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            {bookingCount > 0 && (
              <span className="ml-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#1A110C]/15 px-1 text-[11px] font-bold">
                {bookingCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="cursor-pointer inline-flex h-9 w-9 items-center justify-center rounded-full text-[#FAF5F0] transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2C9A5] md:hidden"
            aria-label={mobileOpen ? "Đóng menu" : "Mở menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#F2C9A5]/10 bg-[#140E0B]/95 px-6 py-4 backdrop-blur-xl md:hidden">
          <nav className="flex flex-col gap-3" aria-label="Điều hướng di động">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => handleLinkClick(e, link.href)}
                className="py-1.5 text-[15px] font-medium text-[#FAF5F0] hover:text-[#F2C9A5]"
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
