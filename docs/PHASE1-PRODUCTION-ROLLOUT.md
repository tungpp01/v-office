# Kế hoạch đưa Giai đoạn 1 lên Production (Chỉ thực hiện sau khi PM duyệt)

> **Cập nhật quyết định:** Dùng trực tiếp project **`v-office-dev`** (`ap-southeast-1`) cho cả Preview và Production (không tạo `v-office-prod`, chi phí Supabase = **\$0/tháng** trong giới hạn 2 project miễn phí cùng `quanoc-dev`). **Lưu ý:** Sau khi test xong nên đánh dấu hoặc xóa các dòng lead test để giữ sạch bảng `leads`.

> **Lưu ý:** **Không** deploy lên Production (`main`) cho đến khi PM duyệt GĐ1 trên bản Preview.

---

## 1. Giới hạn Supabase Free & Dự toán chi phí

- **Giới hạn hiện tại của tổ chức `tungpp001's Org` (gói Free):**
  - Supabase Free cho phép tối đa **2 project đang hoạt động** cùng lúc.
  - Hiện đã dùng **2/2 project miễn phí**:
    1. `quanoc-dev` (project có sẵn — không đụng vào).
    2. `v-office-dev` (project môi trường Preview/Dev vừa tạo — \$0).
- **Để tạo thêm `v-office-prod` (project thứ 3), có 2 phương án:**
  - **Phương án A — Khuyến nghị cho web thương mại:**
    - **Vercel Pro:** **\$20 / tháng** (bắt buộc theo điều khoản thương mại của Vercel).
    - **Supabase Pro:** **\$25 / tháng** (gồm 1 compute Micro, tự động backup hàng ngày, **không bị tạm ngủ sau 7 ngày**; nếu giữ cả `v-office-dev` chạy song song thì thêm \$10/tháng cho compute thứ 2, hoặc pause `v-office-dev` khi không test để giữ mức \$25/tháng).
    - **Resend:** **\$0 / tháng** (Free 3.000 mail/tháng; cần verify tên miền gửi riêng như `v-office.vn` để gửi tới mọi email).
    - **Tổng:** **\$45 / tháng** (hoặc \$55/tháng nếu chạy song song 2 compute Supabase).
  - **Phương án B — Tiết kiệm tạm thời khi mới chạy:**
    - Tạo 1 Supabase Organization Free mới riêng cho `v-office-prod` (**\$0/tháng**, lưu ý rủi ro tự ngủ sau 7 ngày không có traffic và không có backup tự động).

---

## 2. Quy trình triển khai Production từng bước

### Bước 1: Tạo Database `v-office-prod` & Chạy Migration
1. Tạo project `v-office-prod` tại region **Singapore (`ap-southeast-1`)**.
2. Chạy lần lượt 2 migration trong `supabase/migrations/`:
   - `202612230001_init_schema_rls.sql` (tạo 11 bảng, bật RLS 100%, tạo hàm `check_rate_limit`).
   - `202612230002_seed_voffice_data.sql` (nạp 10 cơ sở Hà Nội, 7 quận, 3 bài viết, 6 FAQ, đánh giá và `site_settings`).
3. Kiểm tra bảo mật RLS: gọi `GET /rest/v1/leads` bằng `anon` key phải trả rỗng / bị chặn; gọi `POST /rest/v1/leads` bằng `anon` key phải trả `401/403`.

### Bước 2: Cấu hình Biến môi trường trên Vercel (Scope: **Production**)
Vào **Vercel Dashboard → Project `v-office` → Settings → Environment Variables**, thêm riêng cho **Production** (tuyệt đối không gắn tiền tố `VITE_`):
- `SUPABASE_URL` = URL của `v-office-prod`
- `SUPABASE_SERVICE_ROLE_KEY` = Service Role Key của `v-office-prod`
- `RESEND_API_KEY` = API key từ Resend
- `LEAD_FROM_EMAIL` = `V-Office <no-reply@v-office.vn>` (sau khi verify domain trên Resend)
- `LEAD_NOTIFY_EMAILS` = `officevietnamv@gmail.com` (hoặc danh sách email sales cách nhau dấu phẩy)
- `RATE_LIMIT_SALT` = Chuỗi ngẫu nhiên bí mật mới (khác với bản Preview)

### Bước 3: Merge & Deploy Production
1. Merge PR từ nhánh `feat/phase1-leads-db` vào `main` sau khi PM duyệt.
2. Deploy bản Production trên Vercel.

### Bước 4: Gửi thử 1 Lead thật (Smoke Test)
1. Mở trang Production, bấm **Đặt lịch ngay**, điền thông tin test thật, tích ô đồng ý dữ liệu cá nhân và gửi.
2. Xác nhận:
   - Màn hình hiển thị mã lịch hẹn `VO-...` trả về từ server.
   - Bản ghi xuất hiện trong bảng `leads` của `v-office-prod` với `email_status = 'sent'`, `consent_accepted = true`, `consent_accepted_at` có giá trị, và `office_name` khớp DB.
   - Hộp thư `officevietnamv@gmail.com` nhận được email đầy đủ thông tin.
3. Đánh dấu lead test thành `status = 'spam'` hoặc xóa sau khi xác minh.

---

## 3. Kế hoạch Rollback (nếu có sự cố sau khi lên Production)
1. **Rollback mã nguồn (tức thì, < 30 giây):** Vào **Vercel Dashboard → Deployments** → chọn deployment ổn định trước đó (`dpl_5bYBvEKhHZ7FxBSuDrWbVhsqnCqy`) → bấm **Promote to Production / Instant Rollback**.
2. **Dữ liệu an toàn:** Các bảng trên `v-office-prod` là migration cộng thêm (không xóa dữ liệu cũ) nên **không cần rollback database**; các lead đã lưu vẫn còn nguyên vẹn trong bảng `leads`.
3. **Nếu chỉ lỗi gửi email (Resend):** Không cần rollback vì API vẫn lưu 100% lead vào DB với `email_status = 'failed'`; chỉ cần sửa `RESEND_API_KEY` / `LEAD_FROM_EMAIL` trong Vercel Env rồi redeploy.
