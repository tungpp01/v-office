import { useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";

interface NavbarProps {
  onOpenBooking: () => void;
  bookingCount: number;
  onNavigateHome: () => void;
  isSubPage?: boolean;
}

const NAV_LINKS = [
  { href: "#loi-the", label: "TRIẾT LÝ" },
  { href: "#khong-gian", label: "KHÔNG GIAN" },
  { href: "#cam-nang", label: "CẨM NANG" },
  { href: "#quy-trinh", label: "QUY TRÌNH" },
  { href: "#lien-he", label: "LIÊN HỆ" },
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
    <header className="fixed inset-x-0 top-3 z-40 px-4 sm:top-4 sm:px-6">
      <div className="avelor-apple-nav mx-auto flex h-[56px] max-w-[1260px] items-center justify-between rounded-full border border-white/15 px-5 sm:px-7">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigateHome();
          }}
          className="font-editorial flex items-baseline gap-0.5 text-[19px] font-semibold tracking-[0.14em] text-[#FAF5F0] uppercase transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2C9A5] focus-visible:rounded-md"
        >
          <span>V-OFFICE</span>
          <span className="text-[#F2C9A5]">.</span>
        </a>

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Điều hướng chính">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => handleLinkClick(e, link.href)}
              className="text-[11px] font-medium tracking-[0.2em] text-[#FAF5F0]/80 transition-colors hover:text-[#F2C9A5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2C9A5] focus-visible:rounded"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenBooking}
            className="cursor-pointer inline-flex items-center gap-1.5 rounded-full border border-[#F2C9A5]/35 bg-[#F2C9A5] px-4 py-1.5 text-[11px] font-semibold tracking-[0.14em] text-[#1A110C] uppercase transition-all hover:bg-[#F7D8BC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2C9A5]"
          >
            <span>Tư vấn riêng</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            {bookingCount > 0 && (
              <span className="ml-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#1A110C]/15 px-1 text-[10px] font-bold">
                {bookingCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="cursor-pointer inline-flex h-9 w-9 items-center justify-center rounded-full text-[#FAF5F0] transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2C9A5] lg:hidden"
            aria-label={mobileOpen ? "Đóng menu" : "Mở menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="avelor-apple-nav mx-auto mt-2 max-w-[1260px] rounded-[24px] border border-white/15 px-6 py-4 lg:hidden">
          <nav className="flex flex-col gap-3" aria-label="Điều hướng di động">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => handleLinkClick(e, link.href)}
                className="py-1.5 text-[12px] font-medium tracking-[0.18em] text-[#FAF5F0] hover:text-[#F2C9A5]"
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
