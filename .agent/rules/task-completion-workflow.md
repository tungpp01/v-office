# Quy tắc hoàn thành Task (V-Office)

Sau mỗi lần hoàn thành một task lập trình / thiết kế trong dự án này, Agent BẮT BUỘC thực hiện đủ 3 bước sau trước khi kết thúc:

1. **Viết file báo cáo kết quả dễ đọc (tiếng Việt):**
   - Lưu tại `docs/reports/YYYY-MM-DD-<ten-task>.md`.
   - Nội dung báo cáo gồm: Mục tiêu đã làm, danh sách file tạo mới/chỉnh sửa, kết quả chạy test (`npm test`) & build (`npm run build`), đường dẫn GitHub commit + link Vercel, và các lưu ý/bước tiếp theo.
2. **Commit & Push lên GitHub:**
   - Kiểm tra `git status`, chạy test & build xanh, sau đó commit kèm file báo cáo và push lên nhánh hiện tại.
   - Không commit khóa bí mật hoặc file `.env*`.
3. **Deploy lên Vercel:**
   - Deploy bản mới nhất lên Vercel (deploy **Preview** nếu đang ở nhánh feature / giai đoạn chờ PM duyệt; deploy **Production** khi ở nhánh `main` hoặc người dùng yêu cầu trực tiếp).
   - Xác nhận trạng thái deployment đạt `READY` trước khi báo hoàn thành.
