import { Compass, FileCheck2, KeyRound, Quote } from "lucide-react";
import { ScrollReveal3D } from "./ScrollReveal3D";

interface ProcessAndTestimonialsProps {
  onOpenBooking: () => void;
}

const STEPS = [
  {
    step: "01",
    icon: Compass,
    title: "Chọn lọc trong 30 phút",
    desc: "Chuyên viên gửi danh sách 3–5 tòa nhà khớp chính xác diện tích, quận và ngân sách của doanh nghiệp bạn.",
  },
  {
    step: "02",
    icon: KeyRound,
    title: "Khảo sát thực tế miễn phí",
    desc: "Sắp xếp lịch xem trực tiếp cùng ban quản lý tòa nhà, so sánh ánh sáng, giao thông và tiện ích tầng đế.",
  },
  {
    step: "03",
    icon: FileCheck2,
    title: "Đàm phán & bàn giao nhanh",
    desc: "Hỗ trợ thương lượng giá thuê, miễn phí thời gian fit-out và hoàn tất hợp đồng trực tiếp với chủ đầu tư.",
  },
];

const TESTIMONIALS = [
  {
    quote:
      "Đội ngũ V-Office giúp chúng tôi chuyển từ văn phòng cũ sang Capital Place chỉ trong 10 ngày với mức giá thuê và thời gian miễn phí thi công vượt kỳ vọng.",
    author: "Lê Hoàng Nam",
    role: "Giám đốc Vận hành, FinTech Việt",
  },
  {
    quote:
      "Mọi báo giá đều rõ ràng ngay từ đầu, không phát sinh chi phí ẩn. Rất ấn tượng với cách lọc đúng nhu cầu thay vì gửi hàng chục tòa nhà không liên quan.",
    author: "Phạm Thu Hà",
    role: "Head of People, Nexa Studio Hà Nội",
  },
];

export function ProcessAndTestimonials({ onOpenBooking }: ProcessAndTestimonialsProps) {
  return (
    <section id="quy-trinh" className="bg-[#0D0907] py-20 text-[#FAF5F0] sm:py-28">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <ScrollReveal3D>
        <div className="max-w-[660px]">
          <p className="text-[12px] font-semibold tracking-[0.2em] text-[#E8B892] uppercase">
            Quy trình tinh gọn
          </p>
          <h2 className="font-editorial mt-3 text-[34px] leading-[1.1] font-semibold tracking-[-0.02em] text-[#FAF5F0] sm:text-[48px]">
            Từ tìm kiếm đến nhận chìa khóa.
            <span className="block italic font-medium text-[#F2C9A5]">Chỉ trong 3 bước rõ ràng.</span>
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
          {STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="luxury-card-dark p-8"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F2C9A5]/12 text-[#F2C9A5]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="text-[13px] font-semibold tracking-widest text-[#A8998E]">
                    {item.step}
                  </span>
                </div>
                <h3 className="mt-6 text-[20px] font-semibold text-[#FAF5F0]">{item.title}</h3>
                <p className="mt-2.5 text-[15px] leading-relaxed text-[#B8A99D]">{item.desc}</p>
              </div>
            );
          })}
        </div>

        {/* Testimonials */}
        <div className="mt-16 grid grid-cols-1 gap-5 md:grid-cols-2">
          {TESTIMONIALS.map((t) => (
            <figure
              key={t.author}
              className="rounded-[24px] border border-[#F2C9A5]/14 bg-white/[0.03] p-8"
            >
              <Quote className="h-6 w-6 text-[#F2C9A5]" aria-hidden="true" />
              <blockquote className="mt-4 text-[17px] leading-relaxed text-[#FAF5F0]/90">
                “{t.quote}”
              </blockquote>
              <figcaption className="mt-6">
                <span className="block text-[15px] font-semibold text-[#FAF5F0]">{t.author}</span>
                <span className="block text-[13px] text-[#A8998E]">{t.role}</span>
              </figcaption>
            </figure>
          ))}
        </div>

        {/* Final Dark CTA Banner */}
        <div className="mt-16 flex flex-col items-center justify-between gap-6 rounded-[28px] border border-[#F2C9A5]/20 bg-gradient-to-r from-[#1A110C] via-[#1A110C] to-[#341E12] p-8 text-center sm:flex-row sm:p-12 sm:text-left">
          <div>
            <h3 className="font-editorial text-[26px] font-semibold tracking-tight text-[#FAF5F0] sm:text-[34px]">
              Sẵn sàng nâng cấp văn phòng tại Hà Nội?
            </h3>
            <p className="mt-2 text-[15px] text-[#B8A99D]">
              Nhận bộ đề xuất mặt bằng cá nhân hóa và lịch khảo sát miễn phí ngay hôm nay.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenBooking}
            className="cursor-pointer shrink-0 rounded-full bg-[#F2C9A5] px-7 py-3.5 text-[15px] font-semibold text-[#1A110C] transition-colors hover:bg-[#F7D8BC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2C9A5]"
          >
            Nhận tư vấn miễn phí
          </button>
        </div>
        </ScrollReveal3D>
      </div>
    </section>
  );
}
