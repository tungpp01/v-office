import { Building2, Mail, MapPin, Phone } from "lucide-react";
import { DISTRICTS } from "../types/office";
import { SEO_ARTICLES } from "../data/articles";
import { getArticlePath, getDistrictPath } from "../lib/seoRoutes";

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
    <footer id="lien-he" className="border-t border-[#F2C9A5]/12 bg-[#0D0907] py-14 text-[#A8998E]">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div>
            <div className="flex items-center gap-2 text-[19px] font-semibold text-[#FAF5F0]">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F2C9A5] text-[#1A110C]">
                <Building2 className="h-4 w-4" aria-hidden="true" />
              </span>
              <span>
                V-Office<span className="text-[#F2C9A5]">.</span>
              </span>
            </div>
            <p className="mt-3 text-[13px] leading-relaxed">
              Hệ thống 10 cơ sở cho thuê văn phòng trọn gói, truyền thống, coworking và văn phòng
              ảo tại 7 quận Hà Nội.
            </p>
          </div>

          <div className="space-y-2.5 text-[13px]">
            <p className="font-semibold text-[#FAF5F0]">Liên hệ trực tiếp</p>
            <p className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-[#F2C9A5]" aria-hidden="true" />
              <a href="tel:0896928111" className="transition-colors hover:text-[#F2C9A5]">
                Hotline 24/7: 0896928111
              </a>
            </p>
            <p className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-[#F2C9A5]" aria-hidden="true" />
              <a
                href="mailto:officevietnamv@gmail.com"
                className="transition-colors hover:text-[#F2C9A5]"
              >
                officevietnamv@gmail.com
              </a>
            </p>
            <p className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#F2C9A5]" aria-hidden="true" />
              <span>Tầng 6, Tòa nhà Việt Á, Số 9 Phố Duy Tân, Cầu Giấy, Hà Nội</span>
            </p>
          </div>

          <div className="text-[13px]">
            <p className="font-semibold text-[#FAF5F0]">Văn phòng theo quận</p>
            <ul className="mt-2.5 grid grid-cols-2 gap-1.5">
              {DISTRICTS.map((d) => {
                const href = getDistrictPath(d);
                return (
                  <li key={d}>
                    <a
                      href={href}
                      onClick={(e) => handleLink(e, href)}
                      className="transition-colors hover:text-[#F2C9A5]"
                    >
                      Quận {d}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="text-[13px]">
            <p className="font-semibold text-[#FAF5F0]">Cẩm nang SEO</p>
            <ul className="mt-2.5 space-y-2">
              {SEO_ARTICLES.map((a) => {
                const href = getArticlePath(a.slug);
                return (
                  <li key={a.slug}>
                    <a
                      href={href}
                      onClick={(e) => handleLink(e, href)}
                      className="line-clamp-1 transition-colors hover:text-[#F2C9A5]"
                    >
                      {a.title}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-[#F2C9A5]/10 pt-6 text-[12px] sm:flex-row">
          <p>© {new Date().getFullYear()} V-Office Hanoi. All rights reserved.</p>
          <p>3D Interactive Editorial Experience.</p>
        </div>
      </div>
    </footer>
  );
}
