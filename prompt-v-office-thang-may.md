# NHIỆM VỤ: Thêm hiệu ứng "đi thang máy theo cuộn chuột" vào web cho thuê văn phòng V-Office

Web hiện tại: https://v-office-eight.vercel.app/ (làm trên mã nguồn đang có của dự án).

File đính kèm "Alpine Tower Ride" (PHỤ LỤC) là bản đặc tả của một trang mẫu (tòa nhà nghỉ dưỡng "Halden Peaks"). Chỉ lấy HIỆU ỨNG, BỐ CỤC và KỸ THUẬT từ đó. Nếu chưa nhận được file này thì dừng lại và yêu cầu gửi. Khi phụ lục mâu thuẫn với các quy tắc dưới đây, làm theo quy tắc dưới đây.

## A. Giữ nguyên nội dung (quan trọng nhất)
1. Trước khi code, đọc toàn bộ mã nguồn và nguồn dữ liệu, rồi lập bảng kiểm kê: tên thương hiệu, logo, menu, tiêu đề, đoạn văn, danh sách văn phòng, giá, diện tích, địa chỉ, hình ảnh, nút, form, thông tin liên hệ, footer, meta SEO.
2. Giữ nguyên từng chữ và từng con số. Không viết lại, không dịch, không thêm số liệu hay dịch vụ mới.
3. KHÔNG dùng bất kỳ chữ, số, ảnh, video hay link nào của Halden Peaks.
4. Chỗ nào hiệu ứng cần nội dung mà web không có (ví dụ số tầng, diện tích, mốc giờ): ẩn thành phần đó và ghi vào danh sách hỏi lại chủ web.
5. Giữ nguyên đường dẫn, chức năng, form, API và phần quản trị. Nội dung đang sửa được từ dữ liệu thì không viết cứng vào code.

## B. Cách ghép
1. Không làm lại thành một file index.html riêng. Viết thành component theo đúng framework của dự án, thay cho phần hero ở trang chủ.
2. Cuộn hết đoạn hiệu ứng thì các phần còn lại của trang hiện ra như cũ. Tiến độ t tính theo vị trí cuộn bên trong khối hiệu ứng (khối cao 1040vh, sân khấu dùng position: sticky), không tính theo cả trang.
3. Chữ phải là HTML thật trong DOM để SEO và trình đọc màn hình đọc được.

## C. Đổi chủ đề sang văn phòng
| Cảnh | Trang mẫu | Đổi thành |
|---|---|---|
| 0 | Tháp lúc hoàng hôn | Toàn cảnh tòa văn phòng |
| 1 | Mái hiên lối vào | Lối vào tòa nhà |
| 2 | Sảnh | Sảnh lễ tân |
| 3 | Căn hộ tầng 32 | Không gian làm việc chung |
| 4 | Penthouse tầng 48 | Phòng làm việc riêng |
| 5 | Hồ bơi mái | Phòng họp hoặc khu tiện ích |
| 6 | Tháp về đêm + lời kết | Tòa nhà về đêm + lời kêu gọi liên hệ lấy từ web |

- Nhãn, chú thích, bộ đếm tầng, thanh bên, dòng thời gian: chỉ dùng thông tin có thật trong web. Không có thì bỏ.
- Ảnh: ưu tiên ảnh thật của web. Thiếu cảnh nào thì báo lại, không lấy ảnh tòa nhà khác làm ảnh của V-Office. Ảnh tạo bằng AI chỉ dùng khi chủ web đồng ý.
- Tọa độ u/v của nhãn và vệt sáng phải đo lại theo ảnh mới.
- Chưa có video chuyển cảnh: dùng ảnh tĩnh phóng/trượt/mờ chồng theo bảng keyframe. Chỉ bật phần giải mã video khi đã có clip.
- Màu sắc, logo: theo nhận diện hiện tại của V-Office.

## D. Tiếng Việt
- Font phải nạp cả subset "vietnamese" (phụ lục chỉ nạp latin).
- Tiêu đề lớn dùng line-height khoảng 1.15 và được xuống dòng, không để nowrap, để không mất dấu hoặc tràn màn hình.
- Giữ lang="vi".

## E. Cách làm và nghiệm thu
1. Gửi bảng kiểm kê nội dung + kế hoạch ghép + danh sách ảnh còn thiếu, CHỜ DUYỆT rồi mới code.
2. Làm trên nhánh riêng, không đẩy thẳng lên bản đang chạy.
3. Đạt khi: nội dung trước và sau khớp 100%; cuộn xuôi ngược mượt trên máy tính và điện thoại; không lộ mép ảnh; form và nút hoạt động; không lỗi console; có hỗ trợ prefers-reduced-motion.

