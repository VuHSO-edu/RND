# Kế hoạch Thực thi: Cải thiện Trải nghiệm Người dùng - Nghệ nhân Studio & Di sản Tiếp cận

## 1. Tổng quan (Overview)
Kế hoạch triển khai kỹ thuật nhằm cải thiện triệt để trải nghiệm cho đối tượng người dùng cốt lõi: **Nghệ nhân truyền thống lớn tuổi** và **Khách mua hàng di sản**. Thay thế các biểu mẫu phức tạp bằng Quy trình 3 bước một chạm (3-Step Touch Wizard), tích hợp nhập liệu giọng nói (Voice-to-Text), lưu trữ audio lời tự sự trên MinIO, và nâng cấp trang chi tiết sản phẩm thành trải nghiệm đa giác quan (Xoay 3D + Kính lúp 400% + Nghe audio giọng nói nghệ nhân).

## 2. Quyết định Kiến trúc (Architecture Decisions)
* **Voice-to-Text Hybrid Architecture**: Phía frontend sử dụng Web Speech API trên trình duyệt để phản hồi thời gian thực tức thì khi nghệ nhân nói. Đồng thời, ghi lại audio blob gửi về backend `POST /api/v1/media/transcribe-voice` lưu trữ trên MinIO bucket `heritage-media/voices/` để phục vụ trải nghiệm nghe âm thanh cho khách hàng.
* **Spatial & Profile Inheritance**: Tự động kế thừa tọa độ xưởng `workshop_location` từ `artisan_profiles` nếu nghệ nhân không chỉ định, loại bỏ hoàn toàn việc bắt nghệ nhân phải tương tác với bản đồ phức tạp.
* **Accessibility-First UI Standards**: Tuân thủ chuẩn WCAG AAA với nút bấm cảm ứng lớn $\ge 48\text{px}$ (Micro $\ge 56\text{px}$), font chữ Tahoma $\ge 15\text{px}$, độ tương phản cao trên nền Giấy Dó `#FBF9F5`.

---

## 3. Lộ trình Triển khai theo Lát cắt Dọc (Vertical Slices & Checkpoints)

### Phase 1: Mở rộng Hạ tầng Backend & API Voice/Studio
* [ ] **Task 1**: Mở rộng Database Entity `Product` (bổ sung cột `artisan_voice_audio_url`, `workshop_location`, `submission_mode`).
* [ ] **Task 2**: Triển khai DTO & API Đăng ký Nhanh Sản phẩm `POST /api/v1/artisans/products/quick-submit`.
* [ ] **Task 3**: Triển khai API Lưu trữ & Bóc băng Giọng nói `POST /api/v1/media/transcribe-voice`.
* [ ] **Task 4**: Triển khai API Trải nghiệm Di sản Đa giác quan `GET /api/v1/public/products/{id}/story-experience`.
* **Checkpoint 1 (Backend Services Ready)**: 100% Unit test & Integration test cho API Artisan Studio pass sạch.

### Phase 2: Nâng cấp Frontend Studio Nghệ nhân (Elderly-Friendly UI)
* [ ] **Task 5**: Xây dựng Hook `useVoiceRecorder` (Ghi âm, Web Speech API và quản lý audio blob).
* [ ] **Task 6**: Xây dựng Component Nút Ghi Âm Cảm Ứng Lớn (`ArtisanVoiceButton`).
* [ ] **Task 7**: Xây dựng Modal Wizard 3 Bước Đăng Ký Hiện Vật (`ArtisanQuickWizardModal`).
* **Checkpoint 2 (Artisan Studio Complete)**: Nghệ nhân có thể đăng ký tác phẩm mới bằng giọng nói trong $< 2$ phút trên mobile.

### Phase 3: Nâng cấp Trải nghiệm Khách hàng Đa giác quan
* [ ] **Task 8**: Xây dựng Component Trình Phát Âm Thanh Tự Sự (`ArtisanStoryAudioPlayer`).
* [ ] **Task 9**: Tích hợp Đồng bộ Audio Player với `Heritage3DViewer` trên trang Chi tiết Tác phẩm.
* **Checkpoint 3 (Final Verification & Acceptance)**: Kiểm thử toàn bộ luồng End-to-End từ giọng nói nghệ nhân đến giao diện khách hàng.

---

## 4. Quản trị Rủi ro (Risks & Mitigations)

| Rủi ro | Mức độ | Biện pháp giảm thiểu |
| :--- | :---: | :--- |
| Môi trường xưởng thủ công ồn ào (tiếng búa, đục) làm giảm độ chính xác nhận diện giọng nói | Trung bình | Luôn lưu file audio gốc; cho phép nghệ nhân hoặc Quản lý làng xem lại và bấm sửa văn bản trước khi gửi duyệt. |
| Trình duyệt cũ không hỗ trợ Web Speech API | Thấp | Fallback sang gửi file âm thanh ghi âm thông qua MediaRecorder API lên backend xử lý. |
| Nghệ nhân quên cấp quyền Micro trên điện thoại | Trung bình | Hiển thị hướng dẫn hình ảnh trực quan một chạm để bật quyền microphone. |
