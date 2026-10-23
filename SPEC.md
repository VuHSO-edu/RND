# SPEC: CẢI THIỆN TRẢI NGHIỆM NGƯỜI DÙNG - NGHỆ NHÂN STUDIO & DI SẢN TIẾP CẬN (ACCESSIBLE ARTISAN STUDIO & HERITAGE EXPERIENCE)

> **Mã Module**: `artisan-studio-accessibility`  
> **Phiên bản**: 1.0 (Phase 1 Specification)  
> **Ngày lập**: 22/10/2026  
> **Tuân thủ quy chuẩn**: `AGENTS.md`, `CONSTRAINTS.md`, `RULE[user_global]`, Neo-Heritage Guidelines  

---

## 1. MỤC TIÊU & BỐI CẢNH (OBJECTIVE)

### Bối cảnh & Vấn đề thực tế:
Phần lớn nghệ nhân tinh hoa tại các làng nghề truyền thống Việt Nam (Bát Tràng, Vạn Phúc, Đại Bái, Đồng Xâm, Kim Bồng...) đều từ độ tuổi trung niên đến cao tuổi (50 - 75 tuổi), làm việc trong môi trường xưởng thủ công (bụi đất gốm, mạt cưa, tiếng đe búa) và mắt kém. Việc bắt nghệ nhân phải ngồi máy tính gõ bàn phím, điền các biểu mẫu form hành chính phức tạp nhiều trường dữ liệu, hoặc tự thao tác dựng file 3D là **rào cản lớn nhất khiến họ không thể số hóa tác phẩm của mình**.

### Mục tiêu giải pháp:
Tái cấu trúc toàn bộ không gian làm việc số **Artisan Studio** và giao diện tra cứu dành cho người dùng theo định hướng **Accessibility First (Tiếp cận tối đa & Giảm tải nhận thức)**:
1. **Nhập liệu bằng Giọng nói (Voice-to-Text)**: Tích hợp ghi âm tự sự câu chuyện nghề và thuật toán Speech-to-Text để tự động điền câu chuyện chế tác, nguồn gốc nguyên liệu.
2. **Quy trình 3 bước một chạm (3-Step Touch Wizard)**: Thay thế form dài bằng Wizard 3 bước: `1. Chụp ảnh xưởng & Nói câu chuyện` $\to$ `2. Chọn làng nghề & Đặt giá` $\to$ `3. Hoàn tất & Gửi làng nghề thẩm định`.
3. **Giao diện thân thiện người lớn tuổi (Elderly-Friendly UI)**: Nút bấm lớn $\ge 48\text{px}$, cỡ chữ tiêu đề $\ge 18\text{px}$, nhãn trường $\ge 15\text{px}$, độ tương phản cao đạt chuẩn WCAG AAA trên nền Giấy Dó `#FBF9F5`.
4. **Trình diễn Di sản Đa giác quan cho Khách mua hàng**: Kết hợp xoay 3D trực quan, kính lúp soi vi mô men rạn/vân gỗ 400% (`ArtworkMagnifier`) và phát audio lời tự sự giọng nói ấm áp của chính nghệ nhân.

---

## 2. USER STORIES & TIÊU CHÍ CHẤP NHẬN (ACCEPTANCE CRITERIA)

### US-01: Nghệ nhân khai báo tác phẩm bằng giọng nói (Voice-Assisted Creation)
* **Là**: Nghệ nhân làng nghề truyền thống.
* **Tôi muốn**: Bấm nút ghi âm và nói về câu chuyện chế tác món đồ của mình thay vì phải gõ bàn phím.
* **Tiêu chí chấp nhận (AC)**:
  * Nút micro ghi âm nổi bật, đường kính $\ge 56\text{px}$, có hiệu ứng sóng âm rõ ràng khi đang thu âm.
  * Hỗ trợ Web Speech API trên trình duyệt di động hoặc gửi file âm thanh (.wav/.m4a) lên endpoint `POST /api/v1/media/transcribe-voice` trả về văn bản tiếng Việt chính xác.
  * Tự động điền văn bản nhận diện được vào trường `artisan_story`.

### US-02: Quy trình đăng ký sản phẩm di sản 3 bước đơn giản (Streamlined Wizard)
* **Là**: Nghệ nhân.
* **Tôi muốn**: Đăng ký một tác phẩm chỉ qua 3 bước chạm đơn giản trên điện thoại di động.
* **Tiêu chí chấp nhận (AC)**:
  * Bước 1: Chụp ảnh hiện vật từ camera (tự động nén tại client $\le 1.5\text{MB}$) + Ghi âm câu chuyện nghề.
  * Bước 2: Nhập tên tác phẩm, chọn loại chất liệu (Gốm sứ, Lụa, Mộc, Đồng...) và nhập giá bán (`BigDecimal`).
  * Bước 3: Xem lại thẻ di sản mô phỏng và nhấn nút "GỬI LÀNG NGHỀ THẨM ĐỊNH".
  * Không có bất kỳ thuật ngữ kỹ thuật phức tạp nào (như polygon, hash, mesh, Merkle root).

### US-03: Ban Quản Lý Làng hỗ trợ chuẩn hóa Hộ chiếu & Gắn Model 3D
* **Là**: Cán bộ Quản lý Làng Nghề (Village Admin).
* **Tôi muốn**: Nhận hồ sơ đăng ký từ nghệ nhân, kiểm định chất lượng thực tế, đính kèm file 3D (.glb Draco $\le 15\text{MB}$) và cấp mã Hộ chiếu số.
* **Tiêu chí chấp nhận (AC)**:
  * Village Admin duyệt hồ sơ trên cổng quản trị, có thể chỉnh sửa lỗi chính tả cho nghệ nhân nếu cần.
  * Upload file 3D đã tối ưu hoặc chọn mô hình mẫu chuẩn của làng nghề.
  * Cấp phát Hộ chiếu số và sinh tem QR in ấn.

### US-04: Khách mua hàng nghe giọng nói tự sự & ngắm hiện vật đa giác quan
* **Là**: Nhà sưu tầm / Khách mua hàng.
* **Tôi muốn**: Khi quét mã QR hoặc xem trang chi tiết tác phẩm, có thể vừa xoay 3D vừa bấm nghe lời chia sẻ chân thực từ nghệ nhân tạo tác.
* **Tiêu chí chấp nhận (AC)**:
  * Trình phát Audio mini đồng bộ với khung xem 3D hoặc kính lúp soi chi tiết 400%.
  * Giọng đọc/âm thanh rõ nét, thời gian tải $< 1\text{ giây}$.

---

## 3. THIẾT KẾ CƠ SỞ DỮ LIỆU & POSTGIS (DATABASE SCHEMA)

Mở rộng bảng `products` và liên kết với bảng `artisan_profiles`, `heritage_passports` để lưu trữ tư liệu âm thanh giọng nói và metadata tiếp cận:

```mermaid
erDiagram
    artisan_profiles ||--o{ products : creates
    craft_villages ||--o{ products : verifies
    products ||--o| heritage_passports : certifies

    artisan_profiles {
        uuid id PK
        uuid user_id FK
        varchar full_name
        varchar title "Nghệ nhân Nhân dân / Nghệ nhân Ưu tú"
        text biography
        varchar voice_intro_audio_url "URL lời chào âm thanh"
        int years_of_experience
        boolean is_deleted
    }

    products {
        uuid id PK
        uuid artisan_id FK
        uuid craft_village_id FK
        varchar name
        varchar material_type
        text artisan_story "Văn bản bóc băng từ giọng nói"
        varchar artisan_voice_audio_url "File âm thanh gốc của nghệ nhân"
        varchar model_3d_url "MinIO Presigned GLB <= 15MB"
        varchar high_res_image_url
        geometry workshop_location "Point, 4326 PostGIS"
        decimal price "100% BigDecimal"
        varchar status "DRAFT, PENDING_VILLAGE_REVIEW, APPROVED, PUBLISHED"
        boolean is_deleted
    }

    heritage_passports {
        uuid id PK
        varchar serial_number UK
        uuid product_id FK
        varchar verification_hash
        varchar status
        int scan_count
    }
```

### DDL SQL Cập Nhật:
```sql
-- Bổ sung trường âm thanh lời tự sự nghệ nhân vào bảng products
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS artisan_voice_audio_url VARCHAR(500),
ADD COLUMN IF NOT EXISTS workshop_location GEOMETRY(Point, 4326),
ADD COLUMN IF NOT EXISTS submission_mode VARCHAR(20) DEFAULT 'VOICE_ASSISTED';

-- Tạo chỉ mục không gian cho vị trí xưởng chế tác của sản phẩm
CREATE INDEX IF NOT EXISTS idx_products_workshop_location 
ON products USING GIST (workshop_location);
```

---

## 4. DANH MỤC API ENDPOINTS

Tất cả endpoint trả về cấu trúc chuẩn `ApiResponse<T>`:

### 4.1. `POST /api/v1/media/transcribe-voice`
* **Mô tả**: Tiếp nhận file âm thanh thu âm từ thiết bị của nghệ nhân, trích xuất văn bản tiếng Việt tự động.
* **Quyền hạn**: Authenticated (`ROLE_ARTISAN`).
* **Request**: Multipart Form Data (`file: audio/wav, audio/m4a, audio/webm <= 10MB`).
* **Response 200**:
```json
{
  "code": 200,
  "message": "BHTT",
  "data": {
    "transcript": "Chiếc bình hút lộc này tôi vuốt tay trên bàn xoay truyền thống trong ba ngày, sử dụng bài men rạn tam thái cổ từ thế kỷ mười bảy của cha ông để lại.",
    "audioUrl": "http://localhost:9000/heritage-media/voices/artisan_audio_uuid.mp3",
    "durationSeconds": 14.5
  },
  "timestamp": "2026-10-22T17:00:00Z"
}
```

### 4.2. `POST /api/v1/artisans/products/quick-submit`
* **Mô tả**: Endpoint dành cho Wizard 3 bước tiếp cận tối giản của nghệ nhân.
* **Quyền hạn**: Authenticated (`ROLE_ARTISAN`).
* **Request Body**:
```json
{
  "name": "Bình hút lộc Men rạn Hoàng gia",
  "categoryId": 1,
  "materialType": "CERAMIC",
  "price": 12500000.00,
  "artisanStory": "Chiếc bình hút lộc này tôi vuốt tay trên bàn xoay...",
  "artisanVoiceAudioUrl": "http://localhost:9000/heritage-media/voices/artisan_audio_uuid.mp3",
  "imageUrl": "http://localhost:9000/heritage-media/images/pottery_hero.webp",
  "latitude": 20.9781,
  "longitude": 105.9125
}
```
* **Response 201**: Trả về thông tin sản phẩm ở trạng thái `PENDING_VILLAGE_REVIEW`.

### 4.3. `GET /api/v1/public/products/{id}/story-experience`
* **Mô tả**: API công khai cho khách mua hàng trải nghiệm đa giác quan (Story, Audio, 3D, Magnifier).
* **Quyền hạn**: Public.
* **Response 200**:
```json
{
  "code": 200,
  "message": "BHTT",
  "data": {
    "id": 101,
    "name": "Bình hút lộc Men rạn Hoàng gia",
    "artisanName": "Trần Văn Độ",
    "artisanTitle": "Nghệ nhân Nhân dân",
    "artisanStory": "Chiếc bình hút lộc này...",
    "voiceAudioUrl": "http://localhost:9000/heritage-media/voices/artisan_audio_uuid.mp3",
    "model3dUrl": "http://localhost:9000/heritage-models/models-3d/binh_ran.glb?token=...",
    "highResImageUrl": "http://localhost:9000/heritage-media/images/pottery_4k.webp",
    "villageName": "Làng gốm Bát Tràng"
  }
}
```

---

## 5. RÀNG BUỘC KỸ THUẬT & TRẢI NGHIỆM TIẾP CẬN (ACCESSIBILITY CONSTRAINTS)

| Tiêu chuẩn kỹ thuật | Ngưỡng định lượng | Biện pháp bảo đảm |
| :--- | :--- | :--- |
| **Kích thước Touch Target** | Tối thiểu **$48 \times 48\text{px}$** (Nút Micro $\ge 56\text{px}$) | Chống chạm nhầm cho ngón tay người lớn tuổi hoặc thợ có vết chai. |
| **Kích thước Phông chữ** | Tiêu đề $\ge 18\text{px}$, Nội dung $\ge 15\text{px}$ | Font Tahoma sắc nét, không dùng font mảnh dưới 13px. |
| **Độ tương phản (Contrast)** | Đạt chuẩn **WCAG 2.1 AAA ($\ge 7:1$)** | Nhãn trường chữ đen đậm `#000000` trên nền Giấy Dó `#FBF9F5`. |
| **Độ dài file âm thanh thu âm** | Tối đa **3 phút (Audio $\le 10\text{MB}$)** | Giới hạn thời lượng tự sự để tiết kiệm tài nguyên lưu trữ và tối ưu độ chú ý của khách mua. |
| **Thời gian nén ảnh Client** | Hoàn tất trong $< 800\text{ms}$ | Client tự động nén Canvas trước khi upload để tiết kiệm mạng 4G xưởng nghề. |

---

## 6. XỬ LÝ CÁC TÌNH HUỐNG BIÊN (EDGE CASES)

1. **Nghệ nhân nói giọng địa phương / Môi trường xưởng ồn ào (tiếng búa, cưa đục):**
   * Nếu bộ chuyển đổi giọng nói không tự tin (Confidence Score $< 0.6$), hệ thống vẫn lưu file âm thanh gốc và điền thông báo: *"Đã lưu âm thanh giọng nói của bác. Quản lý làng sẽ hỗ trợ chuẩn hóa văn bản trước khi xuất xưởng"*.
2. **Mất kết nối mạng khi đang ghi âm:**
   * Sử dụng IndexedDB lưu tạm audio blob trên trình duyệt, tự động gửi lại khi có mạng trở lại (Offline-first sync).
3. **Nghệ nhân không rành bản đồ để chọn tọa độ:**
   * Tự động lấy tọa độ xưởng đã đăng ký trong hồ sơ nghệ nhân (`artisan_profiles.workshop_location`), không bắt nghệ nhân phải chọn bản đồ phức tạp.

---

## 7. TIÊU CHÍ HOÀN THÀNH (SUCCESS CRITERIA)

1. Một nghệ nhân trên 60 tuổi có thể hoàn thành việc đăng ký 1 tác phẩm mới từ điện thoại thông minh trong **dưới 2 phút** mà không cần người khác trợ giúp gõ văn bản.
2. Tốc độ nhận diện giọng nói và phản hồi văn bản trong vòng $< 2\text{ giây}$.
3. Khách hàng trên trang tra cứu có thể đồng thời xoay mô hình 3D và nghe lời chia sẻ bằng âm thanh mà không bị giật khung hình ($\text{FPS} \ge 30$).

---

## 8. CÂU HỎI MỞ (OPEN QUESTIONS)

1. **Xử lý Chuyển đổi Giọng nói (Speech-to-Text)**: Trong giai đoạn 1, hệ thống nên sử dụng Web Speech API miễn phí tích hợp sẵn trên trình duyệt Android/iOS, hay gọi qua API chuyên biệt tiếng Việt (như FPT.AI / Viettel AI Speech / OpenAI Whisper)?
2. **Kênh phê duyệt của Làng nghề**: Khi nghệ nhân gửi tác phẩm lên, có cần gửi một tin nhắn Zalo ZNS tự động kèm nút bấm "Duyệt nhanh" tới Quản lý Làng nghề để đẩy nhanh tiến độ không?
