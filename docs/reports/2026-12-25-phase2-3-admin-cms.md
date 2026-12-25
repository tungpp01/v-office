# Báo Cáo Hoàn Thành: GĐ2 & GĐ3 — Dashboard Quản Trị `/admin` & CMS Kiểu WordPress

- **Ngày thực hiện:** 25/12/2026
- **Nhánh Git:** `feat/admin-cms-phase2-3` (commit code: `6e78633`)
- **Môi trường triển khai:** Vercel **Preview** (không ghi đè Production `https://v-office-eight.vercel.app`)
- **Link Preview Vercel:** https://v-office-4o1nyu0a0-tungpp001s-projects.vercel.app
- **Link `/admin` Preview:** https://v-office-4o1nyu0a0-tungpp001s-projects.vercel.app/admin
- **Link cố định theo nhánh:** https://v-office-git-feat-admin-cms-phase2-3-tungpp001s-projects.vercel.app
- **Deployment ID:** `dpl_Gppy6Cc5SMSVSmcc9pCbwbE2hMob`
- **Database Supabase (`v-office-dev`):** Đã áp dụng thành công migration `202612250001_phase2_3_cms_schema.sql`.

---

## 1. Những gì đã hoàn thành

### 1.1. Database & Storage (`supabase/migrations/202612250001_phase2_3_cms_schema.sql`)
- Tạo mới 3 bảng đều bật **RLS 100%**:
  - `public.article_categories` (đã seed 3 danh mục: *Bảng giá thị trường*, *Kinh nghiệm thuê*, *Khu vực nổi bật*).
  - `public.media_assets` + Storage bucket `voffice-media` (public read, giới hạn **5 MB**, chỉ nhận `image/jpeg`, `image/png`, `image/webp`, `image/avif`).
  - `public.url_redirects` (tự động chuyển hướng **HTTP 301** khi đổi slug bài viết, tự xử lý chống vòng lặp redirect).
- Nâng cấp bảng `public.articles` hỗ trợ đầy đủ: `id uuid`, `category_id`, `content_html`, `status` (`draft | published | hidden | scheduled | trashed`), `scheduled_at`, `deleted_at`, `seo_title`, `seo_description`, `og_image`, `cover_alt`.
- Chuyển đổi toàn bộ **3 bài viết hiện có** sang `content_html` chuẩn, **giữ nguyên 100% URL cũ** (`/cam-nang/...`).
- Seed sẵn email `officevietnamv@gmail.com` vào bảng `public.notification_recipients`.

### 1.2. Backend API bảo mật & SEO động (`api/`)
Mọi API `/api/admin/*` đều kiểm tra JWT Supabase Auth (HttpOnly cookie `voffice_admin_token`) + đối chiếu `public.admin_users.is_active = true` ở phía server:
- `api/admin/auth.ts`: Đăng nhập (`POST`), kiểm tra phiên (`GET`), đăng xuất (`DELETE`).
- `api/admin/dashboard.ts`: Tính số liệu thật (`Lead mới`, `Lead tháng này`, `Bài đã đăng`, `Cơ sở đang hiện`), biểu đồ lead theo ngày (14/30 ngày), biểu đồ lead theo nguồn (`UTM`/`gclid`/referrer), 6 lead mới nhất & 6 bài viết gần đây.
- `api/admin/leads.ts`: Tìm kiếm, lọc trạng thái, phân trang, cập nhật trạng thái lead.
- `api/admin/recipients.ts`: Thêm/xóa, bật/tắt nhiều email nhận thông báo, nút **"Gửi thử"** gọi Resend có timeout 5s. Đồng thời cập nhật `api/leads.ts` tự động lấy danh sách email đang bật từ DB (fallback về `LEAD_NOTIFY_EMAILS`).
- `api/admin/articles.ts`: CRUD bài viết, kiểm tra slug không trùng, làm sạch HTML chống XSS ở server bằng `sanitize-html`, hẹn giờ xuất bản, thùng rác + khôi phục, tự ghi **301** vào `url_redirects` khi đổi slug, sinh link xem trước có chữ ký HMAC (`?preview_token=...`).
- `api/admin/media.ts`: Upload ảnh vào Supabase Storage `voffice-media`, kiểm tra MIME & dung lượng ≤ 5 MB, sửa `alt_text`, xóa ảnh.
- `api/admin/content.ts`: Router quản lý `categories`, `offices`, `districts`, `faqs`, `testimonials`, `settings`.
- `api/public-data.ts`, `api/render.ts`, `api/sitemap.ts` + `vercel.json`:
  - Bỏ sinh 20 file HTML tĩnh đè lên Function; thay bằng `api/render.ts` trả HTML gốc chuẩn SEO từ DB (có fallback dự phòng khi Supabase lỗi, xử lý **301** từ `url_redirects`, gắn `X-Robots-Tag: noindex` cho trang xem trước và `/admin`).
  - `api/sitemap.ts` trả `/sitemap.xml` động cập nhật ngay khi đăng bài mới hoặc thêm/ẩn văn phòng.

### 1.3. Giao diện Admin CMS (`src/components/admin/` — UI UX Pro Max × V-Office)
- Tách riêng hoàn toàn qua `React.lazy` (`AdminApp` ~20.7 KB gzip), **không làm chậm trang công khai**.
- **Sidebar tối `#0B1F33` thu gọn được** (`244px ↔ 76px`, mobile thành Drawer) đủ 8 mục: `Tổng quan`, `Bài viết`, `Danh mục`, `Thư viện ảnh`, `Văn phòng`, `Nội dung trang`, `Khách hàng`, `Cài đặt`.
- **Topbar:** Tìm kiếm nhanh, nút mở website, tài khoản admin & đăng xuất.
- **Màn hình Tổng quan:** 4 thẻ KPI thật, biểu đồ SVG Area/Line (14/30 ngày), biểu đồ cột ngang theo nguồn, danh sách lead mới nhất & bài viết gần đây; đủ trạng thái **Loading Skeleton / Trống / Lỗi + Thử lại**.
- **Trình soạn thảo kiểu WordPress:** 2 cột (Tiêu đề, Slug kiểm tra trùng & cảnh báo 301, Rich text toolbar H2/H3/B/I/List/Link/Chèn ảnh từ Thư viện, hộp SEO + Google SERP preview + OG image, chọn trạng thái/hẹn giờ & nút Xem trước).
- **Thư viện ảnh:** Nén ảnh WebP phía trình duyệt trước khi upload, chỉnh `Alt`, chép URL và tích hợp chọn ảnh trực tiếp trong trình soạn thảo & quản lý văn phòng.

---

## 2. Kết quả kiểm thử & Build
- **Unit tests (`npm.cmd test`):** **PASS 8/8 file test — 44/44 test case đạt** (bổ sung `src/lib/adminServer.test.ts` kiểm thử làm sạch XSS, `slugifyVi`, kiểm tra MIME/5MB ảnh, hiển thị bài hẹn giờ/nháp/rác, xác thực preview token HMAC và tổng hợp số liệu Dashboard).
- **Build (`npm.cmd run build`):** **PASS — 0 lỗi TypeScript / Vite**.

---

## 3. Hướng dẫn tự kiểm tra & Cấp quyền tài khoản Admin đầu tiên

1. **Nạp biến môi trường Preview trên Vercel** (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `LEAD_FROM_EMAIL`, `LEAD_NOTIFY_EMAILS`, `RATE_LIMIT_SALT`) rồi bấm Redeploy Preview.
2. **Tạo tài khoản admin đầu tiên trên Supabase (`v-office-dev`):**
   - Vào **Authentication → Users → Add user** tạo email `officevietnamv@gmail.com` + mật khẩu mạnh, copy `User UID`.
   - Chạy 1 dòng SQL trong **SQL Editor**:
     ```sql
     insert into public.admin_users (user_id, email, role, is_active)
     values ('<USER_UID>', 'officevietnamv@gmail.com', 'admin', true)
     on conflict (email) do update set user_id = excluded.user_id, is_active = true;
     ```
3. Mở https://v-office-4o1nyu0a0-tungpp001s-projects.vercel.app/admin, đăng nhập và kiểm thử đủ 8 mục menu + tạo 1 bài viết mới + đổi slug kiểm tra **301** + mở `/sitemap.xml`.

---

## 4. Việc còn lại & Rủi ro
- **Việc còn lại:** GĐ4 (Thống kê lượt xem trang, nguồn truy cập, cơ sở xem nhiều, tỷ lệ chuyển đổi lọc 7/30 ngày, không lưu dữ liệu cá nhân).
- **Rủi ro lưu ý:** Hiện Vercel chưa có biến môi trường `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY`, nên `/admin` trên Preview sẽ báo `503 Máy chủ chưa cấu hình...` cho đến khi bạn nạp biến môi trường trên Vercel Dashboard.
