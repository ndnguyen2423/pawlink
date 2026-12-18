-- Fictional development data only (Vietnamese content). Pet photos are real photographs in public/pets/;
-- pets without a photo of the same breed (and the unpublished ones) have none.
-- Safe to re-run: replaces existing rows.
TRUNCATE pet_availability_events, appointment_events, appointments, intake_events, intake_information_requests,
  intake_requests, notifications, adoption_conclusions,
  adoption_visit_outcomes, adoption_information_requests, adoption_events,
  adoption_applications, shelter_policy_versions, staff_memberships, sessions, users,
  pet_photos, pets, shelters;

INSERT INTO shelters (id, name, policy_url) VALUES
  ('11111111-1111-4111-8111-111111111111', 'Trạm cứu hộ Nắng Mai', 'https://example.org/nang-mai/chinh-sach'),
  ('22222222-2222-4222-8222-222222222222', 'Trạm cứu hộ Hẻm Liễu', 'https://example.org/hem-lieu/chinh-sach');

INSERT INTO shelter_policy_versions (id, shelter_id, version, content) VALUES
  ('31111111-1111-4111-8111-111111111111', '11111111-1111-4111-8111-111111111111', 1,
   'Đội ngũ của trạm xem xét từng hồ sơ. Người nhận nuôi nào cũng phải gặp bé trong một buổi gặp bắt buộc, và việc nhận nuôi chỉ hoàn tất sau khi trạm xác nhận đã bàn giao thực tế.'),
  ('32222222-2222-4222-8222-222222222222', '22222222-2222-4222-8222-222222222222', 1,
   'Người nộp hồ sơ có thể bổ sung thông tin khi trạm yêu cầu, và có thể rút hồ sơ trước khi việc nhận nuôi hoàn tất. Buổi gặp luôn diễn ra trước mọi lần bàn giao.');

-- Fictional public contacts. Staff account details are never used as fallback.
UPDATE shelters SET public_email='nangmai@example.test', address='12 Đường Nắng Mai, TP. Hồ Chí Minh',
  opening_hours='Thứ Ba đến Chủ nhật, 08:00 – 17:00',
  introduction='Nắng Mai chăm sóc các bé chó mèo và kết nối các bé với gia đình mới.'
  WHERE id='11111111-1111-4111-8111-111111111111';
UPDATE shelters SET public_email='hemlieu@example.test', address='8 Đường Hẻm Liễu, TP. Hồ Chí Minh',
  opening_hours='Thứ Hai đến thứ Bảy, 09:00 – 16:00'
  WHERE id='22222222-2222-4222-8222-222222222222';

INSERT INTO pets (id, shelter_id, name, species, breed, sex, age_group, size, description, traits, listing_status, availability, published_at) VALUES
  ('00000000-0000-4000-8000-000000000001', '11111111-1111-4111-8111-111111111111', 'Mango', 'Dog', 'Chó lai, giống Phú Quốc', 'Male', 'Young', 'Medium', 'Mango tinh nghịch và lanh lợi, thích chạy nhảy và học trò chơi mới.', ARRAY['Tinh nghịch','Lanh lợi']::text[], 'Published', 'Available', timestamptz '2026-10-02 09:00:00+07'),
  ('00000000-0000-4000-8000-000000000002', '22222222-2222-4222-8222-222222222222', 'Cinnamon', 'Dog', 'Chó lai, giống Bắc Hà', 'Female', 'Adult', 'Large', 'Cinnamon hiền lành và điềm tĩnh khi ở trong nhà.', ARRAY['Hiền lành','Điềm tĩnh trong nhà']::text[], 'Published', 'Available', timestamptz '2026-10-03 09:00:00+07'),
  ('00000000-0000-4000-8000-000000000003', '11111111-1111-4111-8111-111111111111', 'Teddy', 'Dog', 'Chó lai Golden Retriever', 'Male', 'Young', 'Large', 'Teddy thân thiện và thích những buổi đi dạo chậm.', ARRAY['Thân thiện','Thích đi dạo chậm']::text[], 'Published', 'Available', timestamptz '2026-10-04 09:00:00+07'),
  ('00000000-0000-4000-8000-000000000004', '22222222-2222-4222-8222-222222222222', 'Biscuit', 'Dog', 'Chó lai Terrier', 'Male', 'Baby', 'Small', 'Biscuit còn nhỏ, tò mò và ham học hỏi.', ARRAY['Tò mò','Ham học hỏi']::text[], 'Published', 'Available', timestamptz '2026-10-05 09:00:00+07'),
  ('00000000-0000-4000-8000-000000000005', '11111111-1111-4111-8111-111111111111', 'Patches', 'Cat', 'Mèo ta, tam thể', 'Female', 'Young', 'Small', 'Patches tò mò và rất quấn người.', ARRAY['Tò mò','Quấn người']::text[], 'Published', 'Available', timestamptz '2026-10-06 09:00:00+07'),
  ('00000000-0000-4000-8000-000000000006', '22222222-2222-4222-8222-222222222222', 'Pepper', 'Cat', 'Mèo ta, mướp', 'Male', 'Adult', 'Medium', 'Pepper trầm tính, thích ngồi cạnh cửa sổ.', ARRAY['Trầm tính','Thích ngồi cạnh cửa sổ']::text[], 'Published', 'Available', timestamptz '2026-10-07 09:00:00+07'),
  ('00000000-0000-4000-8000-000000000007', '11111111-1111-4111-8111-111111111111', 'Mochi', 'Cat', 'Mèo lông dài lai', 'Female', 'Adult', 'Medium', 'Mochi thích được ôm và rất điềm tĩnh.', ARRAY['Thích được ôm','Điềm tĩnh']::text[], 'Published', 'Available', timestamptz '2026-10-08 09:00:00+07'),
  ('00000000-0000-4000-8000-000000000008', '22222222-2222-4222-8222-222222222222', 'Maple', 'Cat', 'Mèo ta lông ngắn', 'Female', 'Baby', 'Small', 'Maple tinh nghịch và mê cuộn len.', ARRAY['Tinh nghịch','Mê cuộn len']::text[], 'Published', 'Available', timestamptz '2026-10-09 09:00:00+07'),
  ('00000000-0000-4000-8000-000000000009', '11111111-1111-4111-8111-111111111111', 'Bí Ngô', 'Cat', 'Mèo ta', 'Female', NULL, 'Small', 'Bí Ngô mới đến trạm nên chưa ghi nhận độ tuổi.', ARRAY['Thân thiện']::text[], 'Published', 'Available', timestamptz '2026-10-10 09:00:00+07'),
  ('00000000-0000-4000-8000-000000000010', '22222222-2222-4222-8222-222222222222', 'Bruno', 'Dog', 'Chó lai chăn cừu', 'Male', 'Adult', NULL, 'Bruno trung thành và nhanh nhẹn. Kích cỡ chưa được ghi nhận.', ARRAY['Trung thành','Năng động']::text[], 'Published', 'Available', timestamptz '2026-10-11 09:00:00+07'),
  ('00000000-0000-4000-8000-000000000011', '11111111-1111-4111-8111-111111111111', 'Cà Rốt', 'Other', 'Thỏ tai cụp', 'Female', 'Young', 'Small', 'Cà Rốt hiền và quen được bế.', ARRAY['Hiền lành','Yên tĩnh']::text[], 'Published', 'Available', timestamptz '2026-10-12 09:00:00+07'),
  ('00000000-0000-4000-8000-000000000012', '22222222-2222-4222-8222-222222222222', 'Mít', 'Other', 'Vẹt nhỏ', 'Male', 'Adult', 'Small', 'Mít thích huýt sáo và có bạn bên cạnh.', ARRAY['Hòa đồng','Hay hót']::text[], 'Published', 'Available', timestamptz '2026-10-13 09:00:00+07'),
  ('00000000-0000-4000-8000-000000000013', '11111111-1111-4111-8111-111111111111', 'Mướp', 'Cat', 'Mèo ta', 'Female', 'Senior', 'Medium', 'Mướp lớn tuổi, dịu dàng và có giọng kêu nhỏ nhẹ.', ARRAY['Dịu dàng','Điềm tĩnh']::text[], 'Published', 'Available', timestamptz '2026-10-14 09:00:00+07'),
  ('00000000-0000-4000-8000-000000000014', '22222222-2222-4222-8222-222222222222', 'Pixel', 'Dog', 'Chó lai Corgi', 'Male', 'Adult', 'Medium', 'Pixel thông minh và thích các trò huấn luyện.', ARRAY['Thông minh','Tinh nghịch']::text[], 'Published', 'Available', timestamptz '2026-10-15 09:00:00+07'),
  ('00000000-0000-4000-8000-000000000015', '11111111-1111-4111-8111-111111111111', 'Hazel', 'Dog', 'Chó lai Spaniel', 'Female', 'Adult', 'Medium', 'Hazel đang được giữ cho một hồ sơ nhận nuôi.', ARRAY['Thân thiện']::text[], 'Published', 'On Hold', timestamptz '2026-10-16 09:00:00+07'),
  ('00000000-0000-4000-8000-000000000016', '22222222-2222-4222-8222-222222222222', 'Oscar', 'Cat', 'Mèo mướp', 'Male', 'Adult', 'Medium', 'Oscar đang được giữ cho một hồ sơ nhận nuôi.', ARRAY['Điềm tĩnh']::text[], 'Published', 'On Hold', timestamptz '2026-10-17 09:00:00+07'),
  ('00000000-0000-4000-8000-000000000017', '11111111-1111-4111-8111-111111111111', 'Poppy', 'Dog', 'Chó lai Terrier', 'Female', 'Young', 'Small', 'Poppy đang được giữ cho một hồ sơ nhận nuôi.', ARRAY['Hoạt bát']::text[], 'Published', 'On Hold', timestamptz '2026-10-18 09:00:00+07'),
  ('00000000-0000-4000-8000-000000000018', '22222222-2222-4222-8222-222222222222', 'Ginger', 'Cat', 'Mèo vàng', 'Female', 'Young', 'Small', 'Ginger đang kiểm tra sức khỏe nên chưa sẵn sàng.', ARRAY['Ngọt ngào']::text[], 'Published', 'Not Ready', timestamptz '2026-10-19 09:00:00+07'),
  ('00000000-0000-4000-8000-000000000019', '11111111-1111-4111-8111-111111111111', 'Tank', 'Dog', 'Chó lai Mastiff', 'Male', 'Adult', 'Large', 'Tank đang được đánh giá hành vi nên chưa sẵn sàng.', ARRAY['Khỏe mạnh']::text[], 'Published', 'Not Ready', timestamptz '2026-10-20 09:00:00+07'),
  ('00000000-0000-4000-8000-000000000020', '22222222-2222-4222-8222-222222222222', 'Bean', 'Dog', 'Chó Pug', 'Male', 'Senior', 'Small', 'Bean đã được nhận nuôi.', ARRAY['Hay ngủ']::text[], 'Published', 'Adopted', timestamptz '2026-10-21 09:00:00+07'),
  ('00000000-0000-4000-8000-000000000021', '11111111-1111-4111-8111-111111111111', 'Misty', 'Cat', 'Mèo lai Nga', 'Female', 'Adult', 'Small', 'Misty đã được nhận nuôi.', ARRAY['Yên tĩnh']::text[], 'Published', 'Adopted', timestamptz '2026-10-22 09:00:00+07'),
  ('00000000-0000-4000-8000-000000000022', '22222222-2222-4222-8222-222222222222', 'Bản nháp Chó', 'Dog', 'Chó lai', 'Male', 'Young', 'Medium', 'Hồ sơ nháp, chưa đăng.', ARRAY['Nháp']::text[], 'Draft', 'Available', NULL),
  ('00000000-0000-4000-8000-000000000023', '11111111-1111-4111-8111-111111111111', 'Bản nháp Mèo', 'Cat', 'Mèo lai', 'Female', 'Young', 'Small', 'Hồ sơ nháp, chưa đăng.', ARRAY['Nháp']::text[], 'Draft', 'Not Ready', NULL),
  ('00000000-0000-4000-8000-000000000024', '22222222-2222-4222-8222-222222222222', 'Shadow', 'Cat', 'Mèo đen lông ngắn', 'Male', 'Adult', 'Medium', 'Hồ sơ đã bị trạm ẩn.', ARRAY['Điềm tĩnh']::text[], 'Hidden', 'Available', timestamptz '2026-10-25 09:00:00+07');

INSERT INTO pet_photos (id, pet_id, url, alt_text, position) VALUES
  ('10000000-0000-4000-8000-000001000001', '00000000-0000-4000-8000-000000000001', '/pet-images/cho-phu-quoc.webp', 'Ảnh thật của Mango, chú chó lai giống Phú Quốc lông đen, tai dựng, đuôi cong', 0),
  ('10000000-0000-4000-8000-000002000001', '00000000-0000-4000-8000-000000000002', '/pet-images/cho-bac-ha.webp', 'Ảnh thật của Cinnamon, chú chó lai giống Bắc Hà lông trắng xù', 0),
  ('10000000-0000-4000-8000-000003000001', '00000000-0000-4000-8000-000000000003', '/pet-images/golden-retriever.webp', 'Ảnh thật của Teddy, chú chó lai Golden Retriever lông vàng đồng đứng trên bãi cỏ', 0),
  ('10000000-0000-4000-8000-000004000001', '00000000-0000-4000-8000-000000000004', '/pet-images/cho-terrier.webp', 'Ảnh thật của Biscuit, chú chó con lai Terrier lông trắng', 0),
  ('10000000-0000-4000-8000-000005000001', '00000000-0000-4000-8000-000000000005', '/pet-images/meo-tam-the.webp', 'Ảnh thật của Patches, chú mèo ta tam thể ngồi ngoài vườn', 0),
  ('10000000-0000-4000-8000-000006000001', '00000000-0000-4000-8000-000000000006', '/pet-images/meo-muop.webp', 'Ảnh thật của Pepper, chú mèo ta mướp vàng nằm nghỉ trên sàn gỗ', 0),
  ('10000000-0000-4000-8000-000007000001', '00000000-0000-4000-8000-000000000007', '/pet-images/meo-long-dai-lai.webp', 'Ảnh thật của Mochi, chú mèo lông dài lai màu kem', 0),
  ('10000000-0000-4000-8000-000008000001', '00000000-0000-4000-8000-000000000008', '/pet-images/meo-ta-long-ngan.webp', 'Ảnh thật của Maple, chú mèo ta lông ngắn trắng đốm vàng', 0),
  ('10000000-0000-4000-8000-000009000001', '00000000-0000-4000-8000-000000000009', '/pet-images/meo-ta-long-ngan.webp', 'Ảnh thật của Bí Ngô, chú mèo ta lông ngắn trắng đốm vàng', 0),
  ('10000000-0000-4000-8000-000010000001', '00000000-0000-4000-8000-000000000010', '/pet-images/cho-lai-chan-cuu.webp', 'Ảnh thật của Bruno, chú chó lai chăn cừu lông nâu trắng', 0),
  ('10000000-0000-4000-8000-000011000001', '00000000-0000-4000-8000-000000000011', '/pet-images/tho-tai-cup.webp', 'Ảnh thật của Cà Rốt, chú thỏ tai cụp lông nâu', 0),
  ('10000000-0000-4000-8000-000012000001', '00000000-0000-4000-8000-000000000012', '/pet-images/vet-nho.webp', 'Ảnh thật của Mít, chú vẹt nhỏ lông xanh nhạt đậu trên cành', 0),
  ('10000000-0000-4000-8000-000013000001', '00000000-0000-4000-8000-000000000013', '/pet-images/meo-muop.webp', 'Ảnh thật của Mướp, chú mèo ta mướp vàng', 0),
  ('10000000-0000-4000-8000-000014000001', '00000000-0000-4000-8000-000000000014', '/pet-images/cho-lai-corgi.webp', 'Ảnh thật của Pixel, chú chó lai Corgi lông vàng trắng', 0),
  ('10000000-0000-4000-8000-000016000001', '00000000-0000-4000-8000-000000000016', '/pet-images/meo-muop.webp', 'Ảnh thật của Oscar, chú mèo mướp vàng', 0),
  ('10000000-0000-4000-8000-000017000001', '00000000-0000-4000-8000-000000000017', '/pet-images/cho-terrier.webp', 'Ảnh thật của Poppy, chú chó lai Terrier lông trắng', 0);
