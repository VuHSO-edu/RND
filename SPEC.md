# TÀI LIỆU YÊU CẦU KỸ THUẬT TOÀN DIỆN (SPECIFICATION)
# SPEC-APP-FULL-REDESIGN: TÁI THIẾT KẾ TOÀN BỘ GIAO DIỆN HỆ THỐNG DI SẢN LÀNG NGHỀ VIỆT NAM
## ĐỒNG HÓA CHUẨN THẨM MỸ TÂN DI SẢN ĐÔNG DƯƠNG, NÂNG TẦM TRẢI NGHIỆM GIÁM TUYỂN & TỐI ƯU CÔNG NĂNG CHUYÊN MÔN

> **Mã đặc tả:** SPEC-FULL-APP-REDESIGN-2026  
> **Trạng thái:** Đã thống nhất qua Phỏng vấn (Interview Aligned & Approved)  
> **Phương pháp luận:** Spec-Driven Development kết hợp UI/UX Pro Max Intelligence  
> **Tuân thủ quy chuẩn:** [CONSTRAINTS.md](file:///D:/RND/CONSTRAINTS.md) & [AGENTS.md](file:///D:/RND/AGENTS.md)

---

## 1. MỤC TIÊU & TẦM NHÌN HỆ THỐNG (VISION & OBJECTIVES)

### 1.1. Bối cảnh & Kết quả Phỏng Vấn Kiến Trúc (Interview Summary)
Qua quá trình phỏng vấn chuyên sâu theo quy chuẩn `/interview-me` kết hợp với hệ tri thức `/ui-ux-pro-max`, hệ thống đã thống nhất **3 trụ cột thiết kế cốt lõi**:

1. **Chiến lược phân tách 2 cấp độ trải nghiệm (Dual-Tier Experience Architecture):**
   - **Tầng Khám Phá Công Cộng (Public Heritage Experience):** Bao gồm Trang Chủ Bảo Tàng Triển Lãm (`HeritageMuseumLandingPage`), Chợ Di Sản Giám Tuyển (`ProductCatalogPage`), Bản Đồ Làng Nghề (`HeritageMapPage`), và Tra Cứu Hộ Chiếu (`PassportDetailPage`). Áp dụng ngôn ngữ thẩm mỹ **Tân Di Sản Đông Dương (Neo-Heritage)** với chất liệu Giấy Dó mộc (`#FDFBF7`), đường viền kỷ hà vàng đồng (`#B7791F`), triện son mộc bảo chứng (`#8B1E1E`), và Men Lam quý phái (`#1A365D`).
   - **Tầng Bàn Làm Việc Chuyên Môn (Professional Workspaces):** Bao gồm Xưởng Nghệ Nhân (`ArtisanStudioPage`), Bàn Làm Việc Hướng Dẫn Viên (`TourGuideDashboard`), Quản Lý Làng (`VillageDashboardPage`), và Quản Trị Quốc Gia (`SuperAdminVillagesPage`). Áp dụng giao diện công năng cao chuẩn AntD Pro, nền sáng `#F0F2F5`, thẻ chỉ số sắc nét, tương phản chuẩn WCAG AAA, tối ưu cho việc nhập liệu, theo dõi đơn hàng và hoa hồng ký quỹ.

2. **Chợ Di Sản & Trang Chủ theo mô hình Story-First & Art Gallery:**
   - Chuyển đổi tư duy từ sàn TMĐT công nghiệp (ảnh vuông đại trà, chỉ có giá tiền) sang **Không Gian Triển Lãm Giám Tuyển**.
   - Mỗi sản phẩm là một tác phẩm nghệ thuật độc bản: hiển thị rõ chân dung Nghệ Nhân, lịch sử lò gốm/xưởng tơ, video tư liệu quy trình chế tác, kính lúp soi chi tiết vân rạn/thớ vải (`ArtworkMagnifier` 400%), và huy hiệu Hộ Chiếu Số Blockchain SHA-256.

3. **Gói Trợ Năng Thực Địa Toàn Diện (Field-Ready & Artisan-Accessibility):**
   - **Studio Nghệ Nhân:** Hỗ trợ nghệ nhân cao tuổi với font chữ $\ge 16\text{px}$, nút bấm to bản $\ge 48\text{px}$, tích hợp bộ nhập liệu bằng giọng nói (Voice-to-Text).
   - **Mobile HDV & Khách Đoàn:** Tối ưu tương phản mã QR ngoài trời nắng gắt, điều khiển bản đồ 2 ngón tay (`gestureHandling: true`) để loại trừ kẹt trang web, và nén ảnh client-side siêu nhẹ $\le 1.5\text{MB}$ tiết kiệm mạng di động 4G.

---

## 2. BẢN ĐỒ KHẢ NĂNG & PHÂN RÃ HỆ THỐNG (CAPABILITY MAP)

```
[SPEC-FULL-APP-REDESIGN-2026]
   │
   ├── Phase 1: Mặt Tiền Di Sản (Story-First & Art Gallery)
   │     ├── Module public-landing: Trang Chủ Bảo Tàng Triển Lãm
   │     └── Module public-catalog: Chợ Di Sản & Card Tác Phẩm Giám Tuyển
   │
   ├── Phase 2: Bản Đồ & Trải Nghiệm Khám Phá Di Sản
   │     ├── Module public-map: Bản Đồ Làng Nghề (Leaflet 2-finger gesture)
   │     └── Module public-passport: Chứng Thư Triện Son Hộ Chiếu Số On-Chain
   │
   └── Phase 3: Không Gian Chuyên Môn & Trợ Năng Thực Địa
         ├── Module artisan-studio: Trợ năng Nghệ nhân, Nút to $\ge 48$px, Voice-to-Text
         ├── Module guide-workspace: Bàn làm việc HDV thực địa, QR ngoài trời, Nén ảnh
         └── Module admin-village: Quản lý làng nghề và Quản trị quốc gia đồng trục
```

| Module ID | Trách nhiệm chính | Tập tin trọng tâm | Cấp độ giao diện |
| :--- | :--- | :--- | :--- |
| **public-landing** | Hero Banner uy nghi bảo tàng, khu vực tác phẩm tiêu biểu giám tuyển, nhãn di sản Đông Dương | `fe/src/modules/home/pages/HeritageMuseumLandingPage.tsx` | Công cộng (Giấy Dó) |
| **public-catalog** | Chợ di sản phong cách phòng tranh (Gallery), bộ lọc 8 nhóm nghề, Card tác phẩm có tên nghệ nhân & tem SHA-256 | `fe/src/modules/ecommerce/pages/ProductCatalogPage.tsx`<br/>`fe/src/modules/ecommerce/components/ProductCard.tsx` | Công cộng (Giấy Dó) |
| **public-map** | Bản đồ tương tác di sản, gesture handling 2 ngón tay chống kẹt touch mobile, popup làng nghề đa phương tiện | `fe/src/modules/map/pages/HeritageMapPage.tsx`<br/>`fe/src/modules/map/components/LeafletMap.tsx` | Công cộng (Giấy Dó) |
| **public-passport** | Trang chi tiết Hộ Chiếu số, Dấu mộc số triện son đỏ `#8B1E1E`, đối soát mã băm on-chain | `fe/src/modules/passport/pages/PassportDetailPage.tsx`<br/>`fe/src/components/passport/DigitalPassport3DModal.tsx` | Công cộng (Giấy Dó) |
| **artisan-studio** | Trợ năng Nghệ nhân cao tuổi: nút $\ge 48$px, font $\ge 16$px, Voice-to-Text nhập liệu lịch sử chế tác | `fe/src/modules/artisan/pages/ArtisanStudioPage.tsx` | Chuyên môn (AntD Pro) |
| **guide-workspace** | Bàn làm việc HDV đồng trục 100%, thẻ QR độ tương phản cao, bộ đếm khách đoàn và hoa hồng ký quỹ | `fe/src/modules/tour-guide/pages/TourGuideDashboard.tsx`<br/>`fe/src/modules/tour-guide/components/session-card.tsx` | Chuyên môn (AntD Pro) |
| **village-portal** | Cổng quản lý làng nghề: thẩm định lô sản phẩm, gom hash Merkle Root và phê duyệt thợ giỏi | `fe/src/modules/village/pages/VillageDashboardPage.tsx` | Chuyên môn (AntD Pro) |

---

## 3. ĐẶC TẢ CHI TIẾT TỪNG GIAI ĐOẠN (DETAILED SPECIFICATIONS)

### 3.1. Giai Đoạn 1: Mặt Tiền Di Sản (Trang Chủ & Chợ Di Sản Story-First)
* **Trang Chủ (`HeritageMuseumLandingPage.tsx`):**
  * **Hero Section:** Thiết kế mô phỏng sảnh triển lãm của Bảo tàng Nghệ thuật Quốc gia. Nền chất liệu Giấy Dó ép mộc `#FDFBF7`, điểm xuyết viền kỷ hà Vàng Đồng `#B7791F`.
  * **Bộ sưu tập giám tuyển (Curated Collection):** Các tác phẩm được phân thành các cụm chủ đề văn hóa (ví dụ: *Hồn Gốm Ngàn Năm Bát Tràng*, *Áo Lụa Hà Đông*, *Ngọn Lửa Lò Rèn Đại Bái*).
  * **Loại bỏ 100%** các icon `<Sparkles />`, gradient SaaS màu tím/xanh đại trà; thay bằng icon di sản chuẩn: `<Landmark />`, `<ShieldCheck />`, `<Award />`, `<Hammer />`.
* **Chợ Di Sản (`ProductCatalogPage.tsx` & `ProductCard.tsx`):**
  * **Artisan Masterpiece Card:** Thẻ tác phẩm có tỷ lệ khung tranh trang trọng, viền mộc kép `border border-[#E5DCCB]`, góc thẻ có tem triện son đỏ `Bảo chứng Hộ Chiếu Blockchain`.
  * **Story-First Elements:** Hiển thị nổi bật tên Nghệ nhân chế tác, ảnh chân dung nghệ nhân thu nhỏ, số giờ kỳ công chế tác thủ công và làng nghề xuất xứ.
  * **Bộ lọc Chạm Thông Minh (Touch Filter Bar):** 8 nhóm nghề truyền thống Việt Nam (Gốm sứ, Lụa tơ tằm, Đúc đồng, Mộc điêu khắc, Sơn mài, Mây tre đan, Nón lá, Tranh dân gian) với icon vector tinh xảo, hỗ trợ lọc mượt mà với debounce 500ms.

### 3.2. Giai Đoạn 2: Bản Đồ & Trải Nghiệm Khám Phá Di Sản
* **Bản Đồ Di Sản (`HeritageMapPage.tsx`):**
  * **Leaflet 2-finger gesture handling:** Khi người dùng chạm một ngón tay trên điện thoại, trang web vẫn cuộn mượt mà; bản đồ chỉ di chuyển khi dùng 2 ngón tay đồng thời kèm tooltip chỉ dẫn: *"Dùng 2 ngón tay để di chuyển bản đồ"*.
  * **Marker Làng Nghề:** Biểu tượng marker mộc bản màu Men Lam `#1A365D` viền Vàng Đồng `#B7791F`. Khi bấm xem mở ra Modal thông tin làng nghề phong phú kèm video tài liệu chế tác thực tế tại xưởng.
* **Hộ Chiếu Di Sản Số (`PassportDetailPage.tsx` & `DigitalPassport3DModal.tsx`):**
  * Khắc họa trang chứng thư Hộ Chiếu thành **Văn Thư Lưu Trữ Quốc Gia**.
  * Dấu mộc triện son đỏ `#8B1E1E` với hoa văn kỷ hà tối giản, hiển thị mã băm SHA-256 rút gọn, đối chiếu tức thì với ledger on-chain.
  * Tích hợp tính năng kính lúp soi chi tiết 400% (`ArtworkMagnifier`) để du khách chiêm ngưỡng hoa văn hiện vật.

### 3.3. Giai Đoạn 3: Không Gian Quản Trị & Trợ Năng Chuyên Môn
* **Xưởng Nghệ Nhân (`ArtisanStudioPage.tsx`):**
  * Tối ưu khả năng tiếp cận (Accessibility) chuẩn WCAG AAA: Font chữ hiển thị $\ge 16\text{px}$, các nút điều khiển chính như *"Thêm Tác Phẩm"*, *"Đăng Ký Lô"* có chiều cao $\ge 48\text{px}$.
  * Tích hợp Web Speech API (Voice-to-Text) hỗ trợ nghệ nhân lớn tuổi đọc mô tả chất liệu, niên đại, câu chuyện lò nung thay cho việc gõ phím.
* **Bàn Làm Việc Hướng Dẫn Viên (`TourGuideDashboard.tsx`):**
  * Giữ vững trục chuẩn `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8` thẳng hàng với Header.
  * Thẻ QR hiển thị trên nền trắng tinh khiết viền tương phản Men Lam đậm, đảm bảo camera các dòng điện thoại quét siêu nhạy kể cả dưới nắng gắt ngoài trời.
  * Bộ đếm du khách, số dư ví và ký quỹ hoa hồng minh bạch, có cảnh báo trạng thái tự động.

---

## 4. QUY CHUẨN THẨM MỸ & DESIGN TOKENS (NEO-HERITAGE SYSTEM)

```css
/* Bảng màu chuẩn Tân Di Sản Đông Dương */
--color-bg-paper: #FDFBF7;        /* Giấy Dó mộc */
--color-bg-subtle: #FBF9F5;       /* Giấy Dó nhạt */
--color-bg-workspace: #F0F2F5;    /* Nền xám công năng Bàn làm việc */
--color-primary-blue: #1A365D;    /* Xanh Men Lam */
--color-seal-red: #8B1E1E;        /* Đỏ Son Mài / Mộc Triện */
--color-bronze-gold: #B7791F;     /* Vàng Đồng Cổ */
--color-celadon: #2C7A7B;         /* Men Ngọc Celadon */
--color-text-title: #1A365D;      /* Tiêu đề trang */
--color-text-body: #2D3748;       /* Chữ nội dung */
--color-border-craft: #E5DCCB;     /* Viền gốm mộc */
--color-border-subtle: #E8DEC8;    /* Viền ngăn cách nhẹ */
```

---

## 5. KẾ HOẠCH BẢO ĐẢM CHẤT LƯỢNG (TESTING & QUALITY GATE)

1. **Kiểm Tra Kiểu Tĩnh (Type Safety):**
   - Chạy `npm run check:types --prefix fe` sau mỗi lát cắt thực hiện, bắt buộc đạt **0 errors, 0 warnings**.
2. **Kiểm Tra Tính Xác Thực Văn Hóa (Authenticity Audit):**
   - Quét toàn bộ mã nguồn: Tuyệt đối không còn icon `<Sparkles />`, không có dải gradient SaaS lòe loẹt.
   - 100% hình ảnh và tư liệu thuộc về làng nghề truyền thống Việt Nam.
3. **Kiểm Tra Trợ Năng & Responsive:**
   - Hoạt động mượt mà trên Desktop (1920x1080), Tablet (iPad 768px), và Mobile (iPhone 375px - 430px).
   - Nút bấm và phím tắt `Tab` / `Esc` tuân thủ đúng quy tắc toàn cục `RULE[user_global]`.

---

## 6. RANH GIỚI THI CÔNG (BOUNDARIES)
- **Luôn thực hiện:** Giữ nguyên vẹn tầng logic API (TanStack Query) và State Store (Zustand + Immer); chỉ nâng cấp giao diện, CSS và tương tác người dùng.
- **Hỏi trước:** Nếu có nhu cầu thay đổi cấu trúc bảng cơ sở dữ liệu PostgreSQL hoặc payload API Spring Boot.
- **Tuyệt đối cấm:** Bỏ qua các ràng buộc bảo chứng blockchain, phá vỡ định dạng tiền tệ `BigDecimal`, hoặc dùng ảnh stock phương Tây.
