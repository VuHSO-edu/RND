# Danh sách Task Kỹ thuật: Nghệ nhân Studio Tiếp cận & Trải nghiệm Đa giác quan

## Phase 1: Mở rộng Hạ tầng Backend & API Voice/Studio

### Task 1: Mở rộng Entity `Product` & Spatial Point cho Xưởng Chế tác [x] (Hoàn thành)
- **Mô tả**: Bổ sung các trường `artisan_voice_audio_url`, `workshop_location` (Kiểu `org.locationtech.jts.geom.Point`, SRID 4326), `submission_mode` vào lớp `Product.java`.
- **Tiêu chí chấp nhận (AC)**:
  - Trường `workshop_location` được map đúng kiểu Spatial PostGIS/H2.
  - Tự động đồng bộ Point từ `latitude`/`longitude` khi lưu bản ghi.
  - Không phá vỡ dữ liệu cũ (các trường mới đều cho phép nullable hoặc có giá trị mặc định).
- **Xác minh (Verification)**:
  - Chạy `mvn test -Dtest=ProductServiceQuickSubmitUnitTest,ProductServiceQuickSubmitIntegrationTest -f be/pom.xml` -> **PASS 100%**
- **Phụ thuộc**: Không
- **Tập tin tác động (1 file)**:
  - `be/src/main/java/com/heritage/platform/modules/product/entity/Product.java`
- **Ước lượng**: S (1 file)

---

### Task 2: Triển khai API Đăng ký Nhanh Sản phẩm 3 Bước (`POST /quick-submit`) [x] (Hoàn thành)
- **Mô tả**: Xây dựng DTO `QuickSubmitProductRequest` và endpoint trong `ArtisanProductController.java` cho phép nghệ nhân nộp bài tinh giản chỉ với ảnh, giá, chất liệu và văn bản/audio câu chuyện nghề.
- **Tiêu chí chấp nhận (AC)**:
  - Bắt buộc kiểm tra quyền `@PreAuthorize("hasRole('ARTISAN')")`.
  - Nếu request không truyền tọa độ, tự động lấy tọa độ xưởng từ `ArtisanProfile` của nghệ nhân đang đăng nhập.
  - Lưu sản phẩm ở trạng thái `PENDING_APPROVAL` để Quản lý Làng nghề thẩm định.
- **Xác minh (Verification)**:
  - Chạy `mvn test -Dtest=ArtisanProductControllerTest,ProductServiceQuickSubmitUnitTest,ProductServiceQuickSubmitIntegrationTest -f be/pom.xml` -> **PASS 100% (8/8 tests)**
- **Phụ thuộc**: Task 1
- **Tập tin tác động (3 files)**:
  - `be/src/main/java/com/heritage/platform/modules/product/dto/QuickSubmitProductRequest.java`
  - `be/src/main/java/com/heritage/platform/modules/product/controller/ArtisanProductController.java`
  - `be/src/main/java/com/heritage/platform/modules/product/service/ProductService.java`
- **Ước lượng**: M (3 files)

---

### Task 3: Triển khai API Lưu trữ & Upload Giọng nói Nghệ nhân (`POST /transcribe-voice`)
- **Mô tả**: Xây dựng service và controller nhận file thu âm (`audio/wav`, `audio/m4a`, `audio/webm` $\le 10\text{MB}$), upload lên MinIO bucket `heritage-media/voices/` và trả về URL file kèm kết quả bóc băng.
- **Tiêu chí chấp nhận (AC)**:
  - Chặn file âm thanh vượt quá 10MB hoặc sai định dạng audio.
  - Upload an toàn lên MinIO và trả về đường dẫn public truy cập qua CDN.
  - Trả về cấu trúc chuẩn `ApiResponse<VoiceTranscribeResponse>`.
- **Xác minh (Verification)**:
  - Chạy unit test: `mvn test -Dtest=StorageServiceTest -f be/pom.xml`
- **Phụ thuộc**: Không
- **Tập tin tác động (3 files)**:
  - `be/src/main/java/com/heritage/platform/modules/storage/dto/VoiceTranscribeResponse.java`
  - `be/src/main/java/com/heritage/platform/modules/storage/controller/StorageController.java`
  - `be/src/main/java/com/heritage/platform/modules/storage/service/MinioStorageServiceImpl.java`
- **Ước lượng**: S (3 files)

---

### Task 4: Triển khai API Trải nghiệm Di sản Đa giác quan (`GET /story-experience`)
- **Mô tả**: Endpoint công khai `GET /api/v1/public/products/{id}/story-experience` trả về trọn vẹn gói trải nghiệm: tên tác phẩm, danh hiệu nghệ nhân, câu chuyện nghề, file audio giọng nói, link 3D Pre-signed và ảnh độ nét cao.
- **Tiêu chí chấp nhận (AC)**:
  - Truy cập công khai không yêu cầu JWT token.
  - Thời gian phản hồi $< 300\text{ms}$.
  - Ném `ResourceNotFoundException` với tiêu đề `"BHTT"` nếu ID tác phẩm không tồn tại.
- **Xác minh (Verification)**:
  - Chạy test: `mvn test -Dtest=PublicStoryExperienceTest -f be/pom.xml`
- **Phụ thuộc**: Task 1
- **Tập tin tác động (3 files)**:
  - `be/src/main/java/com/heritage/platform/modules/product/dto/ProductStoryExperienceResponse.java`
  - `be/src/main/java/com/heritage/platform/modules/product/controller/ProductController.java`
  - `be/src/main/java/com/heritage/platform/modules/product/service/ProductService.java`
- **Ước lượng**: S (3 files)

---

## Checkpoint 1: Backend Services Ready
- [ ] Toàn bộ API đăng ký nhanh, upload giọng nói và trải nghiệm đa giác quan hoạt động hoàn hảo.
- [ ] Tất cả test case backend đều pass 100%.

---

## Phase 2: Nâng cấp Frontend Studio Nghệ nhân (Elderly-Friendly UI)

### Task 5: Xây dựng Custom Hook Ghi âm Giọng nói (`useVoiceRecorder.ts`)
- **Mô tả**: Hook quản lý Web Speech API (nhận diện giọng nói tiếng Việt trực tiếp `vi-VN`) kết hợp `MediaRecorder` để xuất file âm thanh `Blob`.
- **Tiêu chí chấp nhận (AC)**:
  - Xử lý mượt mà trạng thái: `isRecording`, `transcript`, `audioBlob`, `error`.
  - Tự động dừng ghi âm và cảnh báo nếu thời lượng đạt ngưỡng 3 phút.
  - Hỗ trợ fallback mượt mà nếu trình duyệt không hỗ trợ Web Speech API.
- **Xác minh (Verification)**:
  - Chạy kiểm tra TypeScript: `npm run check:types --prefix fe`
- **Phụ thuộc**: Không
- **Tập tin tác động (1 file)**:
  - `fe/src/hooks/useVoiceRecorder.ts`
- **Ước lượng**: S (1 file)

---

### Task 6: Xây dựng Component Nút Ghi Âm Cảm Ứng Lớn (`ArtisanVoiceButton.tsx`)
- **Mô tả**: Component nút bấm micro tròn kích thước lớn $\ge 56\text{px}$, hiệu ứng sóng âm động khi đang nói, màu đỏ sơn mài `#C53030`, hỗ trợ phản hồi rung trên di động (Haptic feedback).
- **Tiêu chí chấp nhận (AC)**:
  - Kích thước tối thiểu $56 \times 56\text{px}$, dễ chạm bằng một tay.
  - Hiển thị tooltip chỉ dẫn rõ ràng: *"Chạm để nói câu chuyện làm nghề"*.
  - Tuân thủ chuẩn Accessibility WCAG 2.1 AAA.
- **Xác minh (Verification)**:
  - Chạy `npm run check:types --prefix fe`
- **Phụ thuộc**: Task 5
- **Tập tin tác động (2 files)**:
  - `fe/src/components/ui/ArtisanVoiceButton.tsx`
  - `fe/src/components/ui/ArtisanVoiceButton.module.css`
- **Ước lượng**: S (2 files)

---

### Task 7: Xây dựng Modal Wizard 3 Bước Đăng Ký Hiện Vật (`ArtisanQuickWizardModal.tsx`)
- **Mô tả**: Modal Wizard đơn giản hóa tối đa quy trình cho nghệ nhân cao tuổi: Bước 1 (Chụp ảnh & Nói) $\to$ Bước 2 (Chọn làng nghề & Giá) $\to$ Bước 3 (Xem trước & Gửi duyệt).
- **Tiêu chí chấp nhận (AC)**:
  - Header cố định 56px, bo góc 8px theo quy chuẩn `RULE[user_global]`.
  - Tự động nén ảnh chụp trên điện thoại về dung lượng $\le 1.5\text{MB}$ trước khi tải lên.
  - Hai nút bấm lớn chuẩn: `"LƯU DỮ LIỆU"` và `"THOÁT"` (Font Tahoma 15px, nền xanh `#1677ff`).
- **Xác minh (Verification)**:
  - Chạy `npm run build --prefix fe`
- **Phụ thuộc**: Task 6, Task 2
- **Tập tin tác động (3 files)**:
  - `fe/src/modules/artisan/components/ArtisanQuickWizardModal.tsx`
  - `fe/src/modules/artisan/pages/ArtisanStudioPage.tsx`
  - `fe/src/modules/artisan/components/ArtisanQuickWizardModal.module.css`
- **Ước lượng**: M (3 files)

---

## Checkpoint 2: Artisan Studio Complete
- [ ] Nghệ nhân có thể đăng ký tác phẩm mới từ điện thoại di động trong vòng $< 2$ phút bằng giọng nói.
- [ ] Giao diện trực quan, chữ lớn, độ tương phản cao, không có lỗi runtime.

---

## Phase 3: Nâng cấp Trải nghiệm Khách hàng Đa giác quan

### Task 8: Xây dựng Component Trình Phát Âm Thanh Tự Sự (`ArtisanStoryAudioPlayer.tsx`)
- **Mô tả**: Widget phát âm thanh giọng nói nghệ nhân nhỏ gọn, thanh lịch trên nền Giấy Dó, có thanh sóng âm phát động (Waveform) và nút Play/Pause lớn.
- **Tiêu chí chấp nhận (AC)**:
  - Tự động dừng phát nếu người dùng chuyển tab hoặc mở video khác.
  - Hiển thị thời lượng và thanh tiến trình phát âm thanh mượt mà.
- **Xác minh (Verification)**:
  - Chạy `npm run check:types --prefix fe`
- **Phụ thuộc**: Task 4
- **Tập tin tác động (2 files)**:
  - `fe/src/components/ui/ArtisanStoryAudioPlayer.tsx`
  - `fe/src/components/ui/ArtisanStoryAudioPlayer.module.css`
- **Ước lượng**: S (2 files)

---

### Task 9: Tích hợp Đồng bộ Audio Player với `Heritage3DViewer` trên Trang Chi tiết Tác phẩm
- **Mô tả**: Tích hợp `ArtisanStoryAudioPlayer` vào màn hình chi tiết sản phẩm và hộ chiếu (`ProductDetailPage.tsx` và `PassportDetailPage.tsx`), đặt ngay dưới khung xoay 3D `Heritage3DViewer`.
- **Tiêu chí chấp nhận (AC)**:
  - Khách hàng có thể vừa xoay ngắm mô hình 3D vừa nghe nghệ nhân thuyết minh về tác phẩm mà không bị xung đột hiệu năng ($\text{FPS} \ge 30$).
  - Bố cục responsive hài hòa theo phong cách Neo-Heritage.
- **Xác minh (Verification)**:
  - Chạy `npm run build --prefix fe`
- **Phụ thuộc**: Task 8
- **Tập tin tác động (2 files)**:
  - `fe/src/modules/ecommerce/pages/ProductDetailPage.tsx`
  - `fe/src/modules/passport/pages/PassportDetailPage.tsx`
- **Ước lượng**: S (2 files)

---

## Checkpoint 3: Complete & Ready for Ship
- [ ] Toàn bộ luồng từ Nghệ nhân thu âm giọng nói đến Khách hàng xem 3D + nghe audio hoạt động thông suốt.
- [ ] Đạt chuẩn 100% về kiểm thử, bảo mật và hiệu năng.
