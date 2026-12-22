# V-Office — Thiết kế hệ thống & sản phẩm (Spec)

**Ngày:** 2026-12-22  
**Thương hiệu:** V-Office (Cho thuê văn phòng tại Hà Nội)  
**Phong cách:** Apple Website Aesthetic (tối giản, độ tương phản cao, Bento Grid, kính mờ, khoảng trắng lớn) — tham chiếu `design-system/MASTER.md`.

---

## 1. Mục tiêu (Intent & Why)
Xây dựng website giới thiệu và tìm kiếm văn phòng cho thuê tại Hà Nội cho thương hiệu **V-Office**, tối ưu trải nghiệm khám phá không gian sang trọng theo phong cách Apple và chuyển đổi khách hàng thành yêu cầu **Đặt lịch xem văn phòng miễn phí**.

## 2. Phạm vi (Goals, Non-Goals, Anti-Goals)
- **Goals:**
  - Hiển thị danh mục văn phòng thực tế tại 6 quận trọng điểm Hà Nội: Hoàn Kiếm, Ba Đình, Cầu Giấy, Đống Đa, Nam Từ Liêm, Thanh Xuân.
  - Hỗ trợ 4 loại hình: Văn phòng truyền thống, Văn phòng trọn gói, Coworking, Văn phòng ảo.
  - Bộ lọc thời gian thực theo quận, loại hình, hạng tòa nhà (A/B/C), diện tích và khoảng giá.
  - Trang/modal chi tiết văn phòng kèm bộ ảnh, thông số tòa nhà, tiện ích, **bảng tính ước lượng chi phí thuê/tháng** theo diện tích nhập vào.
  - Form **Đặt lịch xem văn phòng miễn phí** có kiểm tra dữ liệu (họ tên, SĐT Việt Nam, ngày xem, văn phòng quan tâm) và trạng thái xác nhận rõ ràng.
- **Non-Goals (v1):**
  - Chưa xây dựng backend database thật, hệ thống đăng nhập hay trang quản trị CMS.
  - Chưa tích hợp thanh toán trực tuyến hoặc bản đồ Google Maps API cần key trả phí (dùng vị trí quận/địa chỉ trực quan).
- **Anti-Goals:**
  - Không nhồi nhét banner quảng cáo, màu sắc sặc sỡ hay chữ quá dày phá vỡ cảm giác tinh gọn của Apple.
  - Không dùng emoji làm icon giao diện.

## 3. Các hướng tiếp cận đã cân nhắc (Approaches)
1. **Vite + React + TypeScript + Tailwind CSS + Vitest (Đã chọn):**
   - *Ưu điểm:* Khởi động và build cực nhanh, không cần cấu hình server phức tạp cho v1 dữ liệu tĩnh, hỗ trợ lọc/tính chi phí/modal mượt tức thì, tương thích sẵn với bộ kiểm thử `Vitest` trong cấu hình chất lượng code.
   - *Đánh đổi:* Nếu sau này cần SEO đa trang động từ database sẽ cần nâng cấp lên Next.js/SSR.
2. **HTML/CSS/JS thuần:**
   - *Đánh đổi:* Dễ rối khi quản lý trạng thái bộ lọc, bảng tính chi phí, modal chi tiết và khó viết unit test tự động.
3. **Next.js App Router + Database (Supabase):**
   - *Đánh đổi:* Quá nặng cho phiên bản đầu chưa cần CMS/auth, tăng thời gian cấu hình biến môi trường.

## 4. Kiến trúc trang & Trải nghiệm người dùng
- **Sticky Glass Header:** Logo `V-Office`, menu gọn 4 mục, nút pill xanh `Đặt lịch xem`.
- **Hero Section (Dark Cinematic `#000000`):** Tiêu đề lớn kiểu Apple ("Không gian làm việc. Nâng tầm doanh nghiệp tại Hà Nội."), thanh tìm kiếm nhanh gọn (Quận + Loại hình + nút Tìm ngay) và hình ảnh kiến trúc văn phòng hiện đại.
- **Bento Grid Giới thiệu V-Office (`#F5F5F7`):** 4–5 ô Bento bất đối xứng nêu bật con số (50+ tòa nhà hạng A/B, 6 quận trung tâm, tư vấn 0đ phí môi giới, bàn giao nhanh 24h).
- **Khu vực Khám phá & Lọc văn phòng:** Thanh filter pill theo Quận, Loại hình, Hạng tòa nhà, thanh tìm kiếm từ khóa + sắp xếp giá; lưới thẻ văn phòng tối giản (ảnh 16:10, tên tòa nhà, quận, hạng, giá $/m²/tháng, diện tích trống, nút xem chi tiết & đặt lịch).
- **Chi tiết văn phòng (Drawer/Modal toàn màn hình kiểu Apple):** Thông số chi tiết, danh sách tiện ích, **Công cụ ước tính chi phí thuê** (nhập diện tích $m^2$ → tính tiền thuê + phí dịch vụ + tổng VND/USD ước tính mỗi tháng), nút mở form Đặt lịch xem.
- **Dark Showcase & Quy trình 3 bước + Đánh giá khách hàng:** Nền tối tương phản cao tạo nhịp điệu giống Apple product page.
- **Form Đặt lịch xem văn phòng + Footer tối giản:** Xác thực dữ liệu ngay trên client, lưu lịch sử yêu cầu vào `localStorage` để khách xem lại trạng thái đã gửi.
