-- V-Office Phase 1: Idempotent Seed of Existing Public Website Data

insert into public.offices (
  id, name, building, district, address, type, grade,
  price_per_sqm_usd, service_fee_per_sqm_usd, min_area_sqm, max_area_sqm,
  available_units, image_url, highlights, amenities, description, featured, is_visible, sort_order
) values
(
  'voffice-viet-a-duy-tan', 'V-Office Việt Á — Tầng 6', 'Tòa nhà Việt Á', 'Cầu Giấy',
  'Tầng 6, Tòa nhà Việt Á, Số 9 Phố Duy Tân, Phường Cầu Giấy, TP. Hà Nội',
  'Văn phòng trọn gói', 'B', 20, 4, 15, 250, 6,
  'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1400&q=85',
  '["Trụ sở chính trục Duy Tân","Bàn giao full nội thất","Miễn phí phòng họp hàng tháng"]'::jsonb,
  '["Lễ tân song ngữ & nhận bưu phẩm","Phòng họp tiêu chuẩn tiếp đối tác","Trà, café & pantry miễn phí","Internet cáp quang tốc độ cao","An ninh 24/7 & kiểm soát thẻ từ","Hỗ trợ đăng ký kinh doanh"]'::jsonb,
  'Cơ sở trọng điểm ngay phố công nghệ Duy Tân, Cầu Giấy. Không gian văn phòng trọn gói hiện đại, phù hợp đội ngũ 5–50 nhân sự muốn vào làm việc ngay trong 24 giờ.',
  true, true, 1
),
(
  'voffice-icon4-de-la-thanh', 'V-Office ICON4 — Tầng 6', 'Tòa nhà ICON4', 'Đống Đa',
  'Tầng 06, Tòa nhà Icon4, Số 243A Đê La Thành, Phường Láng, TP. Hà Nội',
  'Văn phòng trọn gói', 'A', 26, 5, 20, 320, 4,
  'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1400&q=85',
  '["Tòa tháp Hạng A nút giao Cầu Giấy – Đống Đa","View công viên Thủ Lệ","Đầy đủ phòng họp lớn"]'::jsonb,
  '["Hệ thống thang máy tốc độ cao","3 tầng hầm đỗ xe rộng rãi","Điều hòa trung tâm Chiller","Lễ tân & khu tiếp khách sang trọng","Hỗ trợ in ấn & thiết bị trình chiếu"]'::jsonb,
  'Vị trí cửa ngõ kết nối Đống Đa – Ba Đình – Cầu Giấy tại tòa tháp ICON4 hiện đại, mang lại hình ảnh chuyên nghiệp và giao thông cực kỳ thuận tiện.',
  true, true, 2
),
(
  'voffice-ho-guom-plaza-hadong', 'V-Office Hồ Gươm Plaza — Tầng 9', 'Tòa nhà Hồ Gươm Plaza', 'Hà Đông',
  'Tầng 9, Tòa nhà Hồ Gươm Plaza, Số 102 Phố Trần Phú, Phường Hà Đông, TP. Hà Nội',
  'Văn phòng trọn gói', 'B', 16, 3.5, 18, 220, 5,
  'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=1400&q=85',
  '["Ngay trục Trần Phú & tuyến Cát Linh – Hà Đông","Tích hợp TTTM tiện lợi","Chi phí tối ưu"]'::jsonb,
  '["Trung tâm thương mại & ẩm thực ngay tầng đế","Bãi đỗ xe ô tô/xe máy lớn","Phòng họp đầy đủ màn hình & bảng kính","Lễ tân trực giờ hành chính","Điều hòa & điện nước trọn gói"]'::jsonb,
  'Không gian văn phòng năng động tại tổ hợp Hồ Gươm Plaza trung tâm Hà Đông, tối ưu chi phí vận hành mà vẫn đầy đủ tiện ích thương mại và giao thông công cộng.',
  true, true, 3
),
(
  'voffice-3d-center-duy-tan', 'V-Office 3D Center — Tầng 9', 'Tòa nhà 3D Center', 'Cầu Giấy',
  'Tầng 9, Tòa nhà 3D Center, Số 3 Phố Duy Tân, Phường Cầu Giấy, TP. Hà Nội',
  'Coworking', 'B', 17, 3, 10, 180, 9,
  'https://images.unsplash.com/photo-1527192491265-7e15c55b1ed2?auto=format&fit=crop&w=1400&q=85',
  '["Mặt phố số 3 Duy Tân","Chỗ ngồi linh hoạt & phòng riêng","Cộng đồng IT sôi động"]'::jsonb,
  '["Chỗ ngồi làm việc linh hoạt & cố định","Phòng họp đặt theo giờ","Wifi tốc độ cao dự phòng kép","Khu pantry & café thư giãn"]'::jsonb,
  'Không gian Coworking & văn phòng chia sẻ hiện đại tại 3D Center Duy Tân, lý tưởng cho startup công nghệ, nhóm dự án và doanh nghiệp đang mở rộng quy mô.',
  true, true, 4
),
(
  'voffice-kim-anh-duy-tan', 'V-Office Kim Ánh — Tầng 1-2', 'Tòa nhà Kim Ánh', 'Cầu Giấy',
  'Tầng 1-2, Tòa nhà Kim Ánh, Số 1 Ngõ 78 Phố Duy Tân, Phường Cầu Giấy, TP. Hà Nội',
  'Văn phòng ảo', 'C', 9, 1.5, 10, 100, 12,
  'https://images.unsplash.com/photo-1556761175-4b46a572b786?auto=format&fit=crop&w=1400&q=85',
  '["Địa chỉ ĐKKD quận Cầu Giấy","Sảnh tầng 1-2 cực kỳ thuận tiện tiếp khách","Gói văn phòng ảo tiết kiệm"]'::jsonb,
  '["Đặt biển tên công ty tại tòa nhà","Lễ tân tiếp nhận thư từ, công văn","Sử dụng phòng họp & khu tiếp khách","Hỗ trợ thủ tục thành lập doanh nghiệp"]'::jsonb,
  'Giải pháp địa chỉ giao dịch & văn phòng ảo chuyên nghiệp tại khu vực Duy Tân với vị trí tầng 1-2 dễ tìm kiếm, tiết kiệm tối đa chi phí cố định.',
  false, true, 5
),
(
  'voffice-ladeco-doi-can', 'V-Office Ladeco — Tầng 10', 'Tòa nhà Ladeco', 'Ba Đình',
  'Tầng 10, Tòa nhà Ladeco, Số 266 Phố Đội Cấn, Phường Ngọc Hà, TP. Hà Nội',
  'Văn phòng truyền thống', 'B', 21, 4.5, 35, 350, 4,
  'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1400&q=85',
  '["Trung tâm hành chính quận Ba Đình","Tầm nhìn thoáng tầng 10","Gần tuyến Liễu Giai – Văn Cao"]'::jsonb,
  '["Tòa nhà mặt phố lớn Đội Cấn","Hệ thống điện dự phòng 100%","Hầm đỗ xe & bảo vệ trực 24/24","Phòng họp chuẩn doanh nghiệp"]'::jsonb,
  'Mặt bằng văn phòng chuyên nghiệp tại trung tâm quận Ba Đình, thuận tiện giao dịch với các cơ quan hành chính, đại sứ quán và đối tác khu vực nội đô.',
  true, true, 6
),
(
  'voffice-md-complex-my-dinh', 'V-Office MD Complex — Tầng 6', 'Tòa nhà MD Complex', 'Nam Từ Liêm',
  'Tầng 6, Tòa nhà MD Complex, Số 68 Nguyễn Cơ Thạch, Phường Từ Liêm, TP. Hà Nội',
  'Văn phòng truyền thống', 'B', 16, 3.5, 40, 400, 5,
  'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1400&q=85',
  '["Ngã tư Nguyễn Cơ Thạch – Hàm Nghi","Bãi đỗ xe rộng rãi khu Mỹ Đình","Không gian nhiều ánh sáng"]'::jsonb,
  '["3 tầng hầm gửi xe thông thoáng","Thang máy tốc độ cao tách biệt khối văn phòng","Điều hòa trung tâm & PCCC đạt chuẩn","Nhiều ngân hàng & quán café xung quanh"]'::jsonb,
  'Tòa nhà văn phòng hiện đại ngay trung tâm Mỹ Đình – Nam Từ Liêm, sở hữu mặt sàn vuông vắn, giao thông thông thoáng và mức giá thuê cạnh tranh.',
  false, true, 7
),
(
  'voffice-licogi13-t12-thanhxuan', 'V-Office Licogi 13 — Tầng 12', 'Tòa nhà Licogi 13', 'Thanh Xuân',
  'Tầng 12, Tòa nhà Licogi 13, Số 164 Khuất Duy Tiến, Phường Thanh Xuân, TP. Hà Nội',
  'Văn phòng trọn gói', 'B', 18, 4, 20, 260, 6,
  'https://images.unsplash.com/photo-1568992687947-868a62a9f521?auto=format&fit=crop&w=1400&q=85',
  '["Mặt đường Vành Đai 3 – Khuất Duy Tiến","Tầng 12 view thoáng đẹp","Full bàn ghế & phòng họp"]'::jsonb,
  '["Lễ tân hỗ trợ tiếp khách & bưu phẩm","Phòng họp hiện đại sẵn sàng sử dụng","Internet cáp quang & điện nước trọn gói","Gần nút giao Lê Văn Lương – Nguyễn Trãi"]'::jsonb,
  'Cơ sở tầng 12 tại tòa tháp Licogi 13 Tower ngay trục Khuất Duy Tiến, kết nối nhanh toàn bộ phía Tây Nam Hà Nội với dịch vụ trọn gói chuẩn mực.',
  true, true, 8
),
(
  'voffice-licogi13-t8-thanhxuan', 'V-Office Licogi 13 — Tầng 8', 'Tòa nhà Licogi 13', 'Thanh Xuân',
  'Tầng 8, Tòa nhà Licogi 13, Số 164 Khuất Duy Tiến, Phường Thanh Xuân, TP. Hà Nội',
  'Coworking', 'B', 15, 2.5, 12, 150, 10,
  'https://images.unsplash.com/photo-1517502884422-41eaead166d4?auto=format&fit=crop&w=1400&q=85',
  '["Không gian mở Coworking tầng 8","Chi phí linh hoạt cho nhóm nhỏ","Phòng họp & pantry chung"]'::jsonb,
  '["Chỗ ngồi cố định & phòng làm việc nhóm","Máy in, máy scan & wifi tốc độ cao","Khu vực tiếp khách chuyên nghiệp","Hỗ trợ đăng ký địa chỉ kinh doanh"]'::jsonb,
  'Không gian làm việc chung & văn phòng chia sẻ tầng 8 tại Licogi 13, phù hợp doanh nghiệp trẻ, freelancer và văn phòng đại diện tại Thanh Xuân.',
  false, true, 9
),
(
  'voffice-minori-truong-dinh', 'V-Office Minori — Tầng 9', 'Tòa nhà Minori', 'Hoàng Mai',
  'Tầng 9, Tòa nhà Minori, Số 67A Trương Định, Phường Tương Mai, TP. Hà Nội',
  'Văn phòng trọn gói', 'B', 14, 3, 15, 200, 7,
  'https://images.unsplash.com/photo-1497215842964-222b430dc094?auto=format&fit=crop&w=1400&q=85',
  '["Cửa ngõ phía Nam Hà Nội","Thiết kế hiện đại phong cách Nhật","Mức giá tốt nhất hệ thống"]'::jsonb,
  '["Khuôn viên thoáng mát, đỗ xe thuận tiện","Phòng làm việc riêng tư tràn ngập ánh sáng","Lễ tân, trà nước & vệ sinh hàng ngày","Hợp đồng linh hoạt từ 6 tháng"]'::jsonb,
  'Tọa lạc tại tòa nhà Minori 67A Trương Định, mang đến không gian làm việc yên tĩnh, chỉn chu với mức chi phí tối ưu cho doanh nghiệp khu vực Hoàng Mai – Hai Bà Trưng.',
  false, true, 10
)
on conflict (id) do nothing;

-- Seed 7 district_contents
insert into public.district_contents (slug, district, seo_title, seo_description, intro_copy, sort_order) values
('cau-giay', 'Cầu Giấy', 'Cho Thuê Văn Phòng Quận Cầu Giấy, Hà Nội — Từ $9/m² | V-Office', 'Danh sách 3 tòa nhà văn phòng trọn gói, coworking & văn phòng ảo tại Quận Cầu Giấy (Việt Á, 3D Center, Kim Ánh).', 'Khu vực trung tâm công nghệ phố Duy Tân với 3 cơ sở linh hoạt từ văn phòng ảo đến trọn gói.', 1),
('thanh-xuan', 'Thanh Xuân', 'Cho Thuê Văn Phòng Quận Thanh Xuân, Hà Nội — Từ $15/m² | V-Office', 'Văn phòng trọn gói & coworking tại Licogi 13 Khuất Duy Tiến, Quận Thanh Xuân.', 'Trục kết nối Vành Đai 3 – Lê Văn Lương thuận tiện cho doanh nghiệp phía Tây Nam.', 2),
('ba-dinh', 'Ba Đình', 'Cho Thuê Văn Phòng Quận Ba Đình, Hà Nội — Từ $21/m² | V-Office', 'Mặt bằng văn phòng chuyên nghiệp tại Tòa nhà Ladeco 266 Đội Cấn, Quận Ba Đình.', 'Trung tâm hành chính nội đô thuận tiện giao dịch đối tác và cơ quan nhà nước.', 3),
('dong-da', 'Đống Đa', 'Cho Thuê Văn Phòng Quận Đống Đa, Hà Nội — Từ $26/m² | V-Office', 'Văn phòng trọn gói Hạng A tại Tòa nhà ICON4 243A Đê La Thành, Quận Đống Đa.', 'Tọa độ cửa ngõ kết nối Đống Đa – Ba Đình – Cầu Giấy, tầm nhìn công viên Thủ Lệ.', 4),
('nam-tu-liem', 'Nam Từ Liêm', 'Cho Thuê Văn Phòng Quận Nam Từ Liêm, Hà Nội — Từ $16/m² | V-Office', 'Văn phòng truyền thống tại Tòa nhà MD Complex 68 Nguyễn Cơ Thạch, Mỹ Đình.', 'Không gian hiện đại, bãi đỗ xe rộng rãi ngay trung tâm khu đô thị Mỹ Đình.', 5),
('ha-dong', 'Hà Đông', 'Cho Thuê Văn Phòng Quận Hà Đông, Hà Nội — Từ $16/m² | V-Office', 'Văn phòng trọn gói tại Hồ Gươm Plaza 102 Trần Phú, Quận Hà Đông.', 'Tích hợp trung tâm thương mại và kết nối trực tiếp tuyến đường sắt Cát Linh – Hà Đông.', 6),
('hoang-mai', 'Hoàng Mai', 'Cho Thuê Văn Phòng Quận Hoàng Mai, Hà Nội — Từ $14/m² | V-Office', 'Văn phòng trọn gói phong cách Nhật tại Tòa nhà Minori 67A Trương Định, Hoàng Mai.', 'Chi phí tối ưu, không gian yên tĩnh và chỉn chu tại cửa ngõ phía Nam Hà Nội.', 7)
on conflict (slug) do nothing;

-- Seed 3 SEO articles
insert into public.articles (slug, title, description, category, published_at, read_minutes, image_url, sections, is_visible) values
(
  'bang-gia-thue-van-phong-ha-noi-2026',
  'Bảng giá thuê văn phòng tại 7 quận Hà Nội mới nhất 2026',
  'Cập nhật chi tiết mức giá thuê văn phòng trọn gói, truyền thống và coworking tại Cầu Giấy, Đống Đa, Ba Đình, Thanh Xuân, Nam Từ Liêm, Hà Đông và Hoàng Mai.',
  'Thị trường Hà Nội', '2026-12-20', 5,
  'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1400&q=85',
  '[{"heading":"Tổng quan mặt bằng giá thuê văn phòng Hà Nội 2026","paragraphs":["Thị trường văn phòng cho thuê tại Hà Nội ghi nhận nguồn cung linh hoạt tập trung mạnh ở khu vực Cầu Giấy (trục Duy Tân), Đống Đa (ICON4), Ba Đình (Đội Cấn) và Thanh Xuân (Khuất Duy Tiến).","Tùy hạng tòa nhà và mô hình thuê (trọn gói hay truyền thống), mức giá dao động từ $9/m² đối với gói văn phòng ảo đến $26/m² tại các tòa tháp hạng A khu vực trung tâm."]}]'::jsonb,
  true
),
(
  'so-sanh-van-phong-tron-goi-va-truyen-thong',
  'So sánh văn phòng trọn gói và văn phòng truyền thống cho doanh nghiệp',
  'Phân tích chi tiết chi phí đầu tư ban đầu, thời gian bàn giao và tính linh hoạt giữa văn phòng trọn gói và văn phòng truyền thống tại Hà Nội.',
  'Kinh nghiệm thuê', '2026-12-18', 4,
  'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=1400&q=85',
  '[{"heading":"Khi nào nên chọn văn phòng trọn gói?","paragraphs":["Văn phòng trọn gói đã trang bị sẵn bàn ghế, internet cáp quang, lễ tân, phòng họp và khu pantry, giúp doanh nghiệp vào làm việc ngay trong 24 giờ."]}]'::jsonb,
  true
),
(
  'kinh-nghiem-thue-van-phong-pho-duy-tan-cau-giay',
  'Kinh nghiệm thuê văn phòng phố Duy Tân, Cầu Giấy cho công ty công nghệ',
  'Review 3 cơ sở nổi bật ngay phố Duy Tân (Việt Á, 3D Center, Kim Ánh) cùng lưu ý về bãi đỗ xe, thang máy giờ cao điểm và hợp đồng thuê.',
  'Review khu vực', '2026-12-15', 4,
  'https://images.unsplash.com/photo-1527192491265-7e15c55b1ed2?auto=format&fit=crop&w=1400&q=85',
  '[{"heading":"Vì sao phố Duy Tân là thủ phủ văn phòng công nghệ?","paragraphs":["Tuyến phố Duy Tân quy tụ hàng trăm doanh nghiệp phần mềm, ngân hàng và dịch vụ ăn uống, kết nối nhanh ra Vành Đai 3 và tuyến Metro số 3."]}]'::jsonb,
  true
)
on conflict (slug) do nothing;

-- Seed 6 FAQs (idempotent via count check)
do $$
begin
  if not exists (select 1 from public.faqs) then
    insert into public.faqs (question, answer, sort_order) values
    ('Thuê văn phòng qua V-Office tại Hà Nội có mất phí môi giới không?', 'Hoàn toàn không. V-Office miễn phí 100% chi phí tư vấn, gửi báo giá gốc từ tòa nhà và dẫn khách đi khảo sát thực tế tại tất cả 10 cơ sở ở Hà Nội.', 1),
    ('V-Office hiện có văn phòng ở những quận nào tại Hà Nội?', 'Hệ thống V-Office hiện phủ sóng 7 quận trọng điểm gồm: Cầu Giấy, Thanh Xuân, Đống Đa, Ba Đình, Nam Từ Liêm, Hà Đông và Hoàng Mai.', 2),
    ('Thuê văn phòng trọn gói bao gồm những tiện ích gì?', 'Văn phòng trọn gói đã bao gồm bàn ghế làm việc, điều hòa, điện nước, internet cáp quang, lễ tân tiếp khách & nhận bưu phẩm, pantry trà/café và phòng họp.', 3),
    ('Doanh nghiệp mới thành lập có thể đăng ký kinh doanh bằng văn phòng ảo không?', 'Có. Các cơ sở của V-Office đều có đầy đủ pháp lý cho thuê hợp lệ, hỗ trợ xuất hóa đơn VAT và đặt biển tên công ty.', 4),
    ('Thời gian thuê tối thiểu và thủ tục bàn giao mất bao lâu?', 'Hợp đồng linh hoạt từ 6–12 tháng đối với văn phòng trọn gói/coworking và 1–3 năm với mặt sàn truyền thống. Phòng trọn gói bàn giao trong 24 giờ.', 5),
    ('Làm sao để tính trước chi phí thuê văn phòng hàng tháng?', 'Bấm Chi tiết & Tính phí trên bất kỳ tòa nhà nào, nhập diện tích dự kiến (m²), hệ thống tự động tính tiền thuê, phí dịch vụ và quy đổi sang VND.', 6);
  end if;
end $$;

-- Seed testimonials (idempotent)
do $$
begin
  if not exists (select 1 from public.testimonials) then
    insert into public.testimonials (quote, author, role, sort_order) values
    ('Đội ngũ V-Office giúp chúng tôi chuyển sang văn phòng trọn gói tại Việt Á Duy Tân chỉ trong 48 giờ với mức chi phí và dịch vụ lễ tân vượt kỳ vọng.', 'Lê Hoàng Nam', 'Giám đốc Vận hành, FinTech Việt', 1),
    ('Mọi báo giá đều rõ ràng ngay từ đầu, không phát sinh chi phí ẩn. Rất ấn tượng với cách lọc đúng nhu cầu thay vì gửi hàng chục tòa nhà không liên quan.', 'Phạm Thu Hà', 'Head of People, Nexa Studio Hà Nội', 2);
  end if;
end $$;

-- Seed site_settings singleton
insert into public.site_settings (
  id, hero_eyebrow, hero_title, hero_subtitle, hero_scenes, bento_items, process_steps,
  hotline, email, headquarters_address, seo_title, seo_description, seo_og_image
) values (
  'default',
  'Khám phá không gian Hà Nội',
  'Trải Nghiệm Văn Phòng 3D',
  'Hệ thống 10 cơ sở văn phòng trọn gói, văn phòng ảo, coworking và phòng họp tại 7 quận trọng điểm Hà Nội — minh bạch giá thuê, 0đ phí môi giới.',
  '[{"officeId":"voffice-viet-a-duy-tan","label":"Cầu Giấy","specBadge":"Số 9 Duy Tân • Tầng 6"},{"officeId":"voffice-icon4-de-la-thanh","label":"Đống Đa","specBadge":"243A Đê La Thành • Hạng A"},{"officeId":"voffice-ho-guom-plaza-hadong","label":"Hà Đông","specBadge":"102 Trần Phú • Tầng 9"}]'::jsonb,
  '[{"metric":"10+","title":"Cơ sở văn phòng trực tiếp tại Hà Nội"},{"metric":"0đ","title":"Phí tư vấn & dẫn xem"},{"metric":"24h","title":"Sẵn sàng vào làm việc"}]'::jsonb,
  '[{"step":"01","title":"Chọn lọc trong 30 phút"},{"step":"02","title":"Khảo sát thực tế miễn phí"},{"step":"03","title":"Đàm phán & bàn giao nhanh"}]'::jsonb,
  '0896928111',
  'officevietnamv@gmail.com',
  'Tầng 6, Tòa nhà Việt Á, Số 9 Phố Duy Tân, Cầu Giấy, Hà Nội',
  'V-Office — Cho Thuê Văn Phòng Trọn Gói, Truyền Thống & Ảo Tại Hà Nội',
  'Hệ thống 10 cơ sở văn phòng cho thuê tại 7 quận Hà Nội (Cầu Giấy, Đống Đa, Ba Đình, Thanh Xuân, Nam Từ Liêm, Hà Đông, Hoàng Mai). Báo giá gốc, 0đ phí môi giới.',
  'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=85'
)
on conflict (id) do nothing;
