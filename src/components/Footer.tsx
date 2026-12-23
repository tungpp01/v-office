import { Building2, Mail, MapPin, Phone } from "lucide-react";

export function Footer() {
  return (
    <footer id="lien-he" className="border-t border-[#F2C9A5]/12 bg-[#0D0907] py-14 text-[#A8998E]">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2 text-[19px] font-semibold text-[#FAF5F0]">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F2C9A5] text-[#1A110C]">
                <Building2 className="h-4 w-4" aria-hidden="true" />
              </span>
              <span>
                V-Office<span className="text-[#F2C9A5]">.</span>
              </span>
            </div>
            <p className="mt-3 max-w-[300px] text-[13px] leading-relaxed">
              Nền tảng tư vấn & cho thuê văn phòng hạng A, B, văn phòng trọn gói và coworking tại
              thủ đô Hà Nội.
            </p>
          </div>

          <div className="space-y-2.5 text-[13px]">
            <p className="font-semibold text-[#FAF5F0]">Liên hệ trực tiếp</p>
            <p className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-[#F2C9A5]" aria-hidden="true" />
              <span>Hotline 24/7: 090 123 4567</span>
            </p>
            <p className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-[#F2C9A5]" aria-hidden="true" />
              <span>tu-van@v-office.vn</span>
            </p>
            <p className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#F2C9A5]" aria-hidden="true" />
              <span>Tầng 6, Tòa nhà Việt Á, Số 9 Phố Duy Tân, Cầu Giấy, Hà Nội</span>
            </p>
          </div>

          <div className="space-y-2 text-[13px]">
            <p className="font-semibold text-[#FAF5F0]">Khu vực trọng điểm</p>
            <p>Cầu Giấy • Thanh Xuân • Ba Đình • Đống Đa</p>
            <p>Nam Từ Liêm • Hà Đông • Hoàng Mai</p>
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
