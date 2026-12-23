import { ArrowLeft, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";

interface PrivacyPolicyPageProps {
  onNavigate: (path: string) => void;
}

export function PrivacyPolicyPage({ onNavigate }: PrivacyPolicyPageProps) {
  return (
    <div className="bg-[#0F2942] pt-[88px] text-white">
      <section className="mx-auto max-w-[900px] px-5 pt-8 pb-12 sm:px-8">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[13px] text-slate-300">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate("/");
            }}
            className="inline-flex items-center gap-1 hover:text-[#F5C18A]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Trang chủ</span>
          </a>
          <span>/</span>
          <span className="text-[#F5C18A]">Chính sách bảo mật</span>
        </nav>

        <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-[12px] font-semibold text-[#F5C18A]">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Bảo vệ dữ liệu cá nhân • Nghị định 13/2023/NĐ-CP</span>
        </div>

        <h1 className="font-editorial mt-4 text-[34px] leading-[1.12] font-semibold text-white sm:text-[46px]">
          Chính Sách Bảo Mật Thông Tin Khách Hàng
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-slate-300">
          Cập nhật lần cuối: 23/12/2026 • Áp dụng cho hệ thống website cho thuê văn phòng V-Office
          Hà Nội.
        </p>
      </section>

      <section className="bg-[#F5F5F7] py-14 text-[#0F172A]">
        <div className="mx-auto max-w-[900px] px-5 sm:px-8">
          <div className="space-y-8 rounded-[28px] border border-slate-200/80 bg-white p-7 shadow-xs sm:p-11">
            <div>
              <h2 className="text-[20px] font-bold text-[#0F2942]">
                1. Mục đích và phạm vi thu thập thông tin
              </h2>
              <p className="mt-2.5 text-[15px] leading-relaxed text-slate-600">
                Khi khách hàng điền biểu mẫu yêu cầu báo giá hoặc đặt lịch xem văn phòng trên
                website V-Office, chúng tôi chỉ thu thập các thông tin cần thiết gồm: Họ và tên, số
                điện thoại, địa chỉ email, cơ sở văn phòng quan tâm, ngày dự kiến khảo sát và ghi
                chú nhu cầu diện tích. Khách hàng chỉ gửi thông tin sau khi chủ động đánh dấu ô đồng
                ý.
              </p>
            </div>

            <div>
              <h2 className="text-[20px] font-bold text-[#0F2942]">2. Phạm vi sử dụng thông tin</h2>
              <ul className="mt-2.5 list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-slate-600">
                <li>Liên hệ gửi bảng báo giá gốc, mặt bằng trống và sắp xếp lịch dẫn xem miễn phí.</li>
                <li>Hỗ trợ tư vấn hợp đồng thuê văn phòng, xuất hóa đơn VAT và đăng ký kinh doanh.</li>
                <li>
                  Đo lường hiệu quả kênh truyền thông (UTM/Google Ads) nhằm cải thiện chất lượng tư
                  vấn. Chúng tôi <strong>không bán, trao đổi hoặc chia sẻ</strong> thông tin khách
                  hàng cho bên thứ ba không liên quan.
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-[20px] font-bold text-[#0F2942]">
                3. Thời gian lưu trữ và bảo mật dữ liệu
              </h2>
              <p className="mt-2.5 text-[15px] leading-relaxed text-slate-600">
                Dữ liệu yêu cầu tư vấn được lưu trữ an toàn trên hệ thống cơ sở dữ liệu có mã hóa
                kết nối HTTPS và phân quyền truy cập nghiêm ngặt (Row Level Security). Chỉ nhân sự
                tư vấn được ủy quyền của V-Office mới có quyền tiếp cận để hỗ trợ khách hàng.
              </p>
            </div>

            <div>
              <h2 className="text-[20px] font-bold text-[#0F2942]">
                4. Quyền của khách hàng & đầu mối liên hệ
              </h2>
              <p className="mt-2.5 text-[15px] leading-relaxed text-slate-600">
                Khách hàng có quyền yêu cầu kiểm tra, cập nhật hoặc xóa bỏ thông tin cá nhân đã cung
                cấp bất kỳ lúc nào bằng cách liên hệ trực tiếp với V-Office qua:
              </p>
              <div className="mt-4 space-y-2 rounded-2xl bg-[#F5F5F7] p-5 text-[14px] text-slate-700">
                <p className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-[#B4692C]" aria-hidden="true" />
                  <span>
                    Hotline 24/7:{" "}
                    <a href="tel:0896928111" className="font-semibold text-[#0F2942] underline">
                      0896928111
                    </a>
                  </span>
                </p>
                <p className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-[#B4692C]" aria-hidden="true" />
                  <span>
                    Email:{" "}
                    <a
                      href="mailto:officevietnamv@gmail.com"
                      className="font-semibold text-[#0F2942] underline"
                    >
                      officevietnamv@gmail.com
                    </a>
                  </span>
                </p>
                <p className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#B4692C]" aria-hidden="true" />
                  <span>Trụ sở: Tầng 6, Tòa nhà Việt Á, Số 9 Phố Duy Tân, Cầu Giấy, Hà Nội</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
