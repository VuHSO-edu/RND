# CONSTRAINTS: NỀN TẢNG SỐ HÓA DI SẢN VĂN HÓA & E-COMMERCE LÀNG NGHỀ

Last reviewed: 2026-10-22 by @system-architect
Project: Heritage Platform (Frontend: React 18 + TS + Three.js / @react-three/fiber | Backend: Java 21 Spring Boot 3.3.4 + PostgreSQL/PostGIS + MinIO)

---

## 1. The Floor (Bắt buộc tuân thủ tuyệt đối - Zero Tolerance)

Mọi thay đổi mã nguồn (pull request / commit / agent execution) đều phải vượt qua tầng Floor trước khi được chấp nhận:

- **Không sử dụng comment đàn áp lỗi:** Tuyệt đối cấm `@ts-ignore`, `@ts-nocheck`, `eslint-disable`, `@SuppressWarnings`, `# noqa`, `# type: ignore`.
- **Không stub dở dang:** Tuyệt đối cấm `throw new Error("Not implemented")`, `TODO: implement later` tại production code, hoặc empty `catch (Exception e) {}` nuốt ngoại lệ.
- **Không bỏ qua hoặc xóa test:** Cấm thêm `.skip()`, `@Disabled`, `@Ignore` hoặc xóa file test mà không có lý do được phê duyệt kèm commit message.
- **Không rò rỉ bí mật (Secrets):** Cấm commit API keys, mật khẩu MinIO, JWT secret, database credentials vào mã nguồn (bắt buộc dùng environment variable).
- **Tính bất biến của ràng buộc:** File `CONSTRAINTS.md` này tuyệt đối KHÔNG ĐƯỢC PHÉP bị hạ chuẩn (weaken/relax) chỉ để giúp một đoạn code lỗi vượt qua kiểm tra.

---

## 2. Ràng buộc Định lượng (Enforced with Numbers)

Tất cả chỉ số bên dưới bắt buộc có công cụ kiểm tra tự động chạy định kỳ trong vòng lặp phát triển và CI/CD:

| Tiêu chuẩn / Khía cạnh | Quy tắc & Ngưỡng định lượng | Công cụ kiểm tra (Checked by) | Tần suất chạy (Runs at) | Lý do & Ý nghĩa kỹ thuật |
| :--- | :--- | :--- | :--- | :--- |
| **TypeScript Strictness** | **100% Strict Type, 0 `any`** (`noImplicitAny: true`, `no-explicit-any: error`, không ép kiểu `as any` / `unknown as T`) | `cd fe && npx tsc --noEmit` | Mỗi lần chỉnh sửa, pre-commit | Đảm bảo tính toàn vẹn type-safety cho dữ liệu di sản phức tạp và state 3D. |
| **Three.js / 3D Canvas** | **100% Type-safe R3F**: Tất cả Mesh, Material, Loader phải có interface cụ thể (`GLTFResult`, `ThreeElements`), nén Draco bắt buộc. | `cd fe && npx tsc --noEmit` | Mỗi lần chỉnh sửa, build | Tránh WebGL crash / context loss do sai cấu trúc Object3D hoặc thiếu tham số Three.js. |
| **Backend Test Coverage** | **Coverage $\ge 80\%$** trên toàn bộ business services & controllers (`com.heritage.platform.modules.*`) | `cd be && mvn test jacoco:check` | Kết thúc tác vụ, CI | Đảm bảo logic nghiệp vụ (ví điện tử, hộ chiếu blockchain, đơn hàng ký quỹ) an toàn tuyệt đối. |
| **3D Model Upload (Size)** | **Dung lượng $\le 15\text{MB}$** cho mỗi tệp mô hình 3D (nén Draco) | `StorageServiceTest` & MinIO Validator | CI, API Runtime | Tối ưu hóa băng thông tải mạng di động 4G và hiệu năng render WebGL trên trình duyệt. |
| **3D Model Upload (Format)** | **Chỉ chấp nhận định dạng `.glb`, `.gltf`** kèm MIME type `model/gltf-binary`, `model/gltf+json` và kiểm tra Magic Byte GLB (`0x46546C67`) | `StorageServiceTest` & Magic Byte Inspector | CI, API Runtime | Ngăn chặn giả mạo extension, mã độc thực thi hoặc tệp nhị phân không tương thích Three.js. |
| **Image & Video Assets** | **Ảnh $\le 10\text{MB}$** (`.jpg`, `.png`, `.webp`, `.svg`), **Video $\le 100\text{MB}$** (`.mp4`, `.webm`, `.mov`). Client tự nén ảnh $\le 1.5\text{MB}$. | `StorageService` Validator + Canvas Compressor | Pre-upload, API Runtime | Bảo toàn tài nguyên lưu trữ MinIO S3 và tốc độ tải trang theo quy chuẩn Di sản. |
| **Tài chính & Ký quỹ** | **100% `BigDecimal`** cho tiền tệ; cấm `float/double`. Khóa chống race condition (Pessimistic/Optimistic lock). Xử lý triệt để chia cho 0. | `OrderAndEscrowServiceTest` + SpotBugs | CI, Unit test | Bảo vệ tính toàn vẹn giao dịch tài chính của nghệ nhân và khách mua hàng. |
| **Bảo mật & Quét bí mật** | **0 phát hiện rò rỉ bí mật**; 0 lỗ hổng nghiêm trọng (Critical/High). | `gitleaks detect --redact --no-banner` | Pre-commit, CI | Bảo vệ MinIO credentials, JWT Secret key và kết nối cơ sở dữ liệu PostgreSQL. |
| **Tọa độ Di sản (GIS)** | Vĩ độ $\in [-90..90]$, Kinh độ $\in [-180..180]$. Chặn anomaly di chuyển ($V > 900\text{ km/h}$ hoặc $D > 100\text{ km}$ trong $\Delta t < 5\text{ phút}$). | `AntiCounterfeitServiceTest` + JPA Validation | CI, API Runtime | Phát hiện tức thì các trường hợp quét QR/NFC giả mạo vị trí địa lý của Hộ chiếu di sản. |

---

## 3. Ràng buộc Kiến trúc & Nghiệp vụ Di sản (Heritage Domain Constraints)

### 3.1. Frontend (React 18 + TypeScript + Three.js)
1. **Phân tầng 3 lớp:**
   - `UI Component`: Chỉ phụ trách render và DOM events, không chứa direct API calls hay complex business logic.
   - `Zustand Store`: Quản lý client UI state; mutate state bất biến thông qua `immer`.
   - `TanStack Query (React Query)`: Quản lý server state, caching, refetching. Không gọi UI Action từ Service layer.
2. **Không hard-code tiếng Việt:** Bắt buộc sử dụng hook đa ngôn ngữ `translate('namespace:key', params)`.
3. **Thẩm mỹ Neo-Heritage:** Màu nền Giấy Dó `#FBF9F5` hoặc `#F0F2F5`, Font chữ Tahoma 13px, Label đen `#000000`, Input `#1677ff` hoặc `#1A365D`, CTA Đỏ Sơn Mài `#C53030`.
4. **Form & Data Grid:**
   - 2 nút bấm chuẩn: `"LƯU DỮ LIỆU"` và `"THOÁT"`. Tự động focus trường đầu tiên, tự động `trim()` khoảng trắng thừa.
   - Lưới hiển thị mặc định 10 bản ghi/trang, cột STT rộng 60px, cột Action rộng 130px, tìm kiếm debounce 500ms.
5. **Three.js (@react-three/fiber):**
   - Mọi Canvas 3D phải bọc trong `<Suspense fallback={<HeritageLoader />}>` và `<ErrorBoundary>`.
   - Bắt buộc tích hợp OrbitControls có giới hạn góc quay (`minPolarAngle`, `maxPolarAngle`) và khoảng cách phóng to/thu nhỏ (`minDistance`, `maxDistance`) để tránh mất góc nhìn hiện vật.
   - Hỗ trợ dispose tài nguyên hình học & vật liệu (`geometry.dispose()`, `material.dispose()`) khi unmount để tránh Memory Leak trên trình duyệt di động.

### 3.2. Backend (Spring Boot 3.3.4 + JPA + MinIO)
1. **Cấu trúc 3D Model API Endpoint & Validation:**
   - API upload: `POST /api/v1/storage/upload/model-3d` (hoặc `/api/v1/media/upload-model-3d`).
   - Request: `multipart/form-data` chứa `file` và metadata tùy chọn (`dracoCompressed: boolean`).
   - Validation Pipeline:
     1. Tệp không được rỗng (`file.isEmpty() == false`).
     2. Kích thước byte $\le 15 \times 1024 \times 1024$ bytes ($15\text{MB}$).
     3. Đuôi tệp thuộc danh sách cho phép: `.glb`, `.gltf`.
     4. Kiểm tra Header Magic Bytes:
        - Tệp `.glb`: 4 bytes đầu tiên phải là `0x46546C67` (chuỗi ASCII `"glTF"`).
        - Tệp `.gltf`: Phải phân tích cú pháp được dưới dạng cấu trúc JSON hợp lệ có trường `"asset": { "version": ... }`.
   - Response: `ApiResponse<FileUploadResponse>` trả về `fileUrl`, `objectKey`, `sizeBytes`, `formattedSize`, `contentType`.
2. **Tính bất biến Hộ chiếu (Passport Immutability):**
   - Mã băm xác thực: `verification_hash = SHA-256(artisan_id + product_id + created_at + salt)` đối chiếu trực tiếp với Merkle Root on-chain.
   - Ghi log audit quét QR/NFC xử lý bất đồng bộ (`@Async`) và kích hoạt cảnh báo anomaly tự động.
3. **Bảo toàn dữ liệu (Soft Delete):**
   - Danh mục, sản phẩm, nghệ nhân, làng nghề sử dụng xóa mềm (`is_deleted = true`, status = `'DELETED'`). Cấm xóa cứng trong database.

---

## 4. Chỉ số Đo lường & Giữ vững (Measured, Not Yet Enforced - Ratchets)

Các chỉ số đang được đo lường và cam kết không để thụt lùi:

| Chỉ số | Mức hiện tại (Baseline) | Xu hướng bắt buộc | Ghi chú |
| :--- | :--- | :--- | :--- |
| **Frontend Bundle Size (Main Chunk)** | $\le 450\text{ kB}$ (gzip) | Không được tăng | Dynamic import các module 3D Three.js và Leaflet |
| **Lighthouse Performance Score** | $\ge 85$ điểm | Phải giữ hoặc tăng | Tối ưu hóa Web Vitals (LCP $\le 2.5\text{s}$, CLS $\le 0.1$) |
| **Accessibility (WCAG 2.1 AA)** | 0 lỗi nghiêm trọng (Critical) | Phải giữ vững 0 lỗi | Đảm bảo độ tương phản màu và hỗ trợ nghệ nhân lớn tuổi |
| **API Response Time (P95)** | $\le 200\text{ms}$ cho API đọc | Không được vượt quá | Caching Redis & JPA `@EntityGraph` chống lỗi N+1 |

---

## 5. Danh sách Ngoại lệ (Exceptions Table)

Bất kỳ trường hợp ngoại lệ nào vi phạm tạm thời các ràng buộc trên phải được khai báo minh bạch, có người chịu trách nhiệm và ngày hết hạn cụ thể:

| ID | Quy tắc bị vi phạm | Đường dẫn tệp (Path) | Lý do chính đáng | Người sở hữu (Owner) | Hạn chót khắc phục (Expires) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| *Hiện tại chưa có ngoại lệ nào được phê duyệt. Mọi mã nguồn phải tuân thủ 100% các quy chuẩn trên.* | - | - | - | - | - |

---

## 6. Lệnh kiểm tra trong Vòng đời Phát triển (Lifecycle Commands)

Các lệnh chuẩn hóa tương ứng với các cột kiểm tra trong bảng ràng buộc:

```bash
# 1. Kiểm tra nhanh Frontend (Types & Strictness - không cho phép any)
cd fe && npx tsc --noEmit

# 2. Kiểm tra Backend Unit Test & Jacoco Coverage (Ngưỡng >= 80%)
cd be && mvn clean test jacoco:report jacoco:check

# 3. Kiểm tra riêng API Storage & Upload Model 3D
cd be && mvn test -Dtest=StorageControllerTest,MinioStorageServiceTest

# 4. Quét rò rỉ bí mật trước khi commit
gitleaks detect --redact --no-banner
```

---

## 7. Cơ chế Bảo vệ Ràng buộc (Guard the Bar)

Trước khi nghiệm thu bất kỳ pull request hoặc merge code nào, công cụ CI / Code Reviewer phải kiểm tra `git diff` để ngăn chặn các hành vi sau:
1. **Hạ thấp ngưỡng:** Sửa đổi tỷ lệ coverage Jacoco từ `0.80` xuống thấp hơn, hoặc tăng giới hạn kích thước model 3D mà không qua phê duyệt kiến trúc.
2. **Che giấu lỗi:** Thêm mới comment bỏ qua TypeScript hoặc ESLint.
3. **Làm suy yếu test:** Xóa assertion hoặc thêm `.skip()` vào các bài test hiện có.
4. **Ngoại lệ không phép:** Thêm dòng mới vào bảng Exceptions mà chưa có sự đồng thuận từ Tech Lead.
