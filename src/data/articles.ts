export interface SeoArticle {
  slug: string;
  title: string;
  description: string;
  category: string;
  publishedAt: string;
  readMinutes: number;
  imageUrl: string;
  sections: {
    heading: string;
    paragraphs: string[];
  }[];
}

export interface FaqItem {
  question: string;
  answer: string;
}

export const SEO_ARTICLES: SeoArticle[] = [
  {
    slug: "bang-gia-thue-van-phong-ha-noi-2026",
    title: "Bảng giá thuê văn phòng tại 7 quận Hà Nội mới nhất 2026",
    description:
      "Cập nhật chi tiết mức giá thuê văn phòng trọn gói, truyền thống và coworking tại Cầu Giấy, Đống Đa, Ba Đình, Thanh Xuân, Nam Từ Liêm, Hà Đông và Hoàng Mai.",
    category: "Thị trường Hà Nội",
    publishedAt: "2026-12-20",
    readMinutes: 5,
    imageUrl:
      "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1400&q=85",
    sections: [
      {
        heading: "Tổng quan mặt bằng giá thuê văn phòng Hà Nội 2026",
        paragraphs: [
          "Thị trường văn phòng cho thuê tại Hà Nội ghi nhận nguồn cung linh hoạt tập trung mạnh ở khu vực Cầu Giấy (trục Duy Tân), Đống Đa (ICON4), Ba Đình (Đội Cấn) và Thanh Xuân (Khuất Duy Tiến).",
          "Tùy hạng tòa nhà và mô hình thuê (trọn gói hay truyền thống), mức giá dao động từ $9/m² đối với gói văn phòng ảo đến $26/m² tại các tòa tháp hạng A khu vực trung tâm.",
        ],
      },
      {
        heading: "So sánh nhanh theo từng quận trọng điểm",
        paragraphs: [
          "Quận Cầu Giấy (Việt Á, 3D Center, Kim Ánh) là lựa chọn hàng đầu của doanh nghiệp công nghệ với mức giá $9–$20/m² cùng hệ sinh thái nhân sự IT dồi dào.",
          "Quận Đống Đa (ICON4) và Ba Đình (Ladeco) phù hợp doanh nghiệp ưu tiên hình ảnh giao dịch trung tâm ($21–$26/m²), trong khi Thanh Xuân, Nam Từ Liêm, Hà Đông và Hoàng Mai tối ưu ngân sách từ $14–$18/m².",
        ],
      },
      {
        heading: "Cách dự trù tổng chi phí hàng tháng không phát sinh ẩn",
        paragraphs: [
          "Ngoài đơn giá thuê cơ bản theo m², doanh nghiệp cần cộng thêm phí dịch vụ tòa nhà ($1.5–$5/m²), thuế VAT và phí gửi xe. Trên V-Office, bạn có thể nhập trực tiếp diện tích dự kiến tại từng tòa nhà để xem tổng chi phí tạm tính theo cả USD và VND.",
        ],
      },
    ],
  },
  {
    slug: "so-sanh-van-phong-tron-goi-va-truyen-thong",
    title: "So sánh văn phòng trọn gói và văn phòng truyền thống cho doanh nghiệp",
    description:
      "Phân tích chi tiết chi phí đầu tư ban đầu, thời gian bàn giao và tính linh hoạt giữa văn phòng trọn gói và văn phòng truyền thống tại Hà Nội.",
    category: "Kinh nghiệm thuê",
    publishedAt: "2026-12-18",
    readMinutes: 4,
    imageUrl:
      "https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=1400&q=85",
    sections: [
      {
        heading: "Khi nào nên chọn văn phòng trọn gói?",
        paragraphs: [
          "Văn phòng trọn gói (như tại V-Office Việt Á, ICON4, Licogi 13 T12, Hồ Gươm Plaza, Minori) đã trang bị sẵn bàn ghế, internet cáp quang, lễ tân, phòng họp và khu pantry.",
          "Doanh nghiệp quy mô 5–40 nhân sự hoặc chi nhánh mới mở có thể nhận phòng và làm việc ngay trong 24 giờ mà không tốn chi phí thiết kế thi công ban đầu.",
        ],
      },
      {
        heading: "Khi nào văn phòng truyền thống tối ưu hơn?",
        paragraphs: [
          "Với doanh nghiệp trên 40 nhân sự, cần thiết kế nhận diện thương hiệu riêng và kế hoạch gắn bó từ 2–3 năm trở lên, thuê mặt sàn truyền thống (như Ladeco Đội Cấn hay MD Complex Mỹ Đình) giúp chủ động hoàn toàn bố cục không gian và tối ưu đơn giá dài hạn.",
        ],
      },
    ],
  },
  {
    slug: "kinh-nghiem-thue-van-phong-pho-duy-tan-cau-giay",
    title: "Kinh nghiệm thuê văn phòng phố Duy Tân, Cầu Giấy cho công ty công nghệ",
    description:
      "Review 3 cơ sở nổi bật ngay phố Duy Tân (Việt Á, 3D Center, Kim Ánh) cùng lưu ý về bãi đỗ xe, thang máy giờ cao điểm và hợp đồng thuê.",
    category: "Review khu vực",
    publishedAt: "2026-12-15",
    readMinutes: 4,
    imageUrl:
      "https://images.unsplash.com/photo-1527192491265-7e15c55b1ed2?auto=format&fit=crop&w=1400&q=85",
    sections: [
      {
        heading: "Vì sao phố Duy Tân là thủ phủ văn phòng công nghệ?",
        paragraphs: [
          "Tuyến phố Duy Tân quy tụ hàng trăm doanh nghiệp phần mềm, ngân hàng và dịch vụ ăn uống, giúp tuyển dụng nhân sự trẻ dễ dàng và kết nối nhanh ra Vành Đai 3 cũng như tuyến Metro số 3.",
        ],
      },
      {
        heading: "3 lựa chọn linh hoạt tại Duy Tân trong hệ thống V-Office",
        paragraphs: [
          "Tòa nhà Việt Á (số 9 Duy Tân) nổi bật với văn phòng trọn gói chuyên nghiệp; 3D Center (số 3 Duy Tân) mạnh về không gian Coworking năng động; còn Kim Ánh (ngõ 78 Duy Tân) cực kỳ tiết kiệm cho nhu cầu văn phòng ảo & đặt địa chỉ đăng ký kinh doanh.",
        ],
      },
    ],
  },
];

export const SEO_FAQS: FaqItem[] = [
  {
    question: "Thuê văn phòng qua V-Office tại Hà Nội có mất phí môi giới không?",
    answer:
      "Hoàn toàn không. V-Office miễn phí 100% chi phí tư vấn, gửi báo giá gốc từ tòa nhà và dẫn khách đi khảo sát thực tế tại tất cả 10 cơ sở ở Hà Nội.",
  },
  {
    question: "V-Office hiện có văn phòng ở những quận nào tại Hà Nội?",
    answer:
      "Hệ thống V-Office hiện phủ sóng 7 quận trọng điểm gồm: Cầu Giấy (Việt Á, 3D Center, Kim Ánh), Thanh Xuân (Licogi 13 tầng 8 & 12), Đống Đa (ICON4), Ba Đình (Ladeco), Nam Từ Liêm (MD Complex), Hà Đông (Hồ Gươm Plaza) và Hoàng Mai (Minori).",
  },
  {
    question: "Thuê văn phòng trọn gói bao gồm những tiện ích gì?",
    answer:
      "Văn phòng trọn gói đã bao gồm đầy đủ bàn ghế làm việc, điều hòa, điện nước, internet cáp quang tốc độ cao, lễ tân tiếp khách & nhận bưu phẩm, pantry trà/café và quyền sử dụng phòng họp theo hạn mức hàng tháng.",
  },
  {
    question: "Doanh nghiệp mới thành lập có thể đăng ký kinh doanh bằng văn phòng ảo không?",
    answer:
      "Có. Các cơ sở của V-Office đều có đầy đủ pháp lý cho thuê hợp lệ, hỗ trợ xuất hóa đơn VAT, đặt biển tên công ty tại sảnh và tiếp nhận thư từ cơ quan thuế theo đúng quy định.",
  },
  {
    question: "Thời gian thuê tối thiểu và thủ tục bàn giao mất bao lâu?",
    answer:
      "Hợp đồng linh hoạt từ 6–12 tháng đối với văn phòng trọn gói/coworking và từ 1–3 năm với mặt sàn truyền thống. Các phòng trọn gói có thể bàn giao để đội ngũ vào làm việc ngay trong 24 giờ.",
  },
  {
    question: "Làm sao để tính trước chi phí thuê văn phòng hàng tháng?",
    answer:
      "Bạn chỉ cần bấm 'Chi tiết & Tính phí' trên bất kỳ tòa nhà nào trong danh mục V-Office, nhập diện tích dự kiến (m²), hệ thống sẽ tự động tính tiền thuê, phí dịch vụ và quy đổi sang VND ngay lập tức.",
  },
];
