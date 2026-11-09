# Danh Sách Task Kỹ Thuật Chi Tiết: SPEC-FULL-APP-REDESIGN-2026

> Quy chuẩn: Mỗi task tác động 1-3 files, có Acceptance Criteria (AC) kiểm thử được, đảm bảo tính liên tục của hệ thống.

---

## Phase 1: Mặt Tiền Di Sản (Trang Chủ & Chợ Di Sản Story-First)

### Task 1.1: Tái Cấu Trúc Hero Section & Khối Giám Tuyển Trang Chủ (`HeritageMuseumLandingPage.tsx`) [x]
- **Mô tả:** Nâng cấp tiền sảnh Trang Chủ thành Sảnh Bảo Tàng Di Sản Quốc Gia. Nền chất liệu Giấy Dó `#FDFBF7`, hoa văn kỷ hà Vàng Đồng `#B7791F`, tiêu đề Men Lam `#1A365D`. Thay thế toàn bộ icon `<Sparkles />` và dải màu gradient SaaS bằng các khối triển lãm tác phẩm tiêu biểu theo 3 chủ đề văn hóa (*Hồn Gốm Bát Tràng*, *Áo Lụa Hà Đông*, *Ngọn Lửa Lò Rèn Đại Bái*).
- **Tiêu chí chấp nhận (AC):**
  - Không còn icon `Sparkles` hay dải gradient SaaS nào trong trang chủ.
  - Khối Hero có nút CTA dẫn tới Chợ Di Sản và Bản Đồ theo phong cách Neo-Heritage.
  - Bố cục responsive mượt mà trên Desktop và Mobile.
- **Xác minh (Verification):**
  - `npm run check:types --prefix fe` -> PASSED
- **Phụ thuộc:** Không
- **Tập tin tác động (1 file):**
  - `fe/src/modules/home/pages/HeritageMuseumLandingPage.tsx`
- **Ước lượng:** M (1 file)

---

### Task 1.2: Tái Thiết Kế Thẻ Tác Phẩm Nghệ Thuật Giám Tuyển (`ProductCard.tsx`) [x]
- **Mô tả:** Chuyển đổi card sản phẩm công nghiệp thành Khung Tranh Tác Phẩm Nghệ Thuật. Viền mộc kép `#E5DCCB`, hiển thị rõ ảnh đại diện và tên Nghệ Nhân chế tác, làng nghề xuất xứ, tem son triện đỏ `#8B1E1E` bảo chứng Hộ Chiếu On-chain SHA-256. Chân thẻ có nút *Thưởng Lãm Chi Tiết* và *Đặt Tác Phẩm* cố định đáy (pinned to bottom).
- **Tiêu chí chấp nhận (AC):**
  - Card hiển thị đầy đủ: Tên tác phẩm, Nghệ nhân, Làng nghề và Tem Hộ Chiếu số.
  - Các card trên cùng hàng có chiều cao đồng đều 100%, cụm nút thao tác thẳng hàng.
  - Có hiệu ứng hover viền mộc sang trọng, không nhấp nháy `animate-pulse`.
- **Xác minh (Verification):**
  - `npm run check:types --prefix fe` -> PASSED
- **Phụ thuộc:** Task 1.1
- **Tập tin tác động (1 file):**
  - `fe/src/modules/ecommerce/components/ProductCard.tsx`
- **Ước lượng:** S (1 file)

---

### Task 1.3: Tái Cấu Trúc Không Gian Chợ Di Sản & Thanh Phân Loại 8 Nhóm Nghề (`ProductCatalogPage.tsx`) [x]
- **Mô tả:** Nâng cấp trang Chợ Di Sản thành Phòng Trưng Bày Nghệ Thuật. Tích hợp Thanh chạm phân loại 8 nhóm nghề di sản bản địa mộc bản (Gốm sứ, Lụa tơ tằm, Đúc đồng, Mộc điêu khắc, Sơn mài, Mây tre đan, Nón lá, Tranh dân gian). Bộ lọc theo Nghệ nhân và Làng nghề có debounce 500ms, tự động reset về trang 1 khi lọc.
- **Tiêu chí chấp nhận (AC):**
  - Thanh phân loại 8 nhóm nghề dạng Pill chạm mộc bản, có icon đặc trưng từng nghề.
  - Bộ lọc tìm kiếm và sắp xếp giá/độ tinh xảo hoạt động mượt mà không gây giật lag.
  - Phân trang chuẩn 10 tác phẩm/trang, hiển thị tổng số tác phẩm ở chân bảng.
- **Xác minh (Verification):**
  - `npm run check:types --prefix fe` -> PASSED
- **Phụ thuộc:** Task 1.2
- **Tập tin tác động (1 file):**
  - `fe/src/modules/ecommerce/pages/ProductCatalogPage.tsx`
- **Ước lượng:** M (1 file)

---

## Phase 2: Bản Đồ & Trải Nghiệm Khám Phá Di Sản

### Task 2.1: Cấu Hình Leaflet 2-Finger Gesture & Popup Làng Nghề Đa Phương Tiện (`HeritageMapPage.tsx`) [x]
- **Mô tả:** Tích hợp tính năng điều khiển cử chỉ 2 ngón tay (`gestureHandling: true`) trên mobile để du khách cuộn trang web mà không bị kẹt ngón tay vào bản đồ. Tùy biến Marker làng nghề bằng icon mộc bản Men Lam viền Vàng Đồng. Popup hiển thị ảnh thực tế xưởng nghề và danh sách nghệ nhân tiêu biểu của làng.
- **Tiêu chí chấp nhận (AC):**
  - Khi vuốt 1 ngón tay trên điện thoại: Trang web cuộn bình thường, bản đồ hiển thị tooltip: *"Dùng 2 ngón tay để di chuyển bản đồ"*.
  - Marker làng nghề hiển thị chuẩn xác tọa độ địa lý, click mở popup thông tin làng nghề.
- **Xác minh (Verification):**
  - `npm run check:types --prefix fe` -> PASSED
- **Phụ thuộc:** Task 1.3
- **Tập tin tác động (1-2 files):**
  - `fe/src/modules/map/pages/HeritageMapPage.tsx`
- **Ước lượng:** S (1 file)

---

### Task 2.2: Tinh Chỉnh Trang Chi Tiết Hộ Chiếu Thành Văn Thư Triện Son (`PassportDetailPage.tsx`) [x]
- **Mô tả:** Khắc họa trang Hộ Chiếu Di Sản thành bản Chứng Thư Lưu Trữ Quốc Gia trang nghiêm. Thêm dấu mộc số triện son đỏ `#8B1E1E` với hoa văn kỷ hà tối giản, hiển thị mã băm SHA-256 rút gọn đối soát blockchain, và tích hợp kính lúp soi chi tiết chất liệu (`ArtworkMagnifier` 400%) để soi men gốm/sợi tơ.
- **Tiêu chí chấp nhận (AC):**
  - Dấu mộc số triện son đỏ hiển thị sắc nét với chữ "BẢO CHỨNG DI SẢN".
  - Kính lúp soi chi tiết chất liệu hoạt động trơn tru khi rê chuột qua ảnh tác phẩm.
  - Bảng lịch sử chuỗi cung ứng (nguyên liệu $\to$ nghệ nhân $\to$ kiểm định làng $\to$ du khách) hiển thị dạng timeline di sản.
- **Xác minh (Verification):**
  - `npm run check:types --prefix fe` -> PASSED
- **Phụ thuộc:** Task 2.1
- **Tập tin tác động (1 file):**
  - `fe/src/modules/passport/pages/PassportDetailPage.tsx`
- **Ước lượng:** M (1 file)

---

## Phase 3: Không Gian Chuyên Môn & Trợ Năng Thực Địa

### Task 3.1: Nâng Cấp Trợ Năng Studio Nghệ Nhân & Voice-to-Text (`ArtisanStudioPage.tsx`) [x]
- **Mô tả:** Tối ưu khả năng tiếp cận cho nghệ nhân cao tuổi: Độ cao nút bấm $\ge 48$px, font chữ nhãn $\ge 16$px, độ tương phản chuẩn WCAG AAA. Tích hợp Web Speech API (Voice-to-Text) cho phép nghệ nhân nhấn giữ nút micro để đọc lịch sử lò nung và thông số tác phẩm tự động điền vào ô mô tả.
- **Tiêu chí chấp nhận (AC):**
  - Nút bấm và chữ trên form đạt kích thước lớn, dễ đọc, dễ bấm cho người cao tuổi.
  - Tính năng Voice-to-Text ghi nhận tiếng Việt chuẩn xác và điền vào trường mô tả.
  - Form tuân thủ đúng 2 nút bấm chuẩn `"LƯU DỮ LIỆU"` và `"THOÁT"`.
- **Xác minh (Verification):**
  - `npm run check:types --prefix fe` -> PASSED
- **Phụ thuộc:** Task 2.2
- **Tập tin tác động (1-2 files):**
  - `fe/src/modules/artisan/pages/ArtisanStudioPage.tsx`
- **Ước lượng:** M (1 file)

---

### Task 3.2: Tối Ưu Thực Địa Mobile & Mã QR Ngoài Trời Cho HDV (`TourGuideDashboard.tsx`) [x]
- **Mô tả:** Tối ưu hóa giao diện Bàn Làm Việc Hướng Dẫn Viên khi sử dụng ngoài trời: Mã QR phiên đoàn được phủ nền tương phản cao chống lóa nắng, bổ sung nút nén ảnh tự động $\le 1.5$MB trước khi tải ảnh danh sách khách đoàn lên server, đảm bảo chạy mượt trên mạng 4G.
- **Tiêu chí chấp nhận (AC):**
  - Mã QR hiển thị siêu nét, camera ngoài thực địa quét thành công ngay lập tức.
  - Tự động nén ảnh chụp từ camera xuống dưới 1.5MB trước khi upload.
  - Giữ vững layout chuẩn `max-w-7xl` đồng trục hoàn hảo với Header.
- **Xác minh (Verification):**
  - `npm run check:types --prefix fe` -> PASSED
- **Phụ thuộc:** Task 3.1
- **Tập tin tác động (1 file):**
  - `fe/src/modules/tour-guide/pages/TourGuideDashboard.tsx`
- **Ước lượng:** S (1 file)

---

### Task 3.3: Đồng Bộ Cổng Quản Lý Làng Nghề (`VillageDashboardPage.tsx`) [x]
- **Mô tả:** Chuẩn hóa giao diện Quản Lý Làng: Thẩm định hồ sơ nghệ nhân, phê duyệt lô sản phẩm gắn mã QR hàng loạt, hiển thị Merkle Root Hash của đợt bảo chứng. Bố cục bảng biểu chuẩn AntD Pro, nền xám công năng `#F0F2F5`.
- **Tiêu chí chấp nhận (AC):**
  - Bảng thẩm định lô sản phẩm có phân trang chuẩn 10 dòng, cột Action dùng icon thẳng hàng.
  - Nút bấm phê duyệt xử lý bất đồng bộ, phản hồi tức thì mà không bắt client chờ mạng blockchain xác nhận.
- **Xác minh (Verification):**
  - `npm run check:types --prefix fe` -> PASSED
- **Phụ thuộc:** Task 3.2
- **Tập tin tác động (1 file):**
  - `fe/src/modules/village/pages/VillageDashboardPage.tsx`
- **Ước lượng:** S (1 file)

---

## Phase 4: Kiểm Thử Toàn Diện & Quality Gate

### Task 4.1: Kiểm Tra Hồi Quy Toàn Bộ Hệ Thống & Zero AI Artifacts [x]
- **Mô tả:** Rà soát toàn bộ codebase frontend và backend để đảm bảo không còn bất kỳ dấu vết nào của template AI (Sparkles, Emoji thô, gradient SaaS) và xác minh tính toàn vẹn hệ thống.
- **Tiêu chí chấp nhận (AC):**
  - `git grep -i "sparkles" -- fe/src` trả về 0 kết quả.
  - `npm run check:types --prefix fe` đạt **0 errors, 0 warnings (100% Strict Type Safety)**.
  - `mvn test -f be/pom.xml` đạt **100% tests passed**.
- **Xác minh (Verification):**
  - `npm run check:types --prefix fe`
  - `mvn test -f be/pom.xml`
- **Phụ thuộc:** Task 1.1 đến Task 3.3
- **Tập tin tác động:** Toàn hệ thống
- **Ước lượng:** S (Toàn diện)
