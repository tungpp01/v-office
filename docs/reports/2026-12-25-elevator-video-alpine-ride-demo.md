# Báo Cáo Hoàn Thành: Bản Demo Video Cuộn Thang Máy (Alpine Tower Ride × V-Office)

- **Ngày thực hiện:** 25/12/2026
- **Nhánh Git:** `feat/elevator-scroll-hero` (commit code: `1f5104e`)
- **Môi trường triển khai:** Vercel **Preview Demo** (giữ nguyên Production `https://v-office-eight.vercel.app`)
- **Link Demo Vercel Preview:** https://v-office-o2nxslyya-tungpp001s-projects.vercel.app
- **Link cố định theo nhánh:** https://v-office-git-feat-elevator-scroll-hero-tungpp001s-projects.vercel.app
- **Deployment ID:** `dpl_22tqedVvvjG4D35BpkdH9EHngPEL`

---

## 1. Kiến trúc kỹ thuật đã áp dụng (đúng phụ lục Alpine Tower Ride + quy tắc V-Office)

1. **Video cuộn thật (`public/videos/elevator-ride.mp4`, ~2.45 MB):**
   - Đặt trong tầng video riêng phủ trên 7 lớp ảnh keyframe.
   - Cuộn chuột xuôi/ngược theo timeline **10 giây (`T_END = 10`)** bên trong khối `1040vh` (`position: sticky; top: 0; height: 100vh`), với độ trễ êm `cur += (target - cur) * 0.085` và 4% cuối giữ nhịp dừng đẹp.
   - Video tự mờ hiện (`t ∈ [1.2, 1.45]`), tua mượt theo vị trí cuộn suốt hành trình (`t ∈ [1.2, 9.0]`), và mờ chuyển sang ảnh tòa nhà về đêm (`t ∈ [9.0, 9.3]`). Nếu mạng chậm chưa kịp tải video, **7 lớp ảnh keyframe** bên dưới lập tức thay thế mượt mà không có khung trống.
2. **Động cơ 7 lớp ảnh keyframe chống lộ mép (`src/lib/elevatorScroll.ts`):**
   - Dùng đúng bảng keyframe `[t, opacity, scale, panX, panY]` với easing `easeInOutQuad` và tính toán kích thước phủ thật `computeCoverSize` + kẹp tọa độ `panX/panY` chặt chẽ để **không bao giờ lộ mép ảnh** ở mọi tỷ lệ màn hình.
3. **Các lớp hiệu ứng đặc trưng theo màu thương hiệu V-Office (Navy `#0B1F33` / `#0F2942` + Vàng đồng `#F5C18A` / `#B4692C`):**
   - **Hero mở đầu (`t < 1.65`):** Mờ dần và trượt lên (`blur` + `translateY`) khi thang máy rời mặt đất; toàn bộ chữ là HTML thật trong DOM (`<h1>`, `line-height: 1.15`, `lang="vi"`).
   - **9 nhãn tọa độ không gian `(u, v)`:** Nổi bật bằng chấm phát sáng + thanh nối 1px + khung kính mờ theo từng khoảng thời gian `tIn → tOut`, tự kẹp trong khung hình để không bao giờ tràn mép. Chỉ dùng nội dung thật của V-Office (`SỐ 9 PHỐ DUY TÂN`, `0Đ PHÍ MÔI GIỚI`, `LỄ TÂN SONG NGỮ`, `VĂN PHÒNG ẢO 1,2TR`, `PANTRY & TRÀ CAFÉ`, `COWORKING 1,8TR/CHỖ`, `TRỌN GÓI TỪ 6,5TR`, `BÀN GIAO TRONG 24H`, `PHÒNG HỌP TIÊU CHUẨN`).
   - **Thanh hành trình bên phải & 5 gạch tiến độ dưới đáy:** Cho phép bấm nhảy mượt tới bất kỳ cảnh nào từ `01` đến `07`, cộng nút **"Xem ngay 10 tòa nhà ↓"** để nhảy xuống danh sách.
   - **Vệt sáng vàng leo cạnh tòa nhà về đêm (`#trace`, `t ∈ [9.5, 10]`):** Chạy dọc theo mép tòa nhà `scene-6-tower-night.jpg`.
   - **Lời kết Finale (`t ≥ 9.25`):** Hiện lần lượt từng dòng từ trạng thái mờ (`blur(10px)` + `translateY(24px)`) với nút `Nhận tư vấn miễn phí`, `Khám phá 10 cơ sở` và thanh tìm kiếm nhanh.
   - **Hỗ trợ `prefers-reduced-motion: reduce`:** Tự chuyển sang chế độ tĩnh gọn không cuộn dài.

---

## 2. Kết quả kiểm thử & Build
- **Unit tests (`npm.cmd test`):** **PASS 8/8 file test — 42/42 test case đạt** (`src/lib/elevatorScroll.test.ts` kiểm thử timeline 0..10s, pan clamping chống lộ mép, video fade-in/out và map tọa độ `(u, v)`).
- **Build (`npm.cmd run build`):** **PASS — 0 lỗi TypeScript / Vite**.

---

## 3. Ghi chú quan trọng
- **Nội dung V-Office giữ nguyên 100%:** Không dùng bất kỳ chữ, số, ảnh, video hay link nào của *Halden Peaks*. Ẩn các yếu tố web không có thật (bộ đếm 48 tầng, 245 m², đồng hồ 16:00–20:30).
- **Bản chính thức (`https://v-office-eight.vercel.app`) chưa thay đổi.** Khi bạn xem bản Demo ưng ý (và gửi ảnh không watermark nếu muốn thay 5 ảnh nội thất), mình sẽ gộp lên `main` và deploy Production!
