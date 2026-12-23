# Báo Cáo Hoàn Thành: Chuẩn Hóa Chạy Google Ads & Triển Khai Production

- **Ngày thực hiện:** 23/12/2026
- **Nhánh Git:** `main` (đã gộp từ `feat/avelor-apple-ui`, commit `06e400c`)
- **Môi trường triển khai:** **Production** trên Vercel
- **URL Production chính thức:** https://v-office-eight.vercel.app
- **Deployment ID:** `dpl_GPEmqmozCEbvfQ1gPDwv9dopfWmx`
- **Database Supabase (`v-office-dev`):** Đã chạy migration `202612230003_add_lead_ads_attribution.sql` bổ sung cột UTM & `gclid` vào bảng `public.leads`.

---

## 1. Các hạng mục chuẩn bị chạy Google Ads đã hoàn thành

### 1.1. Đo chuyển đổi Google Ads / GA4 / GTM (`src/lib/tracking.ts`)
- Tự động nạp Google Tag (`gtag.js` / GTM) từ biến môi trường công khai (không cần sửa code khi gắn mã):
  - `VITE_GA_MEASUREMENT_ID` (ví dụ `G-XXXXXXXXXX`)
  - `VITE_GOOGLE_ADS_ID` (ví dụ `AW-123456789`)
  - `VITE_GOOGLE_ADS_LEAD_LABEL` (nhãn chuyển đổi gửi form)
  - `VITE_GTM_ID` (nếu dùng Google Tag Manager)
- Tự động bắn 3 sự kiện chuyển đổi chuẩn Google Ads:
  - `generate_lead` (+ sự kiện `conversion` của Google Ads): **chỉ bắn khi server lưu lead thành công** (cả form modal lẫn form ngay trang chủ).
  - `click_call`: đo lượt bấm gọi `0896928111` (ở thanh nổi desktop, thanh cố định mobile, footer).
  - `click_zalo`: đo lượt bấm Chat Zalo `0896928111`.

### 1.2. Tự động bắt & lưu `UTM` + `gclid` vào Supabase & Email (`src/lib/leadServer.ts`)
- Khi khách bấm từ quảng cáo Google (ví dụ `?utm_source=google&utm_medium=cpc&utm_campaign=...&utm_term=...&gclid=...`), trình duyệt tự động lưu thông tin chiến dịch vào `sessionStorage` và đính kèm khi khách gửi form.
- Server kiểm tra độ dài, làm sạch dữ liệu, lưu vào các cột `utm_source`, `utm_medium`, `utm_campaign`, `utm_term`, `utm_content`, `gclid`, `landing_page` trong bảng `public.leads`, đồng thời hiển thị thêm dòng **"Nguồn / Ads"** (đã escape HTML an toàn) trong email thông báo Resend.

### 1.3. Trang Chính Sách Bảo Mật (`/chinh-sach-bao-mat`)
- Tạo mới `src/components/PrivacyPolicyPage.tsx` chuẩn Nghị định 13/2023/NĐ-CP và chính sách kiểm duyệt Google Ads (mục đích thu thập, phạm vi sử dụng, bảo mật RLS/HTTPS, đầu mối liên hệ `0896928111` & `officevietnamv@gmail.com`).
- Đã gắn link trong Footer và ngay cạnh ô đồng ý của form báo giá.
- Đã đưa vào `sitemap.xml` (**22 URL**) và pre-render sẵn `dist/chinh-sach-bao-mat/index.html`.

### 1.4. Thanh chuyển đổi cố định trên Điện thoại (`src/components/FloatingContactBar.tsx`)
- **Mobile (`< 768px`):** Thanh cố định dưới đáy màn hình gồm 3 nút hành động rõ ràng: **Gọi ngay**, **Chat Zalo**, **Báo giá** (tối ưu cho 70%+ traffic Google Ads từ điện thoại).
- **Desktop (`>= 768px`):** Thanh nổi bên phải chỉ hiện sau khi cuộn qua phần Hero (`scrollY > 260px`) để không che khuất thanh tìm kiếm.

---

## 2. Kết quả kiểm thử & Build

- **Unit tests (`npm.cmd test`):** **PASS 7/7 file test — 38/38 test case đạt** (bổ sung `src/lib/tracking.test.ts` + test lưu/escape UTM & `gclid` trong `leadServer.test.ts` + test route `/chinh-sach-bao-mat`).
- **Production build (`npm.cmd run build`):** **PASS — 0 lỗi TypeScript / Vite**.
  - `sitemap.xml`: **22 URL**
  - Pre-rendered static SEO HTML: **21 trang** (7 quận, 10 tòa nhà, 3 cẩm nang, 1 chính sách bảo mật).
- **Kiểm tra trình duyệt thực tế (`http://localhost:5173/`):**
  - Desktop `1440×900`: 0 lỗi console, thanh nổi không còn đè lên nút `Tìm văn phòng` ở đầu trang.
  - `/chinh-sach-bao-mat`: hiển thị sắc nét, breadcrumb quay về trang chủ hoạt động tốt.
  - Mobile `390×844`: thanh cố định đáy màn hình (`Gọi ngay` / `Chat Zalo` / `Báo giá`) hiển thị chuẩn, 0 tràn ngang.

---

## 3. Checklist 2 phút trên Vercel trước khi nạp tiền bật Google Ads

Để form lưu lead thật vào Supabase, gửi email thật qua Resend và bắn chuyển đổi về Google Ads, bạn vào **Vercel Dashboard → Project `v-office` → Settings → Environment Variables** (chọn môi trường **Production**) và thêm:

### Nhóm 1 — Bắt buộc để Form lưu Lead & gửi Email (Server-only, KHÔNG có tiền tố `VITE_`)
1. `SUPABASE_URL` = URL project `v-office-dev` trên Supabase
2. `SUPABASE_SERVICE_ROLE_KEY` = Service Role Key của `v-office-dev`
3. `RESEND_API_KEY` = API key từ Resend
4. `LEAD_FROM_EMAIL` = `V-Office <onboarding@resend.dev>` (hoặc email theo tên miền riêng sau khi xác thực)
5. `LEAD_NOTIFY_EMAILS` = `officevietnamv@gmail.com`
6. `RATE_LIMIT_SALT` = chuỗi ngẫu nhiên 32 ký tự bất kỳ

### Nhóm 2 — Mã Google Ads / GA4 (khi bạn tạo tài khoản Google Ads xong)
7. `VITE_GA_MEASUREMENT_ID` = `G-XXXXXXXXXX` (tùy chọn)
8. `VITE_GOOGLE_ADS_ID` = `AW-XXXXXXXXX`
9. `VITE_GOOGLE_ADS_LEAD_LABEL` = nhãn chuyển đổi của hành động *Gửi form báo giá*
10. `VITE_GTM_ID` = `GTM-XXXXXXX` (nếu dùng GTM)

> **Lưu ý:** Sau khi thêm biến môi trường trên Vercel, bấm **Redeploy** 1 lần để bản Production nhận các biến mới. Tên miền riêng có thể gắn sau tại **Settings → Domains** mà không cần sửa code.
