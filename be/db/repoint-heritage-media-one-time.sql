-- ============================================================================
-- REPOINT MEDIA ONE-TIME (Không tự chạy)
-- Đợt sửa data-first: thay toàn bộ ảnh Wikimedia Commons chết / Unsplash / ảnh
-- chân dung giả của DB ĐÃ SEED bằng ảnh thật + empty-state SVG.
--
-- Áp dụng cho: DB đang chạy (dev localhost:5432/heritagedb | prod disan360.cloud)
-- Chạy 1 lần. KHÔNG tự động chạy bởi ứng dụng; người vận hành chạy tay.
--
-- Nguyên tắc an toàn (idempotent):
--   * Mọi UPDATE có WHERE khóa ổn định (slug / sku_code / title / email).
--   * Guard dùng `NOT LIKE '/images/%'` thay vì đoán host cụ thể
--     => chỉ sửa dòng CÒN trỏ URL ngoài (wikimedia/unsplash/...);
--     sau khi đã về /images/ local, chạy lại không phá dữ liệu đã đúng.
--
-- Bối cảnh: SPEC-IMAGE-MEDIA-MATCHING.md §3.1.2 + AGENTS.md §7
--   - 22/26 URL Wikimedia cũ KHÔNG tồn tại trên Commons (fact-sweep).
--   - Ảnh chân dung nghệ nhân = empty-state SVG (không dùng ảnh người giả).
--   - Ảnh local được lưu trong fe/public/images/vietnam-heritage/ (bundle FE).
-- ============================================================================

BEGIN;

-- ============================================================================
-- 1. CRAFT VILLAGES — 12 làng nghề (khóa: slug)
-- ============================================================================
UPDATE craft_villages SET cover_image_url = '/images/vietnam-heritage/gom-su-bat-trang.jpg'
WHERE slug = 'lang-gom-bat-trang' AND cover_image_url NOT LIKE '/images/%';

UPDATE craft_villages SET cover_image_url = '/images/vietnam-heritage/lua-van-phuc.jpg'
WHERE slug = 'lang-lua-van-phuc' AND cover_image_url NOT LIKE '/images/%';

UPDATE craft_villages SET cover_image_url = '/images/vietnam-heritage/non-la.jpg'
WHERE slug = 'lang-non-chuong' AND cover_image_url NOT LIKE '/images/%';

UPDATE craft_villages SET cover_image_url = '/images/vietnam-heritage/tranh-dong-ho.jpg'
WHERE slug = 'lang-tranh-dong-ho' AND cover_image_url NOT LIKE '/images/%';

UPDATE craft_villages SET cover_image_url = '/images/vietnam-heritage/village-chu-dau.jpg'
WHERE slug = 'lang-gom-chu-dau' AND cover_image_url NOT LIKE '/images/%';

UPDATE craft_villages SET cover_image_url = '/images/vietnam-heritage/may-tre-phu-vinh.jpg'
WHERE slug = 'lang-may-tre-phu-vinh' AND cover_image_url NOT LIKE '/images/%';

UPDATE craft_villages SET cover_image_url = '/images/vietnam-heritage/son-mai-tranh.webp'
WHERE slug = 'lang-son-mai-ha-thai' AND cover_image_url NOT LIKE '/images/%';

UPDATE craft_villages SET cover_image_url = '/images/vietnam-heritage/do-dong-trong-dong.jpg'
WHERE slug = 'lang-dong-dai-bai' AND cover_image_url NOT LIKE '/images/%';

UPDATE craft_villages SET cover_image_url = '/images/vietnam-heritage/village-mai-chau.jpg'
WHERE slug = 'lang-tho-cam-mai-chau' AND cover_image_url NOT LIKE '/images/%';

UPDATE craft_villages SET cover_image_url = '/images/vietnam-heritage/non-la.jpg'
WHERE slug = 'lang-non-bai-tho-hue' AND cover_image_url NOT LIKE '/images/%';

UPDATE craft_villages SET cover_image_url = '/images/vietnam-heritage/village-bau-truc.jpg'
WHERE slug = 'lang-gom-bau-truc' AND cover_image_url NOT LIKE '/images/%';

UPDATE craft_villages SET cover_image_url = '/images/vietnam-heritage/village-lai-thieu.jpg'
WHERE slug = 'lang-gom-lai-thieu' AND cover_image_url NOT LIKE '/images/%';

-- ============================================================================
-- 2. PRODUCTS — 4/5 sản phẩm còn URL ngoài (khóa: sku_code)
--    Trong đó DB-DDK-004 + NC-NLT-005 còn sửa category_id theo §2.3.1.
--    (product BT-LBR-001 đã dùng ảnh local /images/luc-binh-men-ran-bat-trang.jpg
--     nên không nằm trong guard NOT LIKE '/images/%'.)
-- ============================================================================
UPDATE products SET image_url = '/images/vietnam-heritage/chu-dau-vase.jpg'
WHERE sku_code = 'CD-BHL-002' AND image_url NOT LIKE '/images/%';

UPDATE products SET image_url = '/images/vietnam-heritage/lua-van-phuc.jpg'
WHERE sku_code = 'VP-LTT-003' AND image_url NOT LIKE '/images/%';

UPDATE products SET
    image_url   = '/images/vietnam-heritage/do-dong-trong-dong.jpg',
    category_id = 5  -- §2.3.1: 5 = DO_DONG (trước đó = 3 SON_MAI, sai)
WHERE sku_code = 'DB-DDK-004' AND image_url NOT LIKE '/images/%';

UPDATE products SET
    image_url   = '/images/vietnam-heritage/non-la.jpg',
    category_id = 7  -- §2.3.1: 7 = NON_LA (trước đó = 5 DO_DONG, sai)
WHERE sku_code = 'NC-NLT-005' AND image_url NOT LIKE '/images/%';

-- ============================================================================
-- 3. MAP LOCATIONS — 20 điểm Di sản DS001-DS020 (khóa: title)
--    images là TEXT chứa JSON array ["<url>"]; set lại chuẩn local.
-- ============================================================================
UPDATE map_locations SET images = '["/images/vietnam-heritage/di-tich-doan-mon.jpg"]'
WHERE title = 'Hoàng thành Thăng Long [DS001]' AND images NOT LIKE '%"/images/%';
UPDATE map_locations SET images = '["/images/vietnam-heritage/di-tich-khue-van-cac.jpg"]'
WHERE title = 'Văn Miếu - Quốc Tử Giám [DS002]' AND images NOT LIKE '%"/images/%';
UPDATE map_locations SET images = '["/images/vietnam-heritage/di-tich-chua-mot-cot.jpg"]'
WHERE title = 'Chùa Một Cột [DS003]' AND images NOT LIKE '%"/images/%';
UPDATE map_locations SET images = '["/images/vietnam-heritage/di-tich-cot-co.jpg"]'
WHERE title = 'Cột cờ Hà Nội [DS004]' AND images NOT LIKE '%"/images/%';
UPDATE map_locations SET images = '["/images/vietnam-heritage/di-tich-ho-guom.jpg"]'
WHERE title = 'Đền Ngọc Sơn - Hồ Hoàn Kiếm [DS005]' AND images NOT LIKE '%"/images/%';
UPDATE map_locations SET images = '["/images/vietnam-heritage/di-tich-hoa-lo.jpg"]'
WHERE title = 'Di tích Nhà tù Hỏa Lò [DS006]' AND images NOT LIKE '%"/images/%';
UPDATE map_locations SET images = '["/images/vietnam-heritage/di-tich-nha-hat-lon.jpg"]'
WHERE title = 'Nhà hát Lớn Hà Nội [DS007]' AND images NOT LIKE '%"/images/%';
UPDATE map_locations SET images = '["/images/vietnam-heritage/di-tich-cau-long-bien.jpg"]'
WHERE title = 'Cầu Long Biên [DS008]' AND images NOT LIKE '%"/images/%';
UPDATE map_locations SET images = '["/images/vietnam-heritage/di-tich-cho-dong-xuan.jpg"]'
WHERE title = 'Chợ Đồng Xuân [DS009]' AND images NOT LIKE '%"/images/%';
UPDATE map_locations SET images = '["/images/vietnam-heritage/di-tich-nha-co-ma-may.jpg"]'
WHERE title = 'Nhà Cổ 87 Mã Mây [DS010]' AND images NOT LIKE '%"/images/%';
UPDATE map_locations SET images = '["/images/vietnam-heritage/gom-su-bat-trang.jpg"]'
WHERE title = 'Làng Gốm Bát Tràng [DS011]' AND images NOT LIKE '%"/images/%';
UPDATE map_locations SET images = '["/images/vietnam-heritage/lua-van-phuc.jpg"]'
WHERE title = 'Làng Lụa Vạn Phúc [DS012]' AND images NOT LIKE '%"/images/%';
UPDATE map_locations SET images = '["/images/vietnam-heritage/non-la.jpg"]'
WHERE title = 'Làng Nón Chuông [DS013]' AND images NOT LIKE '%"/images/%';
UPDATE map_locations SET images = '["/images/vietnam-heritage/am-thuc-pho.jpg"]'
WHERE title = 'Văn Hóa Ẩm Thực Phở Hà Nội [DS014]' AND images NOT LIKE '%"/images/%';
UPDATE map_locations SET images = '["/images/vietnam-heritage/am-thuc-bun-cha.jpg"]'
WHERE title = 'Văn Hóa Ẩm Thực Bún Chả Hà Nội [DS015]' AND images NOT LIKE '%"/images/%';
UPDATE map_locations SET images = '["/images/vietnam-heritage/am-thuc-com-lang-vong.jpg"]'
WHERE title = 'Cốm Làng Vòng [DS016]' AND images NOT LIKE '%"/images/%';
UPDATE map_locations SET images = '["/images/vietnam-heritage/van-hoa-ca-tru.jpg"]'
WHERE title = 'Nghệ Thuật Ca Trù [DS017]' AND images NOT LIKE '%"/images/%';
UPDATE map_locations SET images = '["/images/vietnam-heritage/van-hoa-mua-roi-nuoc.jpg"]'
WHERE title = 'Nghệ Thuật Múa Rối Nước Thăng Long [DS018]' AND images NOT LIKE '%"/images/%';
UPDATE map_locations SET images = '["/images/vietnam-heritage/di-tich-phu-dong.jpg"]'
WHERE title = 'Lễ Hội Gióng Đền Phù Đổng [DS019]' AND images NOT LIKE '%"/images/%';
UPDATE map_locations SET images = '["/images/vietnam-heritage/di-tich-chu-van-an.jpg"]'
WHERE title = 'Danh Nhân Văn Hóa Chu Văn An [DS020]' AND images NOT LIKE '%"/images/%';

-- ============================================================================
-- 4. HERITAGE ARTICLES (khóa: slug)
-- ============================================================================
UPDATE heritage_articles
SET cover_image_url = '/images/vietnam-heritage/gom-su-bat-trang.jpg'
WHERE slug = 'huyen-thoai-men-lam-men-ran-bat-trang' AND cover_image_url NOT LIKE '/images/%';

-- ============================================================================
-- 5. HERITAGE TOURS (khóa: title; images = JSON array TEXT)
-- ============================================================================
UPDATE heritage_tours
SET images = '["/images/vietnam-heritage/gom-su-bat-trang.jpg"]'
WHERE title = 'Trải nghiệm Đôi tay Vuốt Gốm Cổ Truyền cùng Nghệ nhân Bát Tràng'
  AND images NOT LIKE '%"/images/%';

-- ============================================================================
-- 6. CROWDFUNDING CAMPAIGNS (khóa: title)
-- ============================================================================
UPDATE crowdfunding_campaigns
SET cover_image_url = '/images/vietnam-heritage/gom-su-bat-trang.jpg'
WHERE title = 'Phục dựng Lò Bầu Cổ Thất Truyền Thế Kỷ 19 tại Làng Gốm Bát Tràng'
  AND cover_image_url NOT LIKE '/images/%';

-- ============================================================================
-- 7. USERS — Avatar chân dung giả -> empty-state SVG
--    Guard: mọi avatar CÒN trỏ ngoài (wikimedia/unsplash/./artisan-*.jpg)
--    đều về SVG; avatar NULL (khách hàng, super admin) giữ nguyên; avatar đã
--    là SVG giữ nguyên => idempotent khi chạy lại.
-- ============================================================================
UPDATE users
SET avatar_url = '/images/heritage/fallback/artisan-portrait-avatar.svg'
WHERE avatar_url IS NOT NULL
  AND avatar_url NOT LIKE '/images/heritage/fallback/%';

-- ============================================================================
-- KIỂM TRA (chạy sau khi thực thi để đối chiếu):
--   SELECT count(*) FROM craft_villages      WHERE cover_image_url NOT LIKE '/images/%';
--   SELECT count(*) FROM products            WHERE image_url      NOT LIKE '/images/%';
--   SELECT count(*) FROM map_locations       WHERE images         NOT LIKE '%"/images/%';
--   SELECT count(*) FROM users               WHERE avatar_url      IS NOT NULL
--                                              AND avatar_url NOT LIKE '/images/heritage/fallback/%';
-- Mọi câu SELECT phải trả về 0.
-- ============================================================================

COMMIT;
