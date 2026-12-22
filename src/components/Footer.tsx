import { Building2, Mail, MapPin, Phone } from "lucide-react";

export function Footer() {
  return (
    <footer id="lien-he" className="border-t border-black/[0.08] bg-[#F5F5F7] py-14 text-[#6E6E73]">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2 text-[17px] font-semibold text-[#1D1D1F]">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#1D1D1F] text-white">
                <Building2 className="h-4 w-4" aria-hidden="true" />
              </span>
              <span>V-Office Hà Nội</span>
            </div>
            <p className="mt-3 max-w-[300px] text-[13px] leading-relaxed">
              Nền tảng tư vấn & cho thuê văn phòng hạng A, B, văn phòng trọn gói và coworking tại
              thủ đô Hà Nội.
            </p>
          </div>

          <div className="space-y-2.5 text-[13px]">
            <p className="font-semibold text-[#1D1D1F]">Liên hệ trực tiếp</p>
            <p className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-[#0071E3]" aria-hidden="true" />
              <span>Hotline 24/7: 090 123 4567</span>
            </p>
            <p className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-[#0071E3]" aria-hidden="true" />
              <span>tu-van@v-office.vn</span>
            </p>
            <p className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#0071E3]" aria-hidden="true" />
              <span>Tầng 12, Capital Place, 29 Liễu Giai, Ba Đình, Hà Nội</span>
            </p>
          </div>

          <div className="space-y-2 text-[13px]">
            <p className="font-semibold text-[#1D1D1F]">Khu vực trọng điểm</p>
            <p>Hoàn Kiếm • Ba Đình • Cầu Giấy</p>
            <p>Đống Đa • Nam Từ Liêm • Thanh Xuân</p>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-black/[0.08] pt-6 text-[12px] sm:flex-row">
          <p>© {new Date().getFullYear()} V-Office Hanoi. All rights reserved.</p>
          <p>Thiết kế tối giản chuẩn Apple Aesthetic.</p>
        </div>
      </div>
    </footer>
  );
}
