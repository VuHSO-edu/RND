# KẾ HOẠCH SỬA ĐỔI & NÂNG CẤP TOÀN DIỆN DỰ ÁN DISAN360 (MASTER REFACTORING PLAN)

> **Dự án:** Nền Tảng Số Hóa Di Sản Văn Hóa & E-Commerce Làng Nghề Việt Nam (DiSan360)  
> **Phiên bản kế hoạch:** v3.0 — Chấn chỉnh UI/UX, Chuẩn hóa Tư liệu Việt Nam, Gỡ bỏ 3D AI Giả lập, Hoàn thiện Chức năng & Tái cấu trúc Phân quyền (RBAC)  
> **Ngày lập:** 20/10/2026  

---

## MỤC LỤC
1. [VẤN ĐỀ 1: KHẮC PHỤC GIAO DIỆN "GIỐNG AI" & ĐỊNH HÌNH THẨM MỸ ĐÔNG DƯƠNG ĐƯƠNG ĐẠI](#1-vấn-đề-1-khắc-phục-giao-diện-giống-ai--định-hình-thẩm-mỹ-đông-dương-đương-đại)
2. [VẤN ĐỀ 2: CHUẨN HÓA BẰNG THƯ VIỆN UI CÓ SẴN (ANT DESIGN 5 + PRO COMPONENTS + RADIX)](#2-vấn-đề-2-chuẩn-hóa-bằng-thư-viện-ui-có-sẵn-ant-design-5--pro-components--radix)
3. [VẤN ĐỀ 3: BỘ QUY TẮC (RULE) & ĐỐI SOÁT THAY THẾ 100% ẢNH, VIDEO NGOẠI LAI / SAI CHỦ ĐỀ](#3-vấn-đề-3-bộ-quy-tắc-rule--đối-soát-thay-thế-100-ảnh-video-ngoại-lai--sai-chủ-đề)
4. [VẤN ĐỀ 4: GỠ BỎ HOÀN TOÀN CHỨC NĂNG CHUYỂN ĐỔI HÌNH ẢNH 3D (AI 2D-TO-3D)](#4-vấn-đề-4-gỡ-bỏ-hoàn-toàn-chức-năng-chuyển-đổi-hình-ảnh-3d-ai-2d-to-3d)
5. [VẤN ĐỀ 5: TÁI PHÁT TRIỂN TOÀN DIỆN HỆ THỐNG PHÂN QUYỀN (RBAC & BẢO MẬT)](#5-vấn-đề-5-tái-phát-triển-toàn-diện-hệ-thống-phân-quyền-rbac--bảo-mật)
6. [VẤN ĐỀ 6: HOÀN THIỆN TRIỆT ĐỂ CÁC CHỨC NĂNG CÒN DANG DỞ / MOCK](#6-vấn-đề-6-hoàn-thiện-triệt-để-các-chức-năng-còn-dang-dở--mock)
7. [LỘ TRÌNH THỰC THI & CHECKLIST NGHIỆM THU](#7-lộ-trình-thực-thi--checklist-nghiệm-thu)

---

## 1. VẤN ĐỀ 1: KHẮC PHỤC GIAO DIỆN "GIỐNG AI" & ĐỊNH HÌNH THẨM MỸ ĐÔNG DƯƠNG ĐƯƠNG ĐẠI

### 1.1. Chẩn đoán 6 nguyên nhân khiến UI hiện tại bị đánh giá "Giống AI tạo"
Qua rà soát toàn bộ 65 tệp mã nguồn trong `fe/src/`, giao diện hiện tại mắc phải 6 đặc trưng điển hình của "AI-generated template":

| STT | Triệu chứng "AI Look" trong mã nguồn hiện tại | Tệp tin & Dòng code điển hình | Hệ quả tới cảm nhận người dùng |
| :---: | :--- | :--- | :--- |
| **1** | **Lạm dụng Gradient lòe loẹt kiểu SaaS / Crypto** (`indigo-600`, `violet-600`, `teal-600`, `cyan-600`, `purple-900`) chồng chéo với màu Đỏ Sơn Mài | • `VillageDashboardPage.tsx` (dòng 443, 712)<br>• `BatchManagementModal.tsx` (dòng 163)<br>• `ProductCatalogPage.tsx` (dòng 142) | Mất đi vẻ trầm mặc, sang trọng của di sản văn hóa; nhìn giống web quảng cáo công nghệ giá rẻ. |
| **2** | **Mưa Icon `<Sparkles />` và Emoji trong từng nút bấm, nhãn, tiêu đề** (`🏺`, `🧣`, `🪵`, `🪙`, `✨`, `🎙️`, `📦`, `📷`, `💰`, `✏️`, `📍`, `✌️`, `⛓️`) | • `HeritageMuseumLandingPage.tsx`<br>• `ArtisanStudioPage.tsx`<br>• `HeritageMapPage.tsx`<br>• `ProductCatalogPage.tsx` | Emoji hiển thị lệch lạc giữa Windows/macOS/iOS, tạo cảm giác nghiệp dư như văn bản do ChatGPT sinh tự động. |
| **3** | **Bo góc quá đà (`rounded-3xl`, `rounded-full`) kèm hiệu ứng nhấp nháy `animate-ping` / `animate-pulse` vô tội vạ** | • Toàn bộ card ở `/`, `/shop`, `/community`, `/passport`<br>• Chấm nhấp nháy trên Header, Badge, Bản đồ | Làm rối mắt, thiếu sự đĩnh đạc của một cổng thông tin bảo tàng & thương mại di sản quốc gia. |
| **4** | **Các khối "Buzzword AI giả lập" không có giá trị thực** | • Khối *"AI Search • Độ khớp 98%"* (`ProductCatalogPage.tsx` dòng 140–255)<br>• Khối *"12/12 Node Consensus • Zero Carbon Heritage"* (`SuperAdminVillagesPage.tsx` dòng 447) | Người dùng nhận ra ngay là thông số "chém gió" do AI bịa ra, làm giảm độ tin cậy của hệ thống thật. |
| **5** | **Xung đột Typography giữa các màn hình** | • Trang chủ dùng `Playfair Display` + `Plus Jakarta Sans`<br>• Trang Làng nghề & Bản đồ lại gán cứng `style={{ fontFamily: 'Tahoma' }}` và nút `#1677ff` | Giao diện bị đứt gãy thị giác khi chuyển từ tab Khám Phá sang tab Bản Đồ hoặc Quản Lý Làng. |
| **6** | **Trộn lẫn khẩu hiệu Tiếng Anh – Tiếng Việt kiểu máy móc** | • `"Every Craft Has A Story."` (`HeritageMuseumLandingPage.tsx`:166)<br>• `"CURATED FOR YOU • GỢI Ý BỞI AI DI SẢN"` | Thiếu bản sắc tiếng Việt chuẩn mực; vi phạm nguyên tắc đa ngôn ngữ `i18n`. |

---

### 1.2. Giải pháp Nâng cấp Thẩm mỹ: Phong cách "Đông Dương Đương Đại" (Indochine Editorial & Craftsmanship)
Thay thế hoàn toàn lối thiết kế "AI SaaS" bằng ngôn ngữ thiết kế **Bảo tàng Mỹ thuật Đông Dương & Không gian Thủ công Tinh tuyển**:

1. **Hệ thống Màu sắc Tinh giản & Có chiều sâu (Strict Heritage Palette):**
   * **Nền chính (Canvas):** Giấy Dó tự nhiên `#FBF9F5` (với lớp vân sợi giấy cực mịn 3% opacity) cho không gian trưng bày; Xám đá cuội nhạt `#F4F3EF` cho các màn hình quản trị dữ liệu.
   * **Màu chủ đạo (Primary Brand):** Đỏ Sơn Mài trầm `#8B1E1E` (chỉ dùng cho nút CTA chính, con dấu triện xác thực và điểm nhấn quan trọng).
   * **Màu thứ cấp (Secondary Accent):** Xanh Men Lam cổ `#1A365D` (dùng cho liên kết, tiêu đề phụ, trạng thái thông tin, chữ nhập liệu trong form).
   * **Màu kim loại quý (Metallic Trim):** Vàng Đồng Cổ `#B7791F` / `#C5A059` (dùng cho đường kẻ viền mảnh `1px`, khung chứng nhận Hộ chiếu di sản).
   * **Màu trạng thái nghiệp vụ:** Xanh Ngọc Bích `#2C7A7B` (Đã xác thực / Đã giải ngân), Vàng Hổ Phách `#D97706` (Đang ký quỹ / Chờ duyệt), Đỏ Chu Sa `#C53030` (Cảnh báo giả mạo / Thu hồi).
   * **Xóa bỏ 100%** các dải gradient tím-xanh (`indigo-violet`, `emerald-cyan`) trên toàn dự án.

2. **Quy chuẩn Khung viền, Bo góc & Bố cục (Architectural Framing):**
   * Thay thế `rounded-3xl` (24px) bằng bo góc chuẩn mực **`rounded-lg` (8px)** cho toàn bộ Modal, Card, Form, Table.
   * Sử dụng đường kẻ viền mảnh sắc nét (`1px solid #E5DEC9`) kết hợp họa tiết góc khung Á Đông tinh tế cho thẻ Hộ chiếu và Chứng thư số, thay vì đổ bóng mờ `shadow-2xl` tràn lan.
   * Loại bỏ hoàn toàn Emoji trong văn bản giao diện; sử dụng 100% icon nét mảnh đồng bộ từ `lucide-react` (`strokeWidth={1.75}`) và `@ant-design/icons`.

3. **Điểm nhấn Thị giác Độc bản (Signature UI Elements):**
   * **Con dấu Triện Đỏ (Vietnamese Red Seal Stamp):** Mỗi tác phẩm đã cấp Hộ chiếu có biểu tượng con dấu triện vuông khắc chữ *"Bảo Chứng Di Sản Việt"* đặt góc ảnh.
   * **Thẻ Hồ sơ Nghệ nhân dạng Thẻ Bài Làng Nghề:** Hiển thị rõ Danh hiệu (Nghệ nhân Nhân dân / Nghệ nhân Ưu tú / Nghệ nhân Làng nghề), Năm tuổi nghề, Làng nghề trực thuộc và chữ ký số.
   * **Dòng thời gian Chế tác (Provenance Timeline):** Thiết kế theo trục dọc chuẩn biên niên sử với thông tin nhiệt độ nung, nguyên liệu, người thẩm định và mã băm SHA-256 rõ ràng.

---

## 2. VẤN ĐỀ 2: CHUẨN HÓA BẰNG THƯ VIỆN UI CÓ SẴN (ANT DESIGN 5 + PRO COMPONENTS + RADIX)

### 2.1. Hiện trạng thiếu nhất quán
* Hiện tại dự án tự viết rời rạc các component (`Button.tsx`, `Input.tsx`, `HeritageModal.tsx`) và dựng bảng (table), phân trang, form, tabs, drawer hoàn toàn thủ công bằng thẻ `<div>` và `<table className="...">`.
* Điều này dẫn đến:
  * Mỗi trang có một kiểu bảng, một kiểu thanh tìm kiếm, một kiểu modal khác nhau.
  * Người dùng khó nắm bắt quy luật thao tác (thiếu Breadcrumb, thiếu Empty State chuẩn, thiếu Tooltip giải thích thuật ngữ như *Ký quỹ Escrow*, *Merkle Root*, *Mã cào kích hoạt*).

### 2.2. Giải pháp tích hợp Thư viện UI Chuẩn hóa & Tường minh
1. **Cài đặt và cấu hình `antd` (v5.x) + `@ant-design/pro-components` + `@ant-design/icons`:**
   * Thiết lập `ConfigProvider` tại `main.tsx` với `viVN` locale và bộ Design Token tùy biến theo chủ đề Đông Dương:
     ```ts
     token: {
       colorPrimary: '#8B1E1E',       // Đỏ Sơn Mài
       colorInfo: '#1A365D',          // Xanh Men Lam
       colorSuccess: '#2C7A7B',       // Xanh Ngọc Celadon
       colorWarning: '#B7791F',       // Vàng Đồng Cổ
       colorError: '#C53030',         // Đỏ Chu Sa
       borderRadius: 8,               // Chuẩn bo góc 8px toàn hệ thống
       colorBgLayout: '#FBF9F5',      // Nền Giấy Dó
     }
     ```
2. **Xây dựng tầng Wrapper thống nhất tại `fe/src/components/ui/` (tuân thủ Global Rules):**
   * **`HeritagePageHeader` (bọc `PageContainer` / `Breadcrumb` + `Statistic`):** Đặt ở đầu mọi tab giúp người dùng vừa vào trang là hiểu ngay: *(1) Mình đang ở đâu, (2) Trang này dùng để làm gì, (3) Các con số thống kê chính là gì, (4) Nút hành động chính nằm ở đâu*.
   * **`HeritageProTable` (bọc `ProTable` / `Table` của Ant Design):**
     * Tự động hỗ trợ phân trang 10 bản ghi/trang, cột STT `60px`, cột Thao tác `130px` dùng icon thẳng hàng kèm `Tooltip`.
     * Tích hợp sẵn cài đặt ẩn/hiện cột, kéo giãn độ rộng cột, căn lề chuẩn (Chuỗi căn trái, Số/Tiền tệ căn phải, Ngày tháng `dd/mm/yyyy` căn giữa).
     * Tích hợp sẵn `focusRowByTableAction` và `clearFocusedRow`.
   * **`HeritageModalForm` (bọc `Modal` / `Drawer` chuẩn Ant Design):**
     * Header cố định chiều cao `56px`, bo góc `8px`, tiêu đề cảnh báo hệ thống thống nhất `"BHTT"`.
     * Tự động kiểm tra `isDirty` khi nhấn `"THOÁT"` hoặc phím `Esc` để hỏi xác nhận: *"Dữ liệu đã bị thay đổi. Bạn có muốn thoát không?"*.
     * Tự động focus vào trường đầu tiên khi mở form và tự động `trim()` khoảng trắng khi lưu.
   * **`HeritageStepGuide` (bọc `Steps` + `Popover` hướng dẫn trực quan):**
     * Hiển thị thanh quy trình từng bước ngay trên giao diện cho các luồng phức tạp (như *Quy trình 4 bước Ký quỹ An toàn*, *Quy trình 3 bước Kích hoạt Hộ chiếu Chính chủ*, *Quy trình Duyệt lô xuất xưởng*) để bất kỳ người dùng mới nào nhìn vào cũng hiểu ngay lập tức.

---

## 3. VẤN ĐỀ 3: BỘ QUY TẮC (RULE) & ĐỐI SOÁT THAY THẾ 100% ẢNH, VIDEO NGOẠI LAI / SAI CHỦ ĐỀ

### 3.1. Bộ Quy Tắc Bắt Buộc về Tư liệu Hình ảnh & Video Di sản Việt Nam
*(Đã được cập nhật trực tiếp vào mục 7 của tệp [`AGENTS.md`](file:///d:/RND/AGENTS.md) và [`GEMINI.md`](file:///d:/RND/GEMINI.md))*:

> **[RULE-MEDIA-VN] QUY CHUẨN TƯ LIỆU HÌNH ẢNH & VIDEO DI SẢN VIỆT NAM:**
> 1. **Cấm tuyệt đối tài nguyên ngoại lai / sai lệch chủ đề:** Nghiêm cấm sử dụng ảnh chân dung người nước ngoài cho nghệ nhân Việt Nam; cấm dùng ảnh kiến trúc/nội thất phương Tây; cấm dùng ảnh đồ uống (cà phê Latte), túi xách thời trang công nghiệp, ghế sofa hiện đại cho làng nghề truyền thống Việt Nam.
> 2. **Cấm tuyệt đối video giải trí / nhạc nước ngoài:** Nghiêm cấm dùng link YouTube bài hát nước ngoài (như `dQw4w9WgXcQ`) làm video quy trình chế tác. Video bắt buộc phải là tư liệu thực tế về làng nghề Việt Nam hoặc lưu trữ trên MinIO S3 nội bộ.
> 3. **Nguyên tắc Khớp Chính Xác 1-1 (`Strict Domain Matching`):**
>    * *Địa danh / Di tích:* Ảnh Hoàng thành Thăng Long, Văn Miếu, Chùa Một Cột, Cột cờ Hà Nội, Đền Ngọc Sơn, Cầu Long Biên... phải là ảnh chụp thực tế đúng địa danh đó tại Việt Nam.
>    * *Làng nghề & Sản phẩm:* Gốm Bát Tràng / Chu Đậu / Bàu Trúc / Lái Thiêu $\to$ ảnh gốm Việt; Lụa Vạn Phúc $\to$ ảnh khung cửi / lụa tơ tằm Việt; Nón Chuông / Nón Huế $\to$ ảnh nón lá Việt Nam; Đúc đồng Ngũ Xã / Đại Bái $\to$ ảnh đồ đồng truyền thống Việt; Mộc Kim Bồng $\to$ ảnh chạm khắc gỗ truyền thống.
> 4. **Kho tư liệu chuẩn nội bộ (`/images/vietnam-heritage/`):** Toàn bộ ảnh nền, ảnh làng nghề, ảnh di tích, ảnh nghệ nhân và sản phẩm mặc định phải được lưu trữ và kiểm duyệt trong thư mục tĩnh của dự án (`/images/vietnam-heritage/...`) kết hợp nguồn ảnh di sản Việt Nam từ Wikimedia Commons (Giấy phép CC-BY-SA chụp tại Việt Nam), có cơ chế `SmartImage` fallback theo đúng từng danh mục nghề.

---

### 3.2. Bảng Kiểm Toán Chi Tiết Toàn Bộ Ảnh & Video Sai Chủ Đề Cần Thay Thế Ngay

#### A. Danh sách Video sai chủ đề (Đang dùng nhạc Rick Astley `dQw4w9WgXcQ`)
| STT | Vị trí File & Dòng | Giá trị hiện tại (Sai) | Phương án Thay thế Chuẩn Di sản Việt Nam |
| :---: | :--- | :--- | :--- |
| 1 | `be/.../DataInitializer.java` (Dòng 331, 576) | `https://www.youtube.com/embed/dQw4w9WgXcQ` | Phim tư liệu chế tác gốm Bát Tràng thực tế (hoặc video MP4 nội bộ `/videos/quy-trinh-vuot-gom-bat-trang.mp4` phục vụ trình chiếu ổn định 100% không phụ thuộc mạng ngoài). |
| 2 | `fe/src/services/heritageApi.ts` (Dòng 466, 483) | `https://www.youtube.com/embed/dQw4w9WgXcQ` | Đồng bộ về video tư liệu làng nghề Việt Nam chuẩn. |
| 3 | `fe/src/modules/passport/pages/PassportDetailPage.tsx` (Dòng 325) | Fallback về `dQw4w9WgXcQ` | Hiển thị trình phát video tư liệu làng nghề Việt Nam hoặc ẩn khung video nếu lô hàng chưa đính kèm phim tư liệu (không bao giờ phát video giả). |
| 4 | `fe/src/modules/artisan/components/CreatePassportWizardModal.tsx` (Dòng 29) | Khởi tạo state bằng `dQw4w9WgXcQ` | Để trống `""` (placeholder hướng dẫn nghệ nhân tải video thực tế từ xưởng lên MinIO). |

#### B. Danh sách Hình ảnh Sai lệch / Ngoại lai trong `fe/` và `be/`
| STT | Đối tượng hiển thị | Vị trí File & Dòng | Ảnh hiện tại đang dùng (Bất cập) | Ảnh Thay thế Chuẩn Việt Nam |
| :---: | :--- | :--- | :--- | :--- |
| 1 | **Nghệ nhân Bùi Hoài Nam** (Lão nghệ nhân gốm 45 năm kinh nghiệm) | `fe/.../HeritageMuseumLandingPage.tsx` (Dòng 75) | `photo-1544717305-2782549b5136` — **Ảnh phụ nữ trẻ cầm sách!** | Ảnh nghệ nhân cao tuổi Việt Nam bên bàn xoay gốm truyền thống (`/images/vietnam-heritage/artisans/nghe-nhan-gom-bat-trang.jpg`). |
| 2 | **Nghệ nhân Đỗ Thị Kim** (Nghệ nhân dệt lụa Vạn Phúc) | `fe/.../HeritageMuseumLandingPage.tsx` (Dòng 84) | `photo-1573496359142-b8d87734a5a2` — **Ảnh nữ doanh nhân phương Tây mặc vest!** | Ảnh nghệ nhân dệt lụa truyền thống Việt Nam bên khung cửi tơ tằm (`/images/vietnam-heritage/artisans/nghe-nhan-lua-van-phuc.jpg`). |
| 3 | **Nghệ nhân Nguyễn Văn Thao** (Nghệ nhân đúc đồng Ngũ Xã) | `fe/.../HeritageMuseumLandingPage.tsx` (Dòng 93) | `photo-1507003211169-0a1dd7228f2d` — **Ảnh chân dung thanh niên phương Tây!** | Ảnh nghệ nhân chạm khắc/đúc đồng truyền thống Việt Nam (`/images/vietnam-heritage/artisans/nghe-nhan-duc-dong.jpg`). |
| 4 | **Làng Nón Lá Chuông**, **Nón Bài Thơ**, **Cột cờ Hà Nội [DS004]**, **Đền Ngọc Sơn [DS005]** | • `be/.../DataInitializer.java` (Dòng 159, 399, 409, 490)<br>• `fe/.../HeritageMapPage.tsx` (Dòng 104, 280, 336, 420)<br>• `fe/.../heritageApi.ts` (Dòng 348) | `photo-1509042239860-f550ce710b93` — **Ảnh ly cà phê Latte Art trên bàn gỗ!** | • Nón Chuông / Nón Huế: Ảnh nón lá truyền thống Việt Nam (`/images/vietnam-heritage/crafts/non-la-chuong.jpg`).<br>• Cột cờ Hà Nội: Ảnh thật Kỳ đài Hà Nội (`/images/vietnam-heritage/landmarks/cot-co-ha-noi.jpg`).<br>• Đền Ngọc Sơn: Ảnh thật Cầu Thê Húc - Đền Ngọc Sơn (`/images/vietnam-heritage/landmarks/den-ngoc-son.jpg`). |
| 5 | **Làng Lụa Vạn Phúc [DS012]** & **Khăn Choàng Lụa Tơ Tằm** | • `be/.../DataInitializer.java` (Dòng 147, 480)<br>• `fe/.../HeritageMapPage.tsx` (Dòng 56)<br>• `fe/.../HeritageMuseumLandingPage.tsx` (Dòng 44, 134)<br>• `fe/.../ProductCatalogPage.tsx` (Dòng 66)<br>• `fe/.../heritageApi.ts` (Dòng 233) | • `photo-1618221195710-dd6b41faaea6` — **Ảnh phòng khách sofa Bắc Âu!**<br>• `photo-1584917865442-de89df76afd3` — **Ảnh túi xách da phương Tây!** | Ảnh thật dải lụa tơ tằm & không gian Làng lụa Vạn Phúc Hà Đông (`/images/vietnam-heritage/villages/lang-lua-van-phuc.jpg` & `/images/vietnam-heritage/products/khan-lua-van-phuc.jpg`). |
| 6 | **Làng Mộc Kim Bồng** & **Tượng Gỗ Phù Điêu Lân Mẫu** | • `fe/.../HeritageMuseumLandingPage.tsx` (Dòng 62)<br>• `fe/.../HeritageMapPage.tsx` (Dòng 128)<br>• `fe/.../heritageApi.ts` (Dòng 371) | • `photo-1610701596007-11502861dcfa` (Ảnh ấm gốm cho làng mộc!)<br>• `photo-1538688525198-9b88f6f53126` (**Ảnh ghế sofa nệm hiện đại!**) | Ảnh thật điêu khắc gỗ truyền thống Làng Mộc Kim Bồng - Hội An (`/images/vietnam-heritage/villages/lang-moc-kim-bong.jpg` & `/images/vietnam-heritage/products/phu-dieu-go-kim-bong.jpg`). |
| 7 | **20 Điểm Di Tích Văn Hóa Lịch Sử Việt Nam (DS001 – DS020)** (Hoàng Thành Thăng Long, Văn Miếu, Chùa Một Cột, Hỏa Lò, Nhà hát Lớn, Cầu Long Biên, Chợ Đồng Xuân, Nhà cổ Mã Mây, Ca Trù, Múa rối nước, Đền Gióng...) | • `be/.../DataInitializer.java` (Dòng 360–565)<br>• `fe/.../HeritageMapPage.tsx` (Dòng 215–505) | Dùng lặp đi lặp lại ảnh bát gốm phương Tây, ảnh nội thất nhà Tây, ảnh nhân vật hoạt hình Nhật Bản (cho Múa rối nước dòng 540!) | Bộ 20 ảnh chụp thực tế đúng từng di tích lịch sử Việt Nam (Wikimedia Commons Vietnam Heritage / `/images/vietnam-heritage/landmarks/ds001..ds020.jpg`). |
| 8 | **Không gian trưng bày AR (`ARViewerModal.tsx`)** | `fe/src/components/enhancements/ARViewerModal.tsx` (Dòng 71) | `photo-1600585154340-be6161a56a0c` — **Ảnh ngoại thất biệt thự hồ bơi phương Tây!** | Ảnh nội thất phòng khách gỗ truyền thống / không gian trà đạo Việt Nam (`/images/vietnam-heritage/interiors/khong-gian-tra-viet.jpg`). |

---

## 4. VẤN ĐỀ 4: GỠ BỎ HOÀN TOÀN CHỨC NĂNG CHUYỂN ĐỔI HÌNH ẢNH 3D (AI 2D-TO-3D)

Do việc tái tạo mô hình 3D từ ảnh 2D (Photogrammetry / AI Depth-to-3D Mesh) đòi hỏi pipeline xử lý bằng Python trên máy chủ GPU chuyên dụng (không phù hợp chạy giả lập trên Spring Boot hay WebGL client), kế hoạch sẽ **xóa bỏ triệt để 100% các thành phần chuyển đổi ảnh 3D giả lập**:

### 4.1. Các tệp và thành phần cần XÓA BỎ ở Backend (`d:\RND\be`)
1. **Xóa toàn bộ package `com.heritage.platform.modules.ai3d`:**
   * Xóa `be/src/main/java/com/heritage/platform/modules/ai3d/controller/Ai3dController.java` (`POST /api/v1/public/ai-3d/generate`, `GET /api/v1/public/ai-3d/task/{taskId}`).
   * Xóa `be/src/main/java/com/heritage/platform/modules/ai3d/service/Ai3dGenerationService.java`.
   * Xóa `be/src/main/java/com/heritage/platform/modules/ai3d/service/Ai3dAsyncWorker.java` (đang chạy `Thread.sleep` giả lập và trả về `Astronaut.glb`).
   * Xóa `be/src/main/java/com/heritage/platform/modules/ai3d/dto/Ai3dGenerateRequest.java` và `Ai3dTaskResponse.java`.
2. **Dọn dẹp các trường `model3dUrl` không còn sử dụng trong luồng tạo sản phẩm:**
   * Giữ cấu trúc bảng an toàn nhưng gỡ bỏ yêu cầu nhập/sinh `model3dUrl` trong DTO & UI.

### 4.2. Các tệp và thành phần cần XÓA BỎ / CẬP NHẬT ở Frontend (`d:\RND\fe`)
1. **Xóa các tệp 3D Conversion & Viewer giả lập:**
   * Xóa `fe/src/services/ai3dService.ts`.
   * Xóa `fe/src/components/3d/DepthParallaxViewer.tsx` (chứa nút *"Tạo 3D Bằng AI (Depth Anything V2)"* giả lập bằng `setInterval`).
   * Xóa `fe/src/components/3d/ModelViewer3D.tsx` và `fe/src/components/enhancements/ARViewerModal.tsx`.
   * Xóa file ảnh bản đồ chiều sâu giả lập `fe/public/images/luc-binh-depth-map.jpg`.
   * Gỡ bỏ script CDN `@google/model-viewer` trong `fe/index.html` và gỡ dependency `three` / `@types/three` khỏi `fe/package.json` giúp giảm hơn **600KB** kích thước gói bundle!
2. **Cập nhật các trang đang nhúng khung 3D:**
   * **`HeritageMuseumLandingPage.tsx` (Hero Section):** Thay khung 3D bằng **Bộ trưng bày Hiện vật Độ phân giải Siêu cao (High-Resolution Heritage Showcase)** tích hợp Kính lúp soi chi tiết men rạn (`ArtworkMagnifier`) và Thẻ thông tin Bảo chứng Blockchain trực quan.
   * **`ProductDetailPage.tsx` (Chi tiết tác phẩm):** Thay thanh chuyển đổi 3 chế độ (`Chuyển Động 3D` / `Xem mô hình 3D` / `Soi Chi Tiết Men`) bằng **Thư viện Ảnh Đa Góc Độ (Multi-Angle Gallery) + Chế độ Kính Lúp Soi Vi Mô 400% (`ArtworkMagnifier`) + Trình phát Video Tư liệu Chế tác tại Xưởng**.
   * **`DigitalPassport3DModal.tsx`:** Đổi tên và tinh chỉnh thành `DigitalPassportBookModal.tsx` (Hộ chiếu Di sản Điện tử dạng mở trang truyền thống sang trọng, không gắn mác 3D giả lập).

---

## 5. VẤN ĐỀ 5: TÁI PHÁT TRIỂN TOÀN DIỆN HỆ THỐNG PHÂN QUYỀN (RBAC & BẢO MẬT)

### 5.1. Tổng hợp 6 Bất cập Nghiêm trọng của Hệ thống Phân quyền Hiện tại
1. **Lỗ hổng Bypass Bảo mật bằng Header `X-Dev-Role` ở Backend (`JwtAuthenticationFilter.java` dòng 57–65):** Bất kỳ ai gửi request kèm header `X-Dev-Role: SUPER_ADMIN` đều chiếm được toàn quyền quản trị quốc gia mà không cần đăng nhập hay JWT.
2. **Cấu hình `.anyRequest().permitAll()` trong `SecurityConfig.java` (dòng 64):** Khiến hàng loạt API nhạy cảm như Quản lý User (`/api/v1/users/**`), Giải ngân tiền ký quỹ (`/api/v1/escrow/{orderId}/release`), Tạo/Xóa làng nghề (`/api/v1/public/villages`), Xóa file lưu trữ (`DELETE /api/v1/public/storage`) bị mở toang cho người lạ gọi không cần đăng nhập!
3. **Giả mạo danh tính qua Header `X-User-Id` và `X-Artisan-Id` (IDOR Vulnerability):** Các Controller không lấy danh tính từ JWT (`SecurityContextHolder`) mà tin tưởng tuyệt đối vào header `X-User-Id` / `X-Artisan-Id` do trình duyệt gửi lên (thậm chí nếu không gửi thì tự động lấy đại bản ghi đầu tiên trong Database!).
4. **Mâu thuẫn phân quyền giữa Nghệ nhân và Quản lý làng:** Nghệ nhân không thể cập nhật media cho lô sản phẩm của mình vì bị chặn bởi rule `/api/v1/villages/**`, trong khi Quản lý làng A lại có thể duyệt/sửa dữ liệu của Làng B.
5. **Lỗi "Mất các Tab Khám phá chung" khi đăng nhập trên Frontend (`main-layout.tsx` dòng 126–371):**
   * Khi đăng nhập quyền `ARTISAN`, thanh menu trên cùng chỉ còn 3 mục (`Xưởng Nghệ Nhân`, `Hộ Chiếu Đã Cấp`, `Chợ Di Sản`) $\to$ Nghệ nhân **không thể vào xem Bản Đồ Di Sản, Cộng Đồng hay Trang Chủ**!
   * Khi đăng nhập quyền `VILLAGE_ADMIN` hoặc `SUPER_ADMIN`, người dùng **bị mất luôn tab Chợ Di Sản và Cộng Đồng**!
6. **Cơ chế Đăng nhập "Tự động bịa tài khoản khi lỗi" (`HeritageAuthPage.tsx` dòng 90–103):** Khi người dùng nhập sai mật khẩu hoặc backend trả lỗi 401, khối `catch` tự động gọi `switchDevRole()` cho phép đăng nhập thành công bằng `dev-token` giả!

---

### 5.2. Kiến trúc Phân quyền Mới (RBAC v3.0 — Chặt chẽ, Tường minh, Không mất Tab)

```mermaid
flowchart TD
    subgraph FE["FRONTEND: CẤU TRÚC ĐIỀU HƯỚNG 2 TẦNG & ROUTE GUARD"]
        PublicNav["Thanh Điều Hướng Chung (Luôn hiển thị cho MỌI vai trò):\n1. Khám Phá (/) | 2. Chợ Di Sản (/shop) | 3. Tra Cứu Hộ Chiếu (/passport)\n4. Bản Đồ Di Sản (/heritage-map) | 5. Cộng Đồng & Bảo Tồn (/community)"]
        WorkspaceMenu["Nút/Menu 'Không Gian Làm Việc' (Hiển thị theo Role sau khi Đăng nhập):"]
        PublicNav --> WorkspaceMenu
        WorkspaceMenu -->|ROLE_CUSTOMER| CustWS["Tài Khoản & Đơn Hàng Của Tôi (/account)\n• Đơn hàng & Ký quỹ • Vé Tour đã đặt • Đề xuất bản đồ của tôi"]
        WorkspaceMenu -->|ROLE_ARTISAN| ArtWS["Xưởng Nghệ Nhân (/artisan)\n• Quản lý Tác phẩm & SKU • Lô QR & Hộ chiếu • Kanban Đơn hàng • Ví & Rút tiền"]
        WorkspaceMenu -->|ROLE_VILLAGE_ADMIN| VilWS["Ban Quản Lý Làng Nghề (/village)\n• Duyệt SKU & Lô Merkle • Quản lý Nghệ nhân • Quản lý Tour, Quỹ & Bài viết làng"]
        WorkspaceMenu -->|ROLE_SUPER_ADMIN| AdmWS["Cổng Quản Trị Quốc Gia (/admin)\n• Thẩm định Làng nghề • Duyệt Điểm bản đồ cấp Quốc gia • Giám sát An ninh QR & Người dùng"]
    end

    subgraph BE["BACKEND: SPRING SECURITY 6 + JWT PRINCIPAL + OWNERSHIP GUARD"]
        JWT["JWT Token chuẩn (Claims: sub=email, userId, role, villageId, artisanId)"]
        Filter["JwtAuthenticationFilter -> CustomUserPrincipal trong SecurityContextHolder"]
        PreAuth["@EnableMethodSecurity + @PreAuthorize + OwnershipValidator"]
        JWT --> Filter --> PreAuth
    end

    FE ==>|Bearer JWT| BE
```

#### A. Ma trận Phân quyền Chi tiết theo 5 Cấp độ Actor
| Nhóm Chức Năng | Khách vãng lai (`GUEST`) | Khách hàng / Nhà sưu tầm (`ROLE_CUSTOMER`) | Nghệ nhân (`ROLE_ARTISAN`) | Ban Quản lý Làng (`ROLE_VILLAGE_ADMIN`) | Quản trị Quốc gia (`ROLE_SUPER_ADMIN`) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Xem Trang chủ, Chợ Di Sản, Bản đồ, Bài viết, Tour, Quỹ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Quét QR, Tra cứu Hộ chiếu & Kiểm tra Merkle Proof | ✅ | ✅ | ✅ | ✅ | ✅ |
| Kích hoạt sở hữu chính chủ (bằng mã cào bí mật) | ❌ *(Yêu cầu ĐN)* | ✅ | ✅ | ✅ | ✅ |
| Đặt mua tác phẩm, Thanh toán Escrow, Giải ngân / Khiếu nại | ❌ | ✅ *(Đơn của mình)* | ✅ *(Khi mua hàng)* | ✅ *(Khi mua hàng)* | ✅ |
| Đặt chế tác riêng (Custom Order) & Đánh giá Verified Review | ❌ | ✅ *(Đơn đã giao)* | ❌ | ❌ | ❌ |
| Đặt vé Tour trải nghiệm, Hủy vé ($\ge 24\text{h}$), Quyên góp Quỹ | ❌ | ✅ | ✅ | ✅ | ✅ |
| Đề xuất địa điểm di sản mới lên Bản đồ & Xem lịch sử đề xuất | ❌ | ✅ | ✅ | ✅ | ✅ |
| Đăng ký / Quản lý mẫu Tác phẩm (SKU), Khai báo quy trình | ❌ | ❌ | ✅ *(Xưởng của mình)* | ❌ *(Chỉ duyệt)* | ❌ |
| Quản lý Kanban đơn hàng, In phiếu giao, Rút tiền Ví nghệ nhân | ❌ | ❌ | ✅ *(Ví & Đơn của mình)* | ❌ | ❌ |
| Soát vé QR Tour trải nghiệm tại xưởng | ❌ | ❌ | ✅ *(Tour của mình)* | ✅ *(Tour của làng)* | ✅ |
| Tạo tài khoản Nghệ nhân trực thuộc làng & Duyệt hồ sơ Nghệ nhân | ❌ | ❌ | ❌ | ✅ *(Trong làng mình)* | ✅ |
| Thẩm định mẫu SKU của Nghệ nhân & Sinh lô mã QR Hộ chiếu | ❌ | ❌ | ❌ *(Gửi yêu cầu)* | ✅ *(Trong làng mình)* | ✅ |
| Phê duyệt Lô xuất xưởng (Đẩy Merkle Root) & Thu hồi Hộ chiếu | ❌ | ❌ | ❌ | ✅ *(Trong làng mình)* | ✅ |
| Quản lý Bài viết, Tour trải nghiệm, Chiến dịch gây quỹ của Làng | ❌ | ❌ | ❌ | ✅ *(Trong làng mình)* | ✅ |
| Duyệt điểm bản đồ trong phạm vi bán kính Làng nghề | ❌ | ❌ | ❌ | ✅ *(Trong làng mình)* | ✅ |
| Quản lý Danh mục Làng nghề Toàn quốc (Thêm/Sửa/Phê duyệt/Xóa mềm) | ❌ | ❌ | ❌ | ❌ | ✅ |
| Duyệt điểm Di tích Văn hóa cấp Quốc gia & Quản lý Tài khoản (`Users`) | ❌ | ❌ | ❌ | ❌ | ✅ |
| Giám sát Cảnh báo Giả mạo QR toàn quốc (`FLAGGED_ANOMALY`) | ❌ | ❌ | ❌ | ✅ *(Của làng mình)* | ✅ *(Toàn quốc)* |

#### B. Các thay đổi cụ thể ở Backend (`be/`)
1. **Chuẩn hóa `UserRole` Enum:** Thống nhất 4 vai trò chuẩn trong Database và Enum: `ROLE_CUSTOMER`, `ROLE_ARTISAN`, `ROLE_VILLAGE_ADMIN`, `ROLE_SUPER_ADMIN` (gỡ bỏ các chuỗi lệch chuẩn `"ROLE_ADMIN"`, `"ROLE_USER"`).
2. **Xây dựng `CustomUserPrincipal` & Nâng cấp `JwtTokenProvider`:**
   * Khi đăng nhập (`POST /api/v1/auth/login`) hoặc lấy thông tin phiên (`GET /api/v1/auth/me`), JWT chứa đầy đủ: `userId`, `email`, `fullName`, `role`, `villageId` (nếu là `VILLAGE_ADMIN` hoặc `ARTISAN`), `artisanId` (nếu là `ARTISAN`).
   * Bổ sung endpoint `GET /api/v1/auth/me` trong `AuthController.java` (hiện tại `fe/src/services/authApi.ts` có gọi `GET /auth/me` nhưng Backend **chưa có endpoint này**!).
3. **Khóa chặt `SecurityConfig.java` & `JwtAuthenticationFilter.java`:**
   * **Xóa bỏ hoàn toàn** đoạn đọc header `X-Dev-Role` trong `JwtAuthenticationFilter.java`.
   * Đổi `.anyRequest().permitAll()` thành **`.anyRequest().authenticated()`**; chỉ mở `permitAll()` tường minh cho các endpoint `GET` công khai và `/api/v1/auth/login`, `/api/v1/auth/register`, `/api/v1/passports/*/verify`.
   * Xóa các endpoint ghi dữ liệu trái phép trên đường dẫn `/api/v1/public/**` (chuyển `POST/PUT/DELETE /api/v1/public/villages` về `/api/v1/admin/villages` và `/api/v1/public/products` về `/api/v1/artisan/products`).
4. **Thay thế hoàn toàn `@RequestHeader("X-User-Id")` / `X-Artisan-Id` bằng `@AuthenticationPrincipal CustomUserPrincipal`:**
   * Kiểm tra quyền sở hữu tài nguyên (Ownership Check): Quản lý làng chỉ được duyệt SKU/Batch/Artisan có `villageId == principal.getVillageId()`; Nghệ nhân chỉ được sửa sản phẩm/đơn hàng/ví có `artisanId == principal.getArtisanId()`; Khách hàng chỉ được xem/hủy/giải ngân đơn hàng có `customerId == principal.getUserId()`.

#### C. Các thay đổi cụ thể ở Frontend (`fe/`)
1. **Cấu trúc lại Header Navigation (`main-layout.tsx`):**
   * **5 Tab Công Khai cố định** luôn hiển thị cho mọi người dùng: `Khám Phá (/)`, `Chợ Di Sản (/shop)`, `Tra Cứu Hộ Chiếu (/passport)`, `Bản Đồ Di Sản (/heritage-map)`, `Cộng Đồng & Bảo Tồn (/community)`.
   * **Nút nổi bật "Không Gian Quản Trị / Xưởng Của Tôi"** trên Header dẫn vào Workspace riêng của từng Role (`/artisan`, `/village`, `/admin`, `/account`) kèm Sub-navigation bên trong Workspace đó.
2. **Xóa bỏ hành vi tự động đăng nhập giả khi lỗi (`HeritageAuthPage.tsx`):**
   * Khi gọi `/api/v1/auth/login` thất bại, hiển thị thông báo lỗi rõ ràng từ Backend (title `"BHTT"`), tuyệt đối không tự gọi `switchDevRole`.
   * Thay thế "Dev RBAC Switcher" lộ liễu trên Header bằng bảng **"Tài Khoản Demo Nhanh (1-Click Real JWT Login)"** chỉ nằm trên màn hình Đăng nhập (`/auth`) — khi bấm vào sẽ điền sẵn email/mật khẩu thật và gọi API `/api/v1/auth/login` thật để lấy JWT chuẩn từ Backend!
3. **Bọc `<CanAccess />` chặt chẽ cho các nút thao tác trên Bản đồ & Trang chi tiết:**
   * Ẩn toàn bộ nút `"+ Nhập Liệu Di Sản"`, `"Chỉnh Sửa Thông Tin"`, `"Sửa Điểm Này"` trên `/heritage-map` đối với khách vãng lai và `ROLE_CUSTOMER` (khách hàng chỉ thấy nút `"Đề Xuất Địa Điểm Mới"`).

---

## 6. VẤN ĐỀ 6: HOÀN THIỆN TRIỆT ĐỂ CÁC CHỨC NĂNG CÒN DANG DỞ / MOCK

Qua đối soát giữa Frontend và Backend, dưới đây là danh sách các chức năng đang bị "nửa vời" (FE gọi sai đường dẫn API của BE, hoặc FE chỉ làm giả trên giao diện) và kế hoạch hoàn thiện 100%:

### 6.1. Đồng bộ hóa các API đang bị lệch đường dẫn giữa Frontend và Backend (Critical Mismatches!)
Hiện tại có **7 chỗ Frontend gọi một đường dẫn nhưng Backend lại khai báo một đường dẫn khác**, khiến Frontend luôn rơi vào nhánh `catch` (chạy dữ liệu giả):

| STT | Chức năng | Frontend đang gọi (`fe/src/services/`) | Backend thực tế đang có (`be/.../controller/`) | Giải pháp Đồng bộ Hoàn chỉnh |
| :---: | :--- | :--- | :--- | :--- |
| **1** | **Phân hệ Cộng đồng (Tour, Quỹ, Bài viết, Đề xuất)** | `heritageCommunityApi.ts` gọi:<br>• `/api/v1/community/tours`<br>• `/api/v1/community/campaigns`<br>• `/api/v1/community/articles`<br>• `/api/v1/community/proposals` | Backend khai báo tại:<br>• `/api/v1/tours` & `/api/v1/tours/book`<br>• `/api/v1/crowdfunding` & `/{id}/donate`<br>• `/api/v1/articles`<br>• `/api/v1/map/locations/propose` | Chuẩn hóa `heritageCommunityApi.ts` gọi đúng 100% các endpoint thật của Backend (`PublicTourController`, `CustomerTourController`, `PublicCrowdfundingController`, `PublicArticleController`, `MapLocationController`) và map chuẩn DTO. |
| **2** | **Tra cứu & Chuyển nhượng Hộ chiếu Di sản** | `heritageApi.ts` gọi:<br>• `POST /api/v1/passports/${code}/scan`<br>• `POST /api/v1/passports/${code}/transfer` | Backend khai báo tại:<br>• `GET /api/v1/passports/{serialNumber}/verify?lat=&lng=`<br>• `POST /api/v1/passports/{serialNumber}/claim` | Đồng bộ `heritageApi.ts` & `PassportDetailPage.tsx` gọi đúng `/verify`, `/claim`, `/timeline`, `/blockchain-proof`, `/audit-logs`. |
| **3** | **Quản lý Đơn hàng & Giải ngân / Khiếu nại Escrow** | `orderApi.ts` gọi:<br>• `POST /api/v1/orders/${orderCode}/confirm-delivery`<br>• `POST /api/v1/orders/${orderCode}/dispute` | Backend khai báo tại:<br>• `POST /api/v1/escrow/{orderId}/release`<br>• `POST /api/v1/escrow/{orderId}/dispute` | Chuẩn hóa `OrderController` & `EscrowController` hỗ trợ cả `orderId` và `orderCode`, đồng bộ hoàn toàn với `orderApi.ts`. |
| **4** | **Xưởng Nghệ Nhân (Dashboard & Sinh Hộ chiếu)** | `artisanStudioApi.ts` gọi:<br>• `GET /api/v1/artisan/dashboard/summary`<br>• `POST /api/v1/passports/generate` | Backend chỉ có:<br>• `GET /api/v1/artisan/wallet` & `/artisan/orders`<br>• `POST /api/v1/villages/passports/batch-generate` | Bổ sung `GET /api/v1/artisan/dashboard/summary` trong `ArtisanController` và cho phép Nghệ nhân gửi yêu cầu khởi tạo lô Hộ chiếu hoặc đồng bộ luồng với Quản lý làng. |
| **5** | **Ban Quản Lý Làng Nghề (`villageAdminApi.ts`)** | `villageAdminApi.ts` gọi:<br>• `GET /api/v1/villages/${id}/overview`<br>• `GET /api/v1/villages/skus/pending`<br>• `PUT /api/v1/villages/skus/${id}/review` | Backend khai báo tại:<br>• `GET /api/v1/villages/statistics`<br>• `GET /api/v1/villages/products/pending`<br>• `PUT /api/v1/villages/products/{id}/approve` | Chuẩn hóa các đường dẫn trong `VillageAdminController`, `ArtisanProductController` và `villageAdminApi.ts` khớp 100%. |
| **6** | **Đánh giá sản phẩm & Gợi ý tương tự (`reviewApi.ts`, `recommendationApi.ts`)** | `reviewApi.ts` gọi `/api/v1/reviews/product/${id}`<br>`recommendationApi.ts` gọi `/api/v1/recommendations/similar/${id}` | Backend khai báo tại:<br>• `/api/v1/public/products/{productId}/reviews`<br>• `/api/v1/public/products/{productId}/similar` | Đồng bộ đường dẫn trong `reviewApi.ts` và `recommendationApi.ts` khớp hoàn toàn với Backend. |
| **7** | **Upload Ảnh / Video lên MinIO (`storageApi.ts`)** | `storageApi.ts` gọi:<br>• `POST /api/v1/media/upload`<br>• `POST /api/v1/media/upload-video` | Backend khai báo tại:<br>• `POST /api/v1/public/storage/upload/image`<br>• `POST /api/v1/public/storage/upload/video` | Thêm alias `/api/v1/media/upload` và `/api/v1/media/upload-video` tại `StorageController` (yêu cầu đăng nhập) và đồng bộ `storageApi.ts`. |

---

### 6.2. Hoàn thiện các chức năng đang là Mock UI thành Chức năng Thật (Full-stack)
1. **Trang chủ (`HeritageMuseumLandingPage.tsx`):**
   * Kết nối trực tiếp với `GET /api/v1/public/villages`, `GET /api/v1/public/artisans`, `GET /api/v1/public/products/popular`, và `GET /api/v1/tours` qua TanStack Query để hiển thị dữ liệu thật từ PostgreSQL.
2. **Đặt chế tác độc bản theo yêu cầu (`CustomOrderWorkflowModal.tsx`):**
   * Xây dựng Entity `CustomCommissionRequest` + `CustomCommissionController` (`/api/v1/commissions`) ở Backend để lưu yêu cầu đặt chế tác riêng của khách hàng, cho phép Nghệ nhân xem và báo giá trực tiếp trong tab `Xưởng Nghệ Nhân`, thay vì bấm gửi chỉ hiện thông báo giả.
3. **Bản đồ Di sản (`HeritageMapPage.tsx`):**
   * Kết nối 20 điểm Di tích Văn hóa - Lịch sử trực tiếp với API `GET /api/v1/map/locations` (PostGIS GeoJSON từ bảng `map_locations` đã được seed sẵn trong `DataInitializer.java`), xóa bỏ việc lưu tạm bợ trong `localStorage` của trình duyệt.
4. **Giám sát An ninh QR & Chống hàng giả (`SuperAdminVillagesPage.tsx` & `VillageDashboardPage.tsx`):**
   * Bổ sung API `GET /api/v1/admin/passports/anomalies` và `GET /api/v1/villages/passports/anomalies` trả về danh sách các lượt quét bị gắn cờ `isAnomaly = true` hoặc hộ chiếu `FLAGGED_ANOMALY` từ bảng `passport_audit_logs` và `heritage_passports`, cho phép Quản trị viên khóa/thu hồi tem hoặc mở khóa ngay trên bảng thật.
5. **Dọn dẹp Module Rác không thuộc dự án:**
   * Gỡ bỏ module lưới điện `gis` (`OrgUnit`, `PowerAsset` — dữ liệu "Tổng Công ty Điện lực miền Bắc EVN NPC" còn sót lại trong `DataInitializer.java` dòng 76–122 và `fe/src/modules/gis/`) để cơ sở dữ liệu và mã nguồn sạch sẽ 100% đúng chủ đề Di sản Làng nghề Việt Nam.

---

## 7. LỘ TRÌNH THỰC THI & CHECKLIST NGHIỆM THU

| Giai đoạn | Hạng mục công việc | Kết quả đầu ra (Deliverables) |
| :--- | :--- | :--- |
| **Bước 1: Dọn dẹp & Gỡ bỏ 3D AI + Module Điện lực thừa** | • Xóa package `modules/ai3d` (BE) & `ai3dService.ts`, `DepthParallaxViewer.tsx`, `ModelViewer3D.tsx`, `ARViewerModal.tsx` (FE).<br>• Xóa dữ liệu mẫu EVN NPC trong `DataInitializer.java` và `fe/src/modules/gis`. | Mã nguồn sạch gọn, không còn tính năng 3D giả lập hay dữ liệu ngành điện không liên quan. |
| **Bước 2: Chuẩn hóa Toàn bộ Ảnh & Video Di sản Việt Nam** | • Thay thế toàn bộ link video `dQw4w9WgXcQ` và các link ảnh Unsplash sai chủ đề trong `DataInitializer.java`, `heritageApi.ts`, `HeritageMapPage.tsx`, `HeritageMuseumLandingPage.tsx`, `heritageCommunityApi.ts`. | 100% hình ảnh và video hiển thị đúng làng nghề, nghệ nhân, di tích lịch sử Việt Nam. |
| **Bước 3: Tái cấu trúc Hệ thống Phân quyền (RBAC) & Bảo mật** | • Nâng cấp `JwtTokenProvider`, `JwtAuthenticationFilter` (bỏ `X-Dev-Role`), `SecurityConfig` (bỏ `anyRequest().permitAll()`), bổ sung `GET /api/v1/auth/me`.<br>• Thiết kế lại Header 2 tầng trong `main-layout.tsx` (5 tab công khai cố định + nút Workspace theo Role). | Bảo mật chặt chẽ, đúng quyền hạn từng vai trò, không bao giờ bị mất tab khi chuyển đổi tài khoản. |
| **Bước 4: Đồng bộ API & Hoàn thiện 100% Chức năng** | • Khớp toàn bộ 7 nhóm API đang lệch đường dẫn giữa FE và BE.<br>• Bổ sung API Đặt chế tác riêng (`CustomCommission`), API Giám sát An ninh QR (`anomalies`), nối dữ liệu thật cho Landing Page & Bản đồ GIS. | Mọi thao tác Thêm / Sửa / Duyệt / Đặt hàng / Đặt vé / Quyên góp / Quét QR lưu trữ thực tế vào PostgreSQL. |
| **Bước 5: Nâng cấp UI/UX bằng Thư viện Chuẩn (Ant Design 5 + Đông Dương Theme)** | • Áp dụng `ConfigProvider` Đông Dương Đương Đại (`#8B1E1E`, `#1A365D`, `#FBF9F5`, bo góc `8px`).<br>• Xóa toàn bộ Emoji, `<Sparkles />`, gradient lòe loẹt.<br>• Chuẩn hóa Table, Modal, Form, Step Guide tường minh cho người dùng. | Giao diện sang trọng, đậm bản sắc văn hóa Việt Nam, tường minh, nhất quán trên mọi màn hình. |
