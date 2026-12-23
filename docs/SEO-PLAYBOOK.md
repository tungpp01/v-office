# Hướng dẫn triển khai SEO Bước 3 & Bước 4 cho V-Office

> Bước 1 (Technical SEO, Meta, Schema JSON-LD, FAQ, `robots.txt`, `sitemap.xml`) và Bước 2 (21 URL đa trang chuẩn SEO + Pre-render HTML tĩnh cho 7 Quận, 10 Tòa nhà, 3 bài Cẩm nang) đã được cài đặt hoàn chỉnh trong mã nguồn.

---

## Bước 3 — Gắn tên miền riêng & Khai báo với Google

### 3.1. Gắn tên miền riêng vào Vercel (ví dụ `v-office.vn`)
1. Vào **Vercel Dashboard → Project `v-office` → Settings → Domains**.
2. Nhập tên miền của bạn (vd: `v-office.vn` và `www.v-office.vn`).
3. Trỏ bản ghi DNS tại nhà cung cấp tên miền theo hướng dẫn của Vercel (`A` → `76.76.21.21` và `CNAME www` → `cname.vercel-dns.com`).
4. Cập nhật hằng số `SITE_URL` trong `src/lib/seoRoutes.ts`, `scripts/generate-seo-assets.mjs` và `public/robots.txt` sang `https://v-office.vn`, sau đó build & deploy lại.

### 3.2. Xác minh Google Search Console & nộp Sitemap
1. Truy cập https://search.google.com/search-console và thêm thuộc tính (Domain hoặc URL Prefix).
2. Xác minh quyền sở hữu qua bản ghi DNS TXT (khuyên dùng).
3. Vào mục **Sitemaps**, nhập `sitemap.xml` và bấm **Gửi (Submit)**.
4. Kiểm tra bằng công cụ **URL Inspection** với trang chủ `/` và các trang quận như `/cho-thue-van-phong-cau-giay` để yêu cầu Google lập chỉ mục ngay.

### 3.3. Thiết lập Google Business Profile (Google Maps — SEO Địa phương)
Tạo hồ sơ Google Maps cho trụ sở chính (**Tầng 6, Tòa nhà Việt Á, Số 9 Phố Duy Tân, Cầu Giấy**) và các cơ sở trọng điểm (`ICON4`, `Licogi 13`, `Ladeco`, `MD Complex`, `Hồ Gươm Plaza`, `Minori`):
- Danh mục chính: **Văn phòng cho thuê / Coworking space**.
- Gắn link website trỏ thẳng về trang chi tiết từng cơ sở (vd: `/toa-nha/voffice-viet-a-duy-tan`).
- Đăng tối thiểu 10 ảnh thực tế không gian, phòng họp và sảnh tòa nhà.

---

## Bước 4 — Duy trì nội dung & Off-page tăng thứ hạng bền vững

1. **Lịch nội dung (2 bài / tuần trong `src/data/articles.ts`):**
   - Nhóm từ khóa giao dịch: *"cho thuê văn phòng phố Duy Tân"*, *"văn phòng trọn gói Khuất Duy Tiến"*, *"thuê văn phòng ảo quận Cầu Giấy"*.
   - Nhóm từ khóa so sánh: *"giá thuê văn phòng hạng A vs hạng B Hà Nội"*, *"checklist kiểm tra hợp đồng thuê văn phòng"*.
2. **Thu thập Review thật trên Google Maps:**
   - Sau mỗi lần dẫn khách khảo sát hoặc ký hợp đồng thành công, gửi link đánh giá 5 sao kèm ảnh thực tế (yếu tố xếp hạng Local Pack cực mạnh).
3. **Xây dựng Backlink uy tín:**
   - Đăng hồ sơ doanh nghiệp trên các danh bạ uy tín (YellowPages VN, TrangVang, LinkedIn Company Page, Facebook Page chính thức).
   - Đặt bài PR/guest post trên các trang tin khởi nghiệp & bất động sản văn phòng trỏ về trang chủ và 7 trang quận.
4. **Đo lường định kỳ hàng tháng:**
   - Theo dõi **Impressions, Clicks, CTR và vị trí trung bình** trong Google Search Console để tối ưu lại `<title>` và `<meta description>` cho các từ khóa đang đứng trang 2 (vị trí 11–20).
