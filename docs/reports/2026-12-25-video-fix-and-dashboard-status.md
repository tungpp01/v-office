# Báo Cáo Kiểm Tra & Sửa Lỗi Video Đầu Trang + Trạng Thái Dashboard `/admin`

- **Ngày thực hiện:** 25/12/2026
- **Nhánh Git Production (`main`):** commit sửa lỗi `ce94feb`
- **Deployment Production:** `dpl_FvYgcRDVGxCBK9RqhfRHutVKPBFf` → https://v-office-eight.vercel.app

---

## 1. Kết quả kiểm tra nguyên nhân video hiển thị sai & Đã sửa xong

### Nguyên nhân tìm thấy
1. **Kiểm tra đối chiếu mã băm SHA-256:** Cả 2 file video bạn gửi lên và file `public/videos/elevator-ride.mp4` trong mã nguồn đều có **cùng 1 mã SHA-256 giống hệt nhau từng byte**:
   - `AA3A659B22EFEBFBC684D6B14705D58928F8199F4C58381D8B125A8F04979941` (`2.446.565` bytes).
2. **Lỗi thật khiến bạn thấy sai trên web:** Máy tính Windows đang bật chế độ hệ thống `prefers-reduced-motion: reduce`. Ở bản trước, đoạn `{!reducedMotion && <video ... />}` trong `src/components/ElevatorHero.tsx` đã **gỡ bỏ hoàn toàn thẻ `<video>`** và hiện ảnh tĩnh `scene-0-tower-day.jpg` thay vì video thật của bạn!

### Cách đã sửa & Kết quả test trực tiếp trên trình duyệt (`1440×900`)
- **Đã sửa:** Luôn giữ thẻ `<video src="/videos/elevator-ride.mp4">` gắn trong DOM và tua theo cuộn chuột ngay cả khi Windows bật `prefers-reduced-motion: reduce` (khi bật reduced-motion chỉ tắt độ trễ lerp để bám cuộn tức thì), tự ẩn lớp ảnh tĩnh ngay khi video tải xong, và thêm khoảng đệm phải (`lg:pr-[175px]`) để chữ `CUỘN ĐỂ DI CHUYỂN` không bị đè bởi thanh nổi góc phải.
- **Kết quả kiểm chứng thực tế trên trình duyệt:**
  - `GET /videos/elevator-ride.mp4`: **HTTP 206 Partial Content**, `video/mp4`, `2.446.565` bytes, **0 lỗi console**, **0 request lỗi**.
  - Tại `scrollY = 0`: Hiển thị đúng khung hình đầu video của bạn (mặt tiền tòa nhà kính – bê tông hiện đại, ốp gỗ/đồng ấm, mái kính lối vào).
  - Tại `scrollY = 2000px`: Video tua mượt sang cảnh sảnh thông tầng bên trong (quầy lễ tân gỗ cong bên trái, cây xanh, cầu thang lan can kính lên tầng lửng), tiêu đề Hero mờ ẩn gọn, thanh trạng thái cập nhật `50% • CUỘN ĐỂ DI CHUYỂN`.
- **Unit tests & Build:** **42/42 unit tests PASS** (8/8 file test), **Production build PASS (0 lỗi)**.

---

## 2. Trạng thái Dashboard quản trị `/admin` (GĐ2 + GĐ3)

- **Đã code xong 100% và chạy test đạt (44/44 test)** trên nhánh riêng **`feat/admin-cms-phase2-3`** (commit `6e78633`), chưa gộp lên `main` vì đang chờ bạn/PM duyệt trước khi đẩy Production.
- **Link xem Dashboard `/admin` bản Preview:** https://v-office-4o1nyu0a0-tungpp001s-projects.vercel.app/admin
- **Báo cáo chi tiết GĐ2+GĐ3:** `docs/reports/2026-12-25-phase2-3-admin-cms.md`
- **Lưu ý để đăng nhập được thật:** Cần nạp 6 biến môi trường Supabase + Resend trên Vercel và tạo 1 tài khoản admin `officevietnamv@gmail.com` trong Supabase Auth + bảng `admin_users`. Nếu bạn xác nhận, mình sẽ gộp luôn `/admin` lên bản chính thức `https://v-office-eight.vercel.app/admin`.
