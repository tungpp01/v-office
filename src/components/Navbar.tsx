import { useState } from "react";
import { ArrowUpRight, Building2, Menu, Phone, X } from "lucide-react";

interface NavbarProps {
  onOpenBooking: () => void;
  bookingCount: number;
  onNavigateHome: () => void;
  isSubPage?: boolean;
}

const NAV_LINKS = [
  { href: "#dich-vu", label: "Gói dịch vụ" },
  { href: "#loi-the", label: "Quận Hà Nội" },
  { href: "#khong-gian", label: "10 Cơ sở" },
  { href: "#bang-gia", label: "So sánh giá" },
  { href: "#cam-nang", label: "Cẩm nang" },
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
      <div className="apple-light-nav mx-auto flex h-[58px] max-w-[1260px] items-center justify-between rounded-full border border-slate-200/80 px-4 sm:px-6">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigateHome();
          }}
          className="flex items-center gap-2 text-[18px] font-bold tracking-tight text-[#0F2942] transition-opacity hover:opacity-80"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0F2942] text-white">
            <Building2 className="h-4 w-4" aria-hidden="true" />
          </span>
          <span>
            V-Office<span className="text-[#B4692C]">.</span>
          </span>
        </a>

        <nav className="hidden items-center gap-6 lg:flex" aria-label="Điều hướng chính">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => handleLinkClick(e, link.href)}
              className="text-[13px] font-medium text-slate-600 transition-colors hover:text-[#0F2942]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <a
            href="tel:0896928111"
            className="hidden items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-[13px] font-semibold text-[#0F2942] transition-colors hover:bg-slate-100 sm:inline-flex"
          >
            <Phone className="h-3.5 w-3.5 text-[#B4692C]" aria-hidden="true" />
            <span>0896928111</span>
          </a>

          <button
            type="button"
            onClick={onOpenBooking}
            className="cursor-pointer inline-flex items-center gap-1.5 rounded-full bg-[#0F2942] px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[#173A5E]"
          >
            <span>Nhận báo giá</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            {bookingCount > 0 && (
              <span className="ml-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-white/20 px-1 text-[10px] font-bold">
                {bookingCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="cursor-pointer inline-flex h-9 w-9 items-center justify-center rounded-full text-[#0F2942] transition-colors hover:bg-slate-100 lg:hidden"
            aria-label={mobileOpen ? "Đóng menu" : "Mở menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="apple-light-nav mx-auto mt-2 max-w-[1260px] rounded-[24px] border border-slate-200/80 px-6 py-4 lg:hidden">
          <nav className="flex flex-col gap-2.5" aria-label="Điều hướng di động">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => handleLinkClick(e, link.href)}
                className="py-1.5 text-[15px] font-medium text-[#0F2942] hover:text-[#B4692C]"
              >
                {link.label}
              </a>
            ))}
            <a
              href="tel:0896928111"
              className="mt-1 inline-flex items-center gap-2 border-t border-slate-200 pt-3 text-[14px] font-semibold text-[#B4692C]"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              <span>Hotline 24/7: 0896928111</span>
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
