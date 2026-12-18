-- Run once on an existing database: gives the seeded pets their real photographs (no other data is touched).
BEGIN;
DELETE FROM pet_photos WHERE pet_id::text LIKE '00000000-0000-4000-8000-0000000000%' AND image_webp IS NULL;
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
UPDATE pets SET description = replace(description, ' Bé chưa có ảnh.', '') WHERE id IN ('00000000-0000-4000-8000-000000000011','00000000-0000-4000-8000-000000000012');
COMMIT;
