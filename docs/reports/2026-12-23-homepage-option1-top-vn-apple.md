# Báo Cáo Hoàn Thành: Thiết Kế Lại Trang Chủ V-Office (Phương Án 1 — Top Google VN × Bo Viền Apple)

- **Ngày thực hiện:** 23/12/2026
- **Nhánh Git:** `feat/avelor-apple-ui`
- **Commit code giao diện:** `f098cda`
- **Môi trường triển khai:** Vercel **Preview** (giữ nguyên bản Production `https://v-office-eight.vercel.app` chờ duyệt)
- **Link Preview Vercel:** https://v-office-crvuhou83-tungpp001s-projects.vercel.app
- **Link nhánh Preview cố định:** https://v-office-git-feat-avelor-apple-ui-tungpp001s-projects.vercel.app

---

## 1. Mục tiêu & Định hướng thiết kế (Phương án 1)

Chuyển đổi trang chủ V-Office từ tông tối editorial sang phong cách **sáng, tin cậy chuẩn Top Google bất động sản văn phòng Việt Nam** (tham khảo cấu trúc chuyển đổi cao của Maison Office, OfficeSpace, PropertyPlus, GreenOffice) kết hợp **bo viền lớn tinh tế kiểu Apple** (`rounded-[26px]`–`rounded-[34px]`) và hiệu ứng chiều sâu 3D mượt mà:

- **Bảng màu thương hiệu:** Nền sáng `#F5F5F7` / `#FFFFFF`, Xanh Navy doanh nghiệp `#0F2942`, điểm nhấn Vàng đồng ấm `#B4692C` / `#F5C18A`.
- **Tối ưu chuyển đổi (CRO) & SEO Hà Nội:** Minh bạch giá VNĐ theo tháng song song USD/m², phân loại 4 gói dịch vụ rõ ràng, bản đồ 7 quận có ảnh thật, form nhận báo giá gắn ngay trên trang chủ và thanh liên hệ nhanh Zalo/Hotline.

---

## 2. Các thay đổi chính theo từng thành phần

### Thành phần tạo mới (3 files)
1. `src/components/ServicePackages.tsx`:
   - 4 thẻ gói dịch vụ có giá tham khảo VNĐ: **Văn phòng ảo** (`1.200.000 đ/tháng`), **Coworking** (`1.800.000 đ/chỗ/tháng`), **Văn phòng trọn gói** (`6.500.000 đ/phòng/tháng` — gắn nhãn *Phổ biến nhất*), **Văn phòng truyền thống** (`Từ $16/m²/tháng`).
   - Bảng so sánh nhanh 4 mô hình (`#bang-gia`) theo 5 tiêu chí (ngân sách, quy mô, nội thất, ĐKKD/VAT, thời gian bàn giao).
2. `src/components/InlineLeadSection.tsx`:
   - Form nhận báo giá đặt trực tiếp trên trang chủ (`#nhan-bao-gia`), gọi thật tới `POST /api/leads` kèm ô đồng ý thu thập dữ liệu cá nhân, honeypot chống spam, `idempotency_key` chống gửi trùng và phương án gọi hotline `0896928111` khi API báo lỗi.
3. `src/components/FloatingContactBar.tsx`:
   - Thanh liên hệ nhanh cố định góc phải dưới gồm **Chat Zalo** (`https://zalo.me/0896928111`), **Gọi 0896928111** và **Đặt lịch xem**.
   - Tự động hiện mượt sau khi cuộn qua phần Hero (`scrollY > 260px`) để không che khuất nút "Tìm văn phòng" trên thanh tìm kiếm.

### Thành phần nâng cấp & đồng bộ bảng màu (13 files)
- `index.html`, `src/index.css`: Đổi nền sáng `#F5F5F7`, thêm các token Apple × Navy (`.apple-light-nav`, `.apple-bezel-frame`, `.luxury-card-light`, `.luxury-card-dark`).
- `src/components/Navbar.tsx`: Thanh điều hướng dạng viên thuốc kính mờ sáng, gắn trực tiếp hotline `0896928111` và nút `Nhận báo giá`.
- `src/components/Hero.tsx`: Khung Hero bo tròn lớn (`rounded-[34px]`), lớp phủ Navy tăng độ tương phản chữ, 3 cảnh chuyển đổi (`Việt Á`, `ICON4`, `Hồ Gươm Plaza`), thẻ nổi hiển thị giá VNĐ + USD và thanh tìm kiếm tích hợp.
- `src/components/BentoShowcase.tsx`: Nâng cấp thành dải 3 cam kết cốt lõi + **7 thẻ quận Hà Nội có ảnh thật** (số tòa nhà, số sàn trống, giá khởi điểm, nút lọc nhanh & liên kết tới trang SEO từng quận).
- `src/components/OfficeExplorer.tsx`: Hiển thị song song **giá USD/m²** và **ước tính tổng chi phí VNĐ/tháng** (`≈ X,X tr/tháng`) trên toàn bộ 10 tòa nhà thật từ GreenOffice.
- `src/components/FaqSection.tsx`, `src/components/ProcessAndTestimonials.tsx`, `src/components/Footer.tsx`: Đồng bộ sang bảng màu sáng `#F5F5F7` và Navy `#0F2942` / `#0B1F33`.
- `src/components/DistrictSeoPage.tsx`, `src/components/BuildingSeoPage.tsx`, `src/components/ArticleSeoPage.tsx`: Đồng bộ phần đầu trang sang Navy `#0F2942` và nền nội dung `#F5F5F7`.
- `src/App.tsx`: Sắp xếp luồng trang chủ hoàn chỉnh: `Hero` → `ServicePackages` → `BentoShowcase` (7 quận) → `OfficeExplorer` (10 cơ sở) → `InlineLeadSection` → `FaqAndGuides` → `ProcessAndTestimonials` → `Footer` + `FloatingContactBar`.

---

## 3. Kết quả kiểm thử & Build

- **Unit tests (`npm.cmd test`):** **PASS 6/6 file test — 34/34 test case đạt** (`scroll3d`, `tilt3d`, `officeUtils`, `seoRoutes`, `seo`, `leadServer`).
- **Production build (`npm.cmd run build`):** **PASS — 0 lỗi TypeScript / Vite**.
  - Sinh đầy đủ `dist/sitemap.xml` (**21 URL**) và **20 trang HTML SEO pre-render** (7 quận, 10 tòa nhà, 3 cẩm nang).
- **Kiểm tra trình duyệt thực tế (`http://localhost:5173/`, `1440×900`):**
  - **0 lỗi Console / Page error**, **0 tràn ngang** (`scrollWidth <= innerWidth`).
  - Đã xử lý triệt để 2 điểm tinh chỉnh phát hiện khi chụp màn hình: ẩn `FloatingContactBar` khi ở đỉnh trang (`scrollY <= 260`) để không đè lên nút `Tìm văn phòng`, và chuyển dòng tiêu đề phụ Hero sang kiểu chữ sắc nét hơn cho dấu tiếng Việt.

---

## 4. Lưu ý & Việc tiếp theo

1. **Form gửi lead thật trên Preview:** Hiện project `v-office` trên Vercel chưa được cấu hình 6 biến môi trường Preview (Supabase + Resend). Khi chưa thêm biến môi trường, gửi form sẽ báo lỗi an toàn và hiện nút gọi trực tiếp hotline `0896928111`.
2. **Đẩy lên bản chính thức (Production):** Khi bạn duyệt giao diện Preview tại link trên, mình sẽ gộp nhánh vào `main` và deploy lên `https://v-office-eight.vercel.app`.
