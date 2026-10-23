# SPEC: CHUẨN HÓA DỮ LIỆU & TƯ LIỆU HÌNH ẢNH DI SẢN VĂN HÓA VIỆT NAM (100% AUTHENTIC VIETNAMESE HERITAGE MEDIA & DATA ALIGNMENT)

> **Mã Module**: `heritage-media-data-alignment`  
> **Phiên bản**: 2.0 (Phase 2 Specification - Aligned & Consolidated)  
> **Ngày lập**: 23/10/2026  
> **Tuân thủ quy chuẩn**: `AGENTS.md` (Mục 7 & 8), `CONSTRAINTS.md`, `RULE[user_global]`, Bảng màu Neo-Heritage  

---

## 1. MỤC TIÊU & BỐI CẢNH (OBJECTIVE)

### 1.1. Hiện trạng & Vấn đề tồn đọng:
Sau quá trình rà soát toàn diện hệ thống từ kết quả phỏng vấn Lead Architect, nền tảng số hóa di sản đang gặp phải sự bất nhất nghiêm trọng giữa dữ liệu ngữ nghĩa và hình ảnh/video thực tế:
1. **Lệch thực thể Nghệ nhân - Làng nghề (Artisan Misassignment)**: 
   Hệ thống dùng 1 nghệ nhân duy nhất ("Bùi Gia Gốm" - Nghệ nhân gốm Bát Tràng) làm chủ thể chế tác cho tất cả sản phẩm khác nhau, dẫn tới việc một nghệ nhân làm gốm ở Hà Nội lại đứng tên dệt lụa Vạn Phúc, đúc đồng Đại Bái Bắc Ninh và làm gốm Chu Đậu Hải Dương.
2. **Sai lệch Tư liệu Lịch sử & Danh lam trên Bản đồ GIS (GIS Landmarks Mismatch)**:
   Nhiều địa danh di tích trọng điểm dùng chung ảnh trùng lặp: Hồ Hoàn Kiếm hiển thị ảnh Khuê Văn Các; Di tích Nhà tù Hỏa Lò hiển thị ảnh Đoan Môn Hoàng Thành Thăng Long; Nhà Hát Lớn Hà Nội hiển thị ảnh Văn Miếu; Chợ Đồng Xuân hiển thị ảnh Cầu Long Biên; Nhà cổ Mã Mây hiển thị ảnh Chùa Một Cột.
3. **Ảnh sản phẩm không đúng chất liệu & Lạm dụng Unsplash đại trà**:
   Một số sản phẩm dùng chung một ảnh Unsplash (ảnh chế tác gỗ dùng chung cho cả Mộc Kim Bồng và Mộc Đồng Kỵ; ảnh đồ đồng dùng chung cho cả Chuông Thanh Oai, Đỉnh đồng Ngũ Xã và Trống đồng Đại Bái; Ấm trà tử sa dùng ảnh đồ đồng; Chân dung cụ già nghệ nhân gốm sứ lại trỏ vào file ảnh chiếc lọ lục bình).
4. **Video tư liệu sai quy trình nghề truyền thống**:
   Toàn bộ sản phẩm lụa tơ tằm, đồ đồng và gốm Chu Đậu đều gán cứng đường dẫn `/videos/quy-trinh-vuot-gom-bat-trang.mp4`.
5. **Nguy cơ phụ thuộc link ngoài (External Media Brittleness)**:
   Khi không có kết nối internet hoặc link Wikimedia/Unsplash bị đổi token/chặn CORS, ảnh trên giao diện bị vỡ (broken image) do thiếu bộ ảnh tĩnh cục bộ và cơ chế fallback phân cấp.

### 1.2. Mục tiêu giải pháp:
1. **100% Authentic Vietnamese Heritage Media**: Tái cấu trúc toàn diện kho media, đảm bảo tính bản địa xác thực tuyệt đối của văn hóa làng nghề truyền thống Việt Nam.
2. **Thực thi Nguyên tắc Khớp nghiêm ngặt (`Media-Subject Strict Matching`)**: 
   - Chủ đề - Địa danh - Danh mục phải đồng nhất 100%.
   - Mỗi làng nghề tiêu biểu sở hữu Nghệ nhân đại diện chân thực, đúng độ tuổi, đúng xưởng nghề.
   - Sản phẩm mang đúng chất liệu khai báo, gắn đúng nghệ nhân của làng nghề đó, kèm đúng video tư liệu thực tế (vuốt gốm, ươm tơ dệt lụa, gò đúc đồng, in tranh mộc bản, chằm nón lá...).
3. **Chiến lược Media Hybrid Độc lập (Local + Online Fallback)**:
   - Lưu trữ bộ ảnh tĩnh đại diện chất lượng cao tại thư mục `fe/public/images/heritage/{villages,artisans,products,monuments}/`.
   - Nâng cấp `<SmartImage />` tích hợp cơ chế `Category-aware Smart Fallback` tự động hiển thị ảnh chuẩn theo danh mục khi ảnh chính bị lỗi hoặc offline.
4. **Cơ chế Smart Upsert Migration trong Backend**:
   - `DataInitializer.java` tự động nhận diện và cập nhật đồng bộ các bản ghi theo `slug`, `skuCode` và `email` mà không tạo bản ghi rác và không yêu cầu lập trình viên phải drop database thủ công.

---

## 2. USER STORIES & TIÊU CHÍ CHẤP NHẬN (ACCEPTANCE CRITERIA)

### US-01: Khách khám phá Bản đồ Di sản GIS thấy đúng hình ảnh thực tế của từng địa danh
* **Là**: Người dùng / Du khách / Nhà nghiên cứu văn hóa.
* **Tôi muốn**: Khi bấm vào từng điểm di tích hoặc làng nghề trên bản đồ Leaflet GIS, popup và sidebar hiển thị đúng hình ảnh kiến trúc thực tế của chính địa danh đó.
* **Tiêu chí chấp nhận (AC)**:
  * Hồ Hoàn Kiếm: Hiển thị đúng ảnh Tháp Rùa / Đền Ngọc Sơn ven hồ.
  * Di tích Nhà tù Hỏa Lò: Hiển thị đúng ảnh cổng di tích Hỏa Lò thực tế (không phải Đoan Môn).
  * Nhà Hát Lớn Hà Nội: Hiển thị đúng ảnh kiến trúc Nhà Hát Lớn quảng trường Cách Mạng Tháng Tám.
  * Cột Cờ Hà Nội: Hiển thị đúng Kỳ Đài Hoàng Thành Thăng Long.
  * Chợ Đồng Xuân: Hiển thị đúng mặt tiền kiến trúc 5 vòm chợ Đồng Xuân.
  * Nhà Cổ Mã Mây: Hiển thị đúng không gian nhà ống truyền thống phố cổ Mã Mây.
  * Mỗi làng nghề (Bát Tràng, Vạn Phúc, Đại Bái, Đông Hồ, Chu Đậu, Chuông, Phú Vinh, Hạ Thái): Hiển thị đúng cảnh quan cổng làng hoặc xưởng chế tác đặc trưng của địa phương đó.

### US-02: Khách mua hàng E-commerce & Hộ chiếu số chiêm ngưỡng tác phẩm đúng chất liệu và nghệ nhân chính danh
* **Là**: Nhà sưu tầm tác phẩm thủ công.
* **Tôi muốn**: Xem trang danh mục và chi tiết tác phẩm với hình ảnh chuẩn xác theo chất liệu, đúng nghệ nhân đại diện của làng nghề tạo tác và xem video thực tế quy trình nghề đó.
* **Tiêu chí chấp nhận (AC)**:
  * Khăn Lụa Vân Tơ Tằm: Thuộc Làng Lụa Vạn Phúc, nghệ nhân là Nghệ nhân Lụa Vạn Phúc (nữ, xưởng dệt lụa bên bờ sông Nhuệ), video tư liệu là video ươm tơ dệt lụa Vạn Phúc.
  * Đỉnh Đồng Khảm Ngũ Sắc: Thuộc Làng Đúc Đồng Đại Bái, nghệ nhân là Nghệ nhân Đúc Đồng Đại Bái (nam, xưởng gò đúc khuôn đất), video tư liệu là video nấu đồng rót khuôn Đại Bái.
  * Tranh Dân Gian Đám Cưới Chuột: Thuộc Làng Tranh Đông Hồ, nghệ nhân là Nghệ nhân Tranh Đông Hồ, in mộc bản trên giấy điệp, video tư liệu là video quét điệp in tranh Đông Hồ.
  * Lục Bình Men Rạn & Bình Chu Đậu: Thuộc làng gốm tương ứng, ảnh phân giải cao thể hiện rõ vân men rạn hoặc men tro trấu độc bản.

### US-03: Trải nghiệm không gián đoạn (Zero Broken Images with Category Fallback)
* **Là**: Người dùng truy cập trong điều kiện mạng yếu hoặc offline.
* **Tôi muốn**: Khi một đường link ảnh Wikimedia/CDN gặp sự cố hoặc tải chậm, giao diện tự động hiển thị ảnh dự phòng chuẩn bản địa theo đúng ngành nghề mà không bị biểu tượng vỡ ảnh.
* **Tiêu chí chấp nhận (AC)**:
  * Component `<SmartImage />` nhận diện danh mục (`GOM_SU`, `LUA_TO_TAM`, `DO_DONG`, `MOC_DIEU_KHAC`, `SON_MAI`, `MAY_TRE_DAN`, `NON_LA`, `TRANH_DAN_GIAN`, `MONUMENT_GIS`, `ARTISAN`).
  * Khi kích hoạt sự kiện `onError`, tự động chuyển sang asset fallback nội bộ tương ứng trong `fe/public/images/heritage/...`.
  * Tuyệt đối không giật layout (layout shift) nhờ tỷ lệ khung hình cố định (aspect-ratio container).

### US-04: Khởi động hệ thống Backend tự động đồng bộ sạch (Smart Upsert)
* **Là**: Lập trình viên / DevOps triển khai hệ thống.
* **Tôi muốn**: Chạy ứng dụng Spring Boot mà không cần drop database cũ, toàn bộ dữ liệu làng nghề, nghệ nhân và tác phẩm tự động được cập nhật sang dữ liệu chuẩn.
* **Tiêu chí chấp nhận (AC)**:
  * `DataInitializer.java` sử dụng phương thức upsert dựa trên `slug` làng nghề, `email` tài khoản nghệ nhân và `skuCode` sản phẩm.
  * Không tạo ra bản ghi nhân bản (duplicate rows) nếu chạy nhiều lần liên tiếp.
  * Bảo toàn tính toàn vẹn khóa ngoại giữa `artisan_profiles`, `craft_villages`, `products` và `heritage_passports`.

---

## 3. MA TRẬN ĐỐI KHỚP NGHIÊM NGẶT (MEDIA-SUBJECT STRICT MATCHING MATRIX)

Hệ thống thiết lập ma trận liên kết thực thể chuẩn hóa như sau:

| Mã Danh mục | Làng nghề & Tỉnh thành | Nghệ nhân Tiêu biểu | Sản phẩm Đại diện | Video Quy trình Chế tác | Nguồn Ảnh Thực tế |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **GOM_SU** | Làng Gốm Bát Tràng (Hà Nội) | Nghệ nhân Ưu tú Bùi Gia Gốm (45 năm nghề) | Lục Bình Men Rạn Cổ - Cá Chép Vượt Vũ Môn (`BT-LBR-001`) | Vuốt gốm bàn xoay lò củi Bát Tràng | Cổng làng / Xưởng gốm Bát Tràng |
| **GOM_SU** | Làng Gốm Chu Đậu (Hải Dương) | Nghệ nhân Nguyễn Minh Chu (38 năm nghề) | Bình Tỳ Bà Men Tro Trấu Hoa Sen (`CD-BHL-002`) | Chế tác men tro trấu nếp cái hoa vàng Chu Đậu | Bảo tàng & Xưởng Gốm Chu Đậu |
| **LUA_TO_TAM** | Làng Lụa Vạn Phúc (Hà Nội) | Nghệ nhân Triệu Thị Lụa (40 năm nghề) | Khăn Lụa Vân Tơ Tằm Cổ Truyền (`VP-LTT-003`) | Khung cửi dệt lụa Vân tơ tằm Vạn Phúc | Phố lụa & Xưởng dệt Vạn Phúc ven sông Nhuệ |
| **DO_DONG** | Làng Đúc Đồng Đại Bái (Bắc Ninh) | Nghệ nhân Nguyễn Bá Đồng (42 năm nghề) | Đỉnh Đồng Đỏ Khảm Ngũ Sắc (`DB-DDK-004`) | Gò đúc đồng khảm tam khí ngũ sắc Đại Bái | Lò đúc đồng Đại Bái |
| **TRANH_DAN_GIAN**| Làng Tranh Đông Hồ (Bắc Ninh) | Nghệ nhân Nguyễn Đăng Chế (50 năm nghề) | Tranh Mộc Bản Đám Cưới Chuột (`DH-TDB-005`) | Quét điệp vỏ sò & in mộc bản tranh Đông Hồ | Nhà truyền thống tranh dân gian Đông Hồ |
| **NON_LA** | Làng Nón Lá Chuông (Hà Nội) | Nghệ nhân Tạ Thu Hương (35 năm nghề) | Nón Quai Thao 16 Vành Cung Đình (`NC-NQT-006`) | Chuốt vành chằm nón lá làng Chuông | Phiên chợ nón ven đê sông Đáy |
| **MAY_TRE_DAN** | Làng Mây Tre Đan Phú Vinh (Hà Nội) | Nghệ nhân Nguyễn Văn Trung (44 năm nghề) | Khay Trà Mây Nước Đan Hoa Cúc (`PV-MTD-007`) | Chẻ sợi mây như tơ & đan họa tiết Phú Vinh | Không gian xưởng mây tre Phú Vinh |
| **SON_MAI** | Làng Sơn Mài Hạ Thái (Hà Nội) | Nghệ nhân Đỗ Văn Thái (36 năm nghề) | Hộp Trà Sơn Mài Cẩn Trứng Dát Vàng (`HT-SMT-008`) | Mài sơn ta tự nhiên cẩn trứng Hạ Thái | Xưởng sơn son thếp vàng Hạ Thái |
| **MOC_DIEU_KHAC**| Làng Mộc Kim Bồng (Quảng Nam) | Nghệ nhân Huỳnh Kim Bồng (48 năm nghề) | Tượng Gỗ Bách Xanh Chạm Khắc Nổi (`KB-MGN-009`) | Chạm lộng đục mộng gỗ thủ công Kim Bồng | Bến thuyền làng mộc Kim Bồng Hội An |

---

## 4. MA TRẬN DANH LAM THẮNG CẢNH & DI TÍCH LỊCH SỬ GIS

| Mã Địa danh | Tên Di tích | Tọa độ WGS84 (Lat, Lng) | Mô tả Nhận diện Kiến trúc | Tư liệu Ảnh Bản quyền Tự do |
| :--- | :--- | :--- | :--- | :--- |
| `HOANG_THANH` | Hoàng Thành Thăng Long | 21.0366, 105.8402 | Cổng Đoan Môn cổ kính & thềm rồng Điện Kính Thiên | Wikimedia Commons: `Doan_Mon_-_Hoang_thanh_Thang_Long.jpg` |
| `VAN_MIEU` | Văn Miếu - Quốc Tử Giám | 21.0284, 105.8355 | Khuê Văn Các bằng gỗ lim & giếng Thiên Quang | Wikimedia Commons: `Khue_Van_Cac_Temple_of_Literature.jpg` |
| `CHUA_MOT_COT`| Chùa Một Cột (Diên Hựu) | 21.0358, 105.8335 | Đài sen nghìn năm dựng trên trụ đá đơn | Wikimedia Commons: `One_Pillar_Pagoda_Hanoi.jpg` |
| `CAU_LONG_BIEN`| Cầu Long Biên | 21.0435, 105.8562 | Khung dầm thép Eiffel bắc qua sông Hồng lịch sử | Wikimedia Commons: `Long_Bien_Bridge_Hanoi.jpg` |
| `HO_HOAN_KIEM` | Hồ Hoàn Kiếm & Đền Ngọc Sơn | 21.0287, 105.8523 | Cầu Thê Húc son đỏ, Tháp Rùa giữa hồ Gươm | Wikimedia Commons: `Turtle_Tower_Hoan_Kiem_Lake.jpg` |
| `COT_CO_HA_NOI`| Cột Cờ Hà Nội (Kỳ Đài) | 21.0325, 105.8398 | Kỳ đài bát giác 3 tầng cờ đỏ sao vàng tung bay | Wikimedia Commons: `Hanoi_Flag_Tower.jpg` |
| `NHA_HAT_LON` | Nhà Hát Lớn Hà Nội | 21.0245, 105.8575 | Kiến trúc Tân cổ điển Pháp tại Quảng trường 19/8 | Wikimedia Commons: `Hanoi_Opera_House.jpg` |
| `HOA_LO` | Di tích Lịch sử Nhà tù Hỏa Lò | 21.0253, 105.8465 | Cổng chính đá xám "Maison Centrale" phố Hỏa Lò | Wikimedia Commons: `Hoa_Lo_Prison_Gate.jpg` |
| `CHO_DONG_XUAN`| Chợ Đồng Xuân | 21.0382, 105.8497 | Mặt tiền 5 vòm tam giác đặc trưng phố cổ | Wikimedia Commons: `Dong_Xuan_Market_Hanoi.jpg` |
| `NHA_CO_MA_MAY`| Nhà Cổ 87 Mã Mây | 21.0361, 105.8528 | Không gian kiến trúc nhà phố cổ Hà Nội thế kỷ XIX | Wikimedia Commons: `87_Ma_May_Ancient_House.jpg` |

---

## 5. THIẾT KẾ CƠ SỞ DỮ LIỆU & QUAN HỆ THỰC THỂ (DATABASE SCHEMA)

```mermaid
erDiagram
    craft_villages ||--o{ artisan_profiles : "nurtures"
    craft_villages ||--o{ products : "origin_of"
    artisan_profiles ||--o{ products : "creates"
    products ||--o| heritage_passports : "certified_by"
    craft_villages ||--o{ map_locations : "represents_on_gis"

    craft_villages {
        uuid id PK
        varchar name
        varchar slug UK
        varchar craft_type
        varchar region
        varchar province
        text historical_summary
        int founding_year_estimate
        float latitude
        float longitude
        geometry coordinates "Point, 4326 PostGIS"
        varchar cover_image_url
        varchar documentary_video_url
        boolean is_deleted
    }

    artisan_profiles {
        uuid id PK
        uuid user_id FK
        uuid craft_village_id FK
        varchar title "Nghệ nhân Nhân dân / Nghệ nhân Ưu tú"
        text bio
        text philosophy
        int experience_years
        varchar avatar_image_url
        varchar workshop_address
        geometry workshop_location "Point, 4326 PostGIS"
        varchar verification_status
        boolean is_deleted
    }

    products {
        uuid id PK
        uuid artisan_id FK
        uuid craft_village_id FK
        varchar sku_code UK
        varchar name
        varchar slug UK
        int category_id
        varchar material_type
        text description
        text material_info
        decimal price "BigDecimal"
        varchar image_url
        varchar creation_process_video_url
        geometry workshop_location "Point, 4326 PostGIS"
        varchar status
        boolean is_deleted
    }

    heritage_passports {
        uuid id PK
        uuid product_id FK
        varchar passport_code UK
        varchar serial_number UK
        varchar crafting_video_url
        text artisan_story_quote
        varchar verification_hash
        varchar blockchain_tx_hash
        varchar status
        boolean is_deleted
    }

    map_locations {
        uuid id PK
        varchar code UK
        varchar name
        varchar category "CRAFT_VILLAGE, HISTORICAL_MONUMENT"
        geometry coordinates "Point, 4326 PostGIS"
        varchar image_url
        varchar thumbnail_url
        text description
    }
```

---

## 6. DANH MỤC API ENDPOINTS CHUẨN `ApiResponse<T>`

Tất cả endpoint trả về đúng cấu trúc tiêu chuẩn:
```json
{
  "code": 200,
  "message": "BHTT",
  "data": { ... },
  "timestamp": "2026-10-23T10:00:00Z"
}
```

### 6.1. `GET /api/v1/public/craft-villages`
* **Mô tả**: Lấy danh sách các làng nghề di sản truyền thống kèm ảnh cổng làng/phong cảnh, tọa độ WGS84, nghệ nhân tiêu biểu và video tư liệu.
* **Query Params**: `region`, `craftType`, `page`, `size`.
* **Response**: `ApiResponse<Page<CraftVillageResponse>>`.

### 6.2. `GET /api/v1/public/craft-villages/{slug}`
* **Mô tả**: Chi tiết làng nghề gồm lịch sử hình thành, tọa độ GIS, danh sách nghệ nhân thành viên và danh mục sản phẩm của làng.

### 6.3. `GET /api/v1/public/artisans/{id}`
* **Mô tả**: Chi tiết hồ sơ nghệ nhân, chân dung đời thực trong xưởng nghề, địa chỉ xưởng và toàn bộ tác phẩm do nghệ nhân tạo tác.

### 6.4. `GET /api/v1/public/products/{id}`
* **Mô tả**: Chi tiết tác phẩm thủ công gồm ảnh phân giải cao, video quy trình chế tác, thông số chất liệu và liên kết Hộ chiếu di sản số.

### 6.5. `GET /api/v1/public/map/locations`
* **Mô tả**: Toàn bộ điểm di tích lịch sử và làng nghề phục vụ bản đồ Leaflet GIS, kèm GeoJSON coordinates, thumbnail và phân loại nhóm.

### 6.6. `POST /api/v1/admin/data/sync-media`
* **Mô tả**: Dành riêng cho Quản trị viên (`ROLE_SUPER_ADMIN`, `ROLE_ADMIN`) kích hoạt kiểm tra tính toàn vẹn media, quét dead-links và đồng bộ assets.

---

## 7. CẤU TRÚC THƯ MỤC ASSETS CỤC BỘ (LOCAL HYBRID MEDIA)

```
fe/public/images/heritage/
├── fallback/
│   ├── fallback-gom-su.svg
│   ├── fallback-lua-to-tam.svg
│   ├── fallback-do-dong.svg
│   ├── fallback-moc-dieu-khac.svg
│   ├── fallback-son-mai.svg
│   ├── fallback-may-tre-dan.svg
│   ├── fallback-non-la.svg
│   ├── fallback-tranh-dan-gian.svg
│   └── fallback-monument.svg
├── villages/
│   ├── bat-trang-village.webp
│   ├── van-phuc-village.webp
│   ├── dai-bai-village.webp
│   ├── dong-ho-village.webp
│   └── chu-dau-village.webp
├── artisans/
│   ├── artisan-bui-gia-gom.webp
│   ├── artisan-trieu-thi-lua.webp
│   ├── artisan-nguyen-ba-dong.webp
│   └── artisan-nguyen-dang-che.webp
└── monuments/
    ├── ho-hoan-kiem.webp
    ├── hoa-lo-prison.webp
    ├── cot-co-ha-noi.webp
    └── nha-hat-lon.webp
```

---

## 8. XỬ LÝ CÁC TÌNH HUỐNG BIÊN (EDGE CASES)

1. **Mất kết nối mạng / Link CDN Wikimedia bị chặn hoặc chậm:**
   - Component `<SmartImage />` bắt lỗi qua event `onError` của thẻ `<img>`.
   - Lập tức chuyển sang đường dẫn fallback nội bộ SVG chuẩn theo danh mục `getHeritageFallbackByCategory(category)`.
   - Ghi nhận trạng thái `hasError = true` trong state cục bộ để tránh render loop.
2. **Cơ sở dữ liệu đã tồn tại bản ghi cũ (Database Drift):**
   - Trong `DataInitializer.java`, sử dụng cơ chế `Smart Upsert`:
     - Với `CraftVillage`: tra cứu `findBySlug(slug)`. Nếu có, cập nhật `coverImageUrl`, `documentaryVideoUrl`, `latitude`, `longitude`. Nếu chưa có, tạo mới.
     - Với `User` & `ArtisanProfile`: tra cứu `findByEmail(email)`. Nếu có, cập nhật `title`, `bio`, `craftVillage`. Nếu chưa có, tạo mới tài khoản và hồ sơ nghệ nhân riêng của làng đó.
     - Với `Product`: tra cứu `findBySkuCode(skuCode)`. Nếu có, cập nhật `imageUrl`, `creationProcessVideoUrl`, `artisan`, `craftVillage`. Nếu chưa có, tạo mới.
   - Nhờ đó, ứng dụng tự động lành dữ liệu (self-healing data) ngay khi khởi động mà không cần xóa database.
3. **Sản phẩm hoặc di tích bị null ảnh / chuỗi rỗng:**
   - Hệ thống tự động kiểm tra `StringUtils.hasText(imageUrl)`. Nếu rỗng, tự động điền URL fallback chuẩn của ngành nghề đó ngay tại tầng DTO response.
4. **Tọa độ ngoài biên giới Việt Nam:**
   - Kiểm tra ràng buộc tọa độ: Vĩ độ $\in [8.5 .. 23.5]$, Kinh độ $\in [102.0 .. 110.0]$. Báo lỗi hoặc tự động hiệu chỉnh nếu nằm ngoài lãnh thổ Việt Nam.

---

## 9. RÀNG BUỘC KỸ THUẬT & HIỆU NĂNG

| Tiêu chuẩn kỹ thuật | Ngưỡng định lượng | Biện pháp bảo đảm |
| :--- | :--- | :--- |
| **Dung lượng ảnh hiển thị** | $\le 1.5\text{MB}$ / ảnh | Định dạng WebP nén tối ưu, nạp ảnh qua CDN hoặc asset local. |
| **Thời gian phản hồi API GIS** | $< 100\text{ms}$ cho 100 điểm | Chỉ mục không gian PostGIS GiST trên cột `coordinates` và `workshop_location`. |
| **Thời gian nạp giao diện LCP** | $< 1.8\text{s}$ trên kết nối 4G | Sử dụng thuộc tính `loading="lazy"` cho ảnh ngoài khung nhìn (off-screen) và `decoding="async"`. |
| **Tránh N+1 Query JPA** | Duy nhất 1 câu SQL JOIN | Sử dụng `@EntityGraph(attributePaths = {"artisan", "craftVillage"})` trên `ProductRepository`. |
| **Tiêu chuẩn Giao diện & BHTT** | Title thông báo `"BHTT"` | Typography Tahoma 13px, Nền Giấy Dó `#FBF9F5`, Nút "LƯU DỮ LIỆU" và "THOÁT". |

---

## 10. TIÊU CHÍ HOÀN THÀNH & VERIFICATION (SUCCESS CRITERIA)

1. **Khớp nối 100% Thực thể**:
   - Mỗi sản phẩm hiển thị trên Catalog và Hộ chiếu số đều thuộc về đúng Nghệ nhân của đúng Làng nghề đó.
   - Không còn tình trạng một nghệ nhân gốm sứ Bát Tràng làm ra lụa Vạn Phúc hoặc đúc đồng Đại Bái.
2. **Khớp nối 100% Ảnh Di tích GIS**:
   - Tất cả 10 địa danh lịch sử trên bản đồ Hà Nội hiển thị đúng ảnh nhận diện kiến trúc đặc trưng của chính di tích đó.
3. **Độ ổn định hình ảnh (Zero Broken Images)**:
   - Ngắt kết nối mạng hoặc cố tình đưa link ảnh hỏng, toàn bộ danh mục hiển thị đồng nhất các thẻ hình ảnh di sản Việt Nam với màu sắc hài hòa Neo-Heritage.
4. **Kiểm thử Tự động (Automated Verification)**:
   - Backend: Toàn bộ Unit Test và Integration Test kiểm tra `DataInitializer` và các Repository, Service chạy đạt **100% GREEN** (`mvn test`).
   - Frontend: Kiểm tra kiểu TypeScript không có bất kỳ lỗi nào (`npm run check:types --prefix fe`).
