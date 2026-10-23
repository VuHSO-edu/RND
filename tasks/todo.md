# Danh sách Task Kỹ thuật: Chuẩn hóa Dữ liệu & Tư liệu Hình ảnh Di sản Văn hóa Việt Nam

## Phase 1: Frontend Media Assets & Fallback Engine

### Task 1: Tạo Bộ SVG Fallback Di sản Cục bộ & Chuẩn hóa `vietnamHeritageMedia.ts` [x]
- **Mô tả**: Tạo các asset SVG vector fallback cho các nhóm ngành nghề di sản truyền thống đặt tại `fe/public/images/heritage/fallback/` (gốm sứ, lụa tơ tằm, đồ đồng, mộc, sơn mài, mây tre, nón lá, tranh dân gian, di tích). Đồng thời cập nhật toàn bộ dictionary `vietnamHeritageMedia.ts`: loại bỏ ảnh Unsplash trùng lặp, cập nhật link ảnh Wikimedia Commons chụp thực tế các di tích và các làng nghề Việt Nam.
- **Tiêu chí chấp nhận (AC)**:
  - Có đầy đủ định nghĩa fallback cho 10 ngành nghề/chủ đề: `GOM_SU`, `LUA_TO_TAM`, `DO_DONG`, `MOC_DIEU_KHAC`, `SON_MAI`, `MAY_TRE_DAN`, `NON_LA`, `TRANH_DAN_GIAN`, `MONUMENT_GIS`, `ARTISAN`.
  - Không còn hiện tượng 2 di tích/sản phẩm khác nhau dùng chung 1 ảnh không liên quan (ví dụ Hồ Gươm không còn dùng ảnh Khuê Văn Các; Hỏa Lò không còn dùng ảnh Đoan Môn).
  - Hàm `getHeritageFallbackByCategory(category)` trả về đúng ảnh fallback theo từng ngành nghề.
- **Xác minh (Verification)**:
  - `npm run check:types --prefix fe` -> PASSED 0 errors
- **Phụ thuộc**: Không
- **Tập tin tác động (2 files)**:
  - `fe/src/constants/vietnamHeritageMedia.ts`
  - `fe/public/images/heritage/fallback/heritage-category-fallbacks.svg`
- **Ước lượng**: S (2 files)

---

### Task 2: Nâng cấp Component `<SmartImage />` Hỗ trợ Category-Aware Smart Fallback [x]
- **Mô tả**: Bổ sung prop `category?: HeritageCraftCategory | string` cho component `<SmartImage />` (trong cả `components/common/SmartImage.tsx` và `components/ui/SmartImage.tsx`). Khi sự kiện `onError` xảy ra (mất mạng hoặc link ảnh ngoài chết), component tự động chuyển sang đường dẫn fallback tương ứng của danh mục đó thay vì hiển thị biểu tượng vỡ ảnh.
- **Tiêu chí chấp nhận (AC)**:
  - Hỗ trợ prop `category` kết hợp tự động phát hiện danh mục từ alt/tên sản phẩm nếu không truyền prop.
  - Khi `onError`, chuyển ảnh sang `getHeritageFallbackByCategory(category)` và thiết lập cờ `isFallbackLoaded = true` để chống re-render loop.
  - Duy trì tỉ lệ khung hình (aspect-ratio container) với nền màu giấy Dó nhạt `#FBF9F5` để triệt tiêu layout shift.
- **Xác minh (Verification)**:
  - `npm run check:types --prefix fe` -> PASSED 0 errors
- **Phụ thuộc**: Task 1
- **Tập tin tác động (2 files)**:
  - `fe/src/components/common/SmartImage.tsx`
  - `fe/src/components/ui/SmartImage.tsx`
- **Ước lượng**: S (2 files)

---

### Task 3: Chuẩn hóa Tư liệu Địa danh & Làng nghề trên Bản đồ GIS [x]
- **Mô tả**: Rà soát trang bản đồ di sản `HeritageMapPage.tsx` và dữ liệu điểm mốc GIS, đảm bảo popup chi tiết, card tóm tắt và danh sách lọc hiển thị chuẩn xác hình ảnh thực tế của từng di tích lịch sử và làng nghề (Hoàng Thành Thăng Long, Văn Miếu, Chùa Một Cột, Cầu Long Biên, Hồ Hoàn Kiếm, Cột Cờ Hà Nội, Nhà Hát Lớn, Nhà Tù Hỏa Lò, Chợ Đồng Xuân, Nhà Cổ Mã Mây).
- **Tiêu chí chấp nhận (AC)**:
  - 10/10 di tích lịch sử trên bản đồ Hà Nội hiển thị đúng ảnh nhận diện kiến trúc đặc trưng của chính di tích đó.
  - Các làng nghề thủ công trên bản đồ hiển thị đúng ảnh cổng làng / xưởng nghề địa phương tương ứng.
  - Tích hợp thẻ `<SmartImage category="MONUMENT_GIS" />` để luôn có fallback an toàn.
- **Xác minh (Verification)**:
  - `npm run check:types --prefix fe` -> PASSED 0 errors
- **Phụ thuộc**: Task 2
- **Tập tin tác động (2 files)**:
  - `fe/src/modules/map/pages/HeritageMapPage.tsx`
  - `fe/src/constants/vietnamHeritageMedia.ts`
- **Ước lượng**: S (2 files)

---

## Phase 2: Backend Smart Upsert & Data Realignment

### Task 4: Mở rộng Repository Tra cứu cho Smart Upsert Migration [x]
- **Mô tả**: Bổ sung các phương thức tra cứu cần thiết cho `ProductRepository` và `ArtisanProfileRepository` để phục vụ cơ chế tự động tìm kiếm và cập nhật bản ghi cũ thay vì insert trùng lặp.
- **Tiêu chí chấp nhận (AC)**:
  - `ProductRepository`: Bổ sung `Optional<Product> findBySkuCode(String skuCode)` và `Optional<Product> findBySlug(String slug)`.
  - `ArtisanProfileRepository`: Bổ sung `Optional<ArtisanProfile> findByUser_Email(String email)` hoặc phương thức tra cứu theo làng nghề và nghệ nhân.
  - Biên dịch không lỗi và các test JPA hiện tại vẫn pass 100%.
- **Xác minh (Verification)**:
  - `mvn test-compile -f be/pom.xml` -> PASSED BUILD SUCCESS
- **Phụ thuộc**: Không
- **Tập tin tác động (2 files)**:
  - `be/src/main/java/com/heritage/platform/modules/product/repository/ProductRepository.java`
  - `be/src/main/java/com/heritage/platform/modules/artisan/repository/ArtisanProfileRepository.java`
- **Ước lượng**: S (2 files)

---

### Task 5: Tái cấu trúc Thực thể Nghệ nhân & Sản phẩm Độc lập trong `DataInitializer.java` [x]
- **Mô tả**: Tái cấu trúc dữ liệu khởi tạo trong `DataInitializer.java`: Mỗi làng nghề lớn sở hữu một Nghệ nhân tiêu biểu riêng (Bùi Gia Gốm cho Bát Tràng, Nguyễn Minh Chu cho Chu Đậu, Triệu Thị Lụa cho Vạn Phúc, Nguyễn Bá Đồng cho Đại Bái, Nguyễn Đăng Chế cho Đông Hồ...). Sản phẩm gán đúng nghệ nhân và làng nghề. Video quy trình gán đúng nghề. Triển khai cơ chế Smart Upsert (tra cứu trước khi lưu) để cập nhật dữ liệu sạch vào Database mà không cần drop DB.
- **Tiêu chí chấp nhận (AC)**:
  - Không còn tình trạng một nghệ nhân Bát Tràng đứng tên tạo ra lụa Vạn Phúc hay đúc đồng Đại Bái.
  - Video quy trình chế tác khớp 100% với ngành nghề của sản phẩm (video vuốt gốm cho gốm, video dệt lụa cho lụa, video đúc đồng cho đồ đồng...).
  - Áp dụng Smart Upsert cho Làng nghề (`findBySlug`), Nghệ nhân (`findByEmail`), Sản phẩm (`findBySkuCode`), Địa danh GIS (`findByCode`): Khi chạy lại ứng dụng trên DB đã có dữ liệu, các bản ghi tự động được cập nhật trường ảnh/video/quan hệ mà không bị nhân bản.
- **Xác minh (Verification)**:
  - `mvn test -Dtest=HeritageMediaDataAlignmentIntegrationTest -f be/pom.xml` -> PASSED 7/7 GREEN
- **Phụ thuộc**: Task 4
- **Tập tin tác động (1 file)**:
  - `be/src/main/java/com/heritage/platform/common/config/DataInitializer.java`
- **Ước lượng**: M (1 file)

---

## Phase 3: Verification & Automated Integration Tests

### Task 6: Triển khai Integration Test Kiểm tra Tính Nhất quán Dữ liệu Di sản [x]
- **Mô tả**: Viết Integration Test `HeritageMediaDataAlignmentIntegrationTest.java` tự động nạp context Spring Boot và kiểm tra tính toàn vẹn của dữ liệu sau khởi tạo: không có sản phẩm nào có nghệ nhân không cùng làng nghề; không có URL ảnh rỗng hoặc trỏ sai video; tọa độ các làng nghề và di tích nằm trong biên giới Việt Nam WGS84.
- **Tiêu chí chấp nhận (AC)**:
  - Kiểm tra 100% sản phẩm có `artisan.getCraftVillage().getId().equals(product.getCraftVillage().getId())`.
  - Kiểm tra 100% video quy trình chế tác không bị gán chéo (ví dụ: sản phẩm lụa không được chứa chữ "vuot-gom").
  - Kiểm tra 100% làng nghề và di tích có tọa độ nằm trong Bounding Box Việt Nam (Vĩ độ $8.5 \le \text{lat} \le 23.5$, Kinh độ $102.0 \le \text{lng} \le 110.0$).
  - Bài test chạy thành công 100% GREEN.
- **Xác minh (Verification)**:
  - `mvn test -Dtest=HeritageMediaDataAlignmentIntegrationTest -f be/pom.xml` -> PASSED 7/7 GREEN
- **Phụ thuộc**: Task 5
- **Tập tin tác động (1 file)**:
  - `be/src/test/java/com/heritage/platform/HeritageMediaDataAlignmentIntegrationTest.java`
- **Ước lượng**: S (1 file)

---

## Checkpoint Hoàn Thành Toàn Diện
- [x] Chạy toàn bộ test suite Backend: `mvn test -f be/pom.xml` -> **PASS 100% GREEN**.
- [x] Chạy kiểm tra kiểu Frontend: `npm run check:types --prefix fe` -> **0 errors**.
- [x] Khởi động dev server: Hình ảnh di tích trên bản đồ và sản phẩm trong Catalog khớp 100% với tên gọi và bản sắc văn hóa Việt Nam.
