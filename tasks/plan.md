# Kế hoạch Thực thi: Chuẩn hóa Dữ liệu & Tư liệu Hình ảnh Di sản Văn hóa Việt Nam

> **Mã Module**: `heritage-media-data-alignment`  
> **Tài liệu đặc tả**: [SPEC.md](file:///d:/RND/SPEC.md)  
> **Mục tiêu**: Loại bỏ triệt để hiện tượng dữ liệu và hình ảnh không khớp nội dung, thực thi quy chuẩn `Media-Subject Strict Matching` (100% Authentic Vietnamese Heritage Media), xây dựng cơ chế Hybrid Media Fallback offline và Smart Upsert Database.

---

## 1. Quyết định Kiến trúc & Thiết kế Kỹ thuật

1. **Chiến lược Media Hybrid & Category-Aware Fallback (Frontend)**:
   * Lưu trữ bộ asset vector SVG tối ưu cho từng ngành nghề truyền thống (`GOM_SU`, `LUA_TO_TAM`, `DO_DONG`, `MOC_DIEU_KHAC`, `SON_MAI`, `MAY_TRE_DAN`, `NON_LA`, `TRANH_DAN_GIAN`, `MONUMENT_GIS`, `ARTISAN`) tại `fe/public/images/heritage/fallback/`.
   * Cập nhật từ điển `vietnamHeritageMedia.ts` loại bỏ hoàn toàn các link ảnh placeholder/Unsplash ngẫu nhiên, thay bằng ảnh tư liệu chụp thực tế tại Việt Nam (Wikimedia Commons Vietnam Heritage) và ảnh tĩnh local.
   * Nâng cấp component `<SmartImage />` bắt lỗi `onError` và tự động hiển thị asset fallback cục bộ tương ứng đúng với ngành nghề của sản phẩm/làng nghề.

2. **Chuẩn hóa Thực thể Độc lập (Entity Decoupling in Backend)**:
   * Chấm dứt tình trạng 1 nghệ nhân gốm sứ Bát Tràng làm ra tất cả các sản phẩm lụa, đồng, gỗ, tranh.
   * Khởi tạo tài khoản & hồ sơ nghệ nhân riêng biệt cho từng làng nghề đại diện:
     - Gốm Bát Tràng: Nghệ nhân Bùi Gia Gốm
     - Gốm Chu Đậu: Nghệ nhân Nguyễn Minh Chu
     - Lụa Vạn Phúc: Nghệ nhân Triệu Thị Lụa
     - Đúc đồng Đại Bái: Nghệ nhân Nguyễn Bá Đồng
     - Tranh dân gian Đông Hồ: Nghệ nhân Nguyễn Đăng Chế
     - Nón lá Chuông: Nghệ nhân Tạ Thu Hương
     - Mây tre đan Phú Vinh: Nghệ nhân Nguyễn Văn Trung
     - Sơn mài Hạ Thái: Nghệ nhân Đỗ Văn Thái
   * Tác phẩm gắn đúng nghệ nhân của làng nghề đó, kèm đúng video quy trình nghề thực tế.

3. **Cơ chế Tự phục hồi Dữ liệu (Smart Upsert Database Migration)**:
   * `DataInitializer.java` tra cứu các bản ghi theo định danh tự nhiên (`slug` của Làng nghề, `email` của Nghệ nhân, `skuCode` của Sản phẩm, `code` của Địa danh GIS).
   * Nếu bản ghi đã tồn tại trong DB cũ: Cập nhật đồng bộ các trường `imageUrl`, `videoUrl`, `artisanId`, `craftVillageId` mà không sinh bản ghi nhân bản (duplicate) và không yêu cầu drop database.

---

## 2. Lộ trình Phân rã Lát cắt Dọc (Vertical Dependency Slices)

```
[Phase 1: Frontend Media Assets & Fallback Engine]
  Task 1: Bộ SVG Fallback & Chuẩn hóa vietnamHeritageMedia.ts
     │
     ▼
  Task 2: Nâng cấp Category-Aware Smart Fallback trên <SmartImage />
     │
     ▼
  Task 3: Chuẩn hóa Ảnh & Tọa độ Địa danh Di tích trên Bản đồ GIS
     │
[Phase 2: Backend Smart Upsert & Data Realignment]
     ▼
  Task 4: Mở rộng Repository Tra cứu cho Smart Upsert Migration
     │
     ▼
  Task 5: Tái cấu trúc Nghệ nhân & Sản phẩm Làng nghề trong DataInitializer
     │
[Phase 3: Verification & Quality Assurance]
     ▼
  Task 6: Integration Test Kiểm tra Tính Nhất quán Dữ liệu Di sản
```

---

## 3. Quản trị Rủi ro (Risks & Mitigations)

| Rủi ro kỹ thuật | Mức độ | Giải pháp phòng ngừa & Giảm thiểu |
| :--- | :---: | :--- |
| Link ảnh Wikimedia bị mạng chặn hoặc tải chậm trên mobile | Cao | Cơ chế Smart Fallback trên thẻ `<SmartImage />` lập tức render SVG cục bộ ngay khi `onError`, không để trống khung ảnh. |
| Cơ sở dữ liệu cũ đang có khóa ngoại ràng buộc giữa `Order` hoặc `Passport` với `Product` cũ | Trung bình | Dùng Smart Upsert UPDATE trực tiếp trên bản ghi `Product` thay vì xóa và tạo lại ID mới, bảo toàn tuyệt đối khóa ngoại. |
| Sai lệch tọa độ GIS ngoài lãnh thổ Việt Nam | Thấp | Kiểm tra ràng buộc WGS84 bounding box Việt Nam: Vĩ độ $[8.5 .. 23.5]$, Kinh độ $[102.0 .. 110.0]$. |
