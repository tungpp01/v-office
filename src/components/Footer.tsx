import { Building2, Mail, MapPin, Phone } from "lucide-react";
import { DISTRICTS } from "../types/office";
import { SEO_ARTICLES } from "../data/articles";
import { getArticlePath, getDistrictPath, PRIVACY_PATH } from "../lib/seoRoutes";
import { trackCallClick } from "../lib/tracking";

interface FooterProps {
  onNavigate?: (path: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (onNavigate) {
      e.preventDefault();
      onNavigate(path);
    }
  };

  return (
    <footer
      id="lien-he"
      className="border-t border-white/10 bg-[#0B1F33] pt-14 pb-24 text-slate-300 md:pb-14"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div>
            <div className="flex items-center gap-2 text-[19px] font-semibold text-white">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F5C18A] text-[#0F2942]">
                <Building2 className="h-4 w-4" aria-hidden="true" />
              </span>
              <span>
                V-Office<span className="text-[#F5C18A]">.</span>
              </span>
            </div>
            <p className="mt-3 text-[13px] leading-relaxed text-slate-300/85">
              Hệ thống 10 cơ sở cho thuê văn phòng trọn gói, truyền thống, coworking và văn phòng
              ảo tại 7 quận Hà Nội.
            </p>
          </div>

          <div className="space-y-2.5 text-[13px]">
            <p className="font-semibold text-white">Liên hệ trực tiếp</p>
            <p className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-[#F5C18A]" aria-hidden="true" />
              <a
                href="tel:0896928111"
                onClick={() => trackCallClick("footer")}
                className="transition-colors hover:text-[#F5C18A]"
              >
                Hotline 24/7: 0896928111
              </a>
            </p>
            <p className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-[#F5C18A]" aria-hidden="true" />
              <a
                href="mailto:officevietnamv@gmail.com"
                className="transition-colors hover:text-[#F5C18A]"
              >
                officevietnamv@gmail.com
              </a>
            </p>
            <p className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#F5C18A]" aria-hidden="true" />
              <span>Tầng 6, Tòa nhà Việt Á, Số 9 Phố Duy Tân, Cầu Giấy, Hà Nội</span>
            </p>
          </div>

          <div className="text-[13px]">
            <p className="font-semibold text-white">Văn phòng theo quận</p>
            <ul className="mt-2.5 grid grid-cols-2 gap-1.5">
              {DISTRICTS.map((d) => {
                const href = getDistrictPath(d);
                return (
                  <li key={d}>
                    <a
                      href={href}
                      onClick={(e) => handleLink(e, href)}
                      className="transition-colors hover:text-[#F5C18A]"
                    >
                      Quận {d}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="text-[13px]">
            <p className="font-semibold text-white">Cẩm nang SEO</p>
            <ul className="mt-2.5 space-y-2">
              {SEO_ARTICLES.map((a) => {
                const href = getArticlePath(a.slug);
                return (
                  <li key={a.slug}>
                    <a
                      href={href}
                      onClick={(e) => handleLink(e, href)}
                      className="line-clamp-1 transition-colors hover:text-[#F5C18A]"
                    >
                      {a.title}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-white/10 pt-6 text-[12px] text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} V-Office Hanoi. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href={PRIVACY_PATH}
              onClick={(e) => handleLink(e, PRIVACY_PATH)}
              className="transition-colors hover:text-[#F5C18A]"
            >
              Chính sách bảo mật
            </a>
            <span>•</span>
            <p>Hệ thống cho thuê văn phòng Hà Nội • Báo giá gốc 0đ phí môi giới.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
