# ĐẶC TẢ CHI TIẾT GIAO DIỆN (UI/UX) VÀ DANH MỤC API THEO TỪNG TAB CHỨC NĂNG

> **Dự án:** Nền Tảng Số Hóa Di Sản Văn Hóa & E-Commerce Làng Nghề Việt Nam (DiSan360)  
> **Phiên bản tài liệu:** v3.0 (Chuẩn hóa Thư viện UI Ant Design 5 + Đông Dương Đương Đại, Tư liệu Việt Nam 100%, Đã gỡ bỏ 3D AI Giả lập, Phân quyền RBAC 2 Tầng)  
> **Ngày lập:** 20/10/2026  

---

## TỔNG QUAN CẤU TRÚC ĐIỀU HƯỚNG 2 TẦNG (NAVIGATION ARCHITECTURE)

Để khắc phục triệt để tình trạng "đăng nhập quyền Nghệ nhân / Quản lý làng bị mất các tab công khai", thanh điều hướng chính (`main-layout.tsx`) được thiết kế thành **2 tầng tách biệt rõ ràng**:

```mermaid
flowchart LR
    subgraph Tầng_1["TẦNG 1: 5 TAB KHÁM PHÁ CÔNG KHAI (Hiển thị cố định cho MỌI người dùng)"]
        T1["Tab 1: Khám Phá (/)"]
        T2["Tab 2: Chợ Di Sản (/shop)\n& Chi Tiết (/products/:slug)"]
        T3["Tab 3: Tra Cứu Hộ Chiếu\n(/passport/:code)"]
        T4["Tab 4: Bản Đồ Di Sản\n(/heritage-map)"]
        T5["Tab 5: Cộng Đồng & Bảo Tồn\n(/community - 4 sub-tabs)"]
    end

    subgraph Tầng_2["TẦNG 2: KHÔNG GIAN TÁC NGHIỆP THEO VAI TRÒ (Role Workspace)"]
        W1["Tab 6: Tài Khoản & Đơn Hàng (/auth & /account)\n(Dành cho Khách hàng / Nhà sưu tầm)"]
        W2["Tab 7: Xưởng Nghệ Nhân (/artisan)\n(4 sub-tabs dành cho ROLE_ARTISAN)"]
        W3["Tab 8: Quản Lý Làng Nghề (/village)\n(5 sub-tabs dành cho ROLE_VILLAGE_ADMIN)"]
        W4["Tab 9: Quản Trị Quốc Gia (/admin)\n(3 sub-tabs dành cho ROLE_SUPER_ADMIN)"]
    end
```

---

## TAB 1: KHÁM PHÁ — BẢO TÀNG SỐ DI SẢN VIỆT NAM (`/`)

* **File Component:** [`fe/src/modules/home/pages/HeritageMuseumLandingPage.tsx`](file:///d:/RND/fe/src/modules/home/pages/HeritageMuseumLandingPage.tsx)
* **Quyền truy cập:** Công khai (`PUBLIC` — Mọi vai trò đều truy cập được).
* **Mục tiêu trải nghiệm:** Giúp người dùng ngay lập tức hiểu rõ 3 giá trị cốt lõi của DiSan360: *(1) Định danh chống giả bằng Hộ chiếu số Blockchain, (2) Mua sắm tác phẩm thủ công chính gốc bảo vệ bởi Ký quỹ Escrow, (3) Du lịch trải nghiệm & Bảo tồn làng nghề Việt Nam*.

### 1.1. Mô tả Chi tiết Giao diện (UI Layout & Thư viện Component)
1. **Khối Hero "Tinh Hoa Di Sản Làng Nghề Việt" (2 Cột chuẩn Đông Dương):**
   * **Cột trái (60%):**
     * Nhãn chứng nhận (`antd/Tag` viền vàng đồng `#C5A059`): *"CỔNG SỐ HÓA DI SẢN VĂN HÓA & THƯƠNG MẠI LÀNG NGHỀ VIỆT NAM"*.
     * Tiêu đề chính (`Playfair Display` tiếng Việt chuẩn mực, xóa bỏ khẩu hiệu tiếng Anh *"Every Craft Has A Story"*): **"Mỗi Tác Phẩm Thủ Công Là Một Di Sản Có Hộ Chiếu Định Danh Độc Bản"**.
     * Thanh tìm kiếm & Tra cứu nhanh (`antd/Input.Search` cỡ lớn): Cho phép nhập langsung Mã Hộ Chiếu (VD: `VN-BT882194`) hoặc bấm nút **"Quét Mã QR Bằng Camera"** (mở `QrScannerModal`).
     * 2 Nút CTA chính (`antd/Button` bo góc `8px`): **"Khám Phá Chợ Di Sản"** (`#8B1E1E`) và **"Bản Đồ GIS Làng Nghề"** (`#1A365D`).
   * **Cột phải (40% — Showcase Hiện vật Tiêu biểu, ĐÃ GỠ BỎ 3D GIẢ LẬP):**
     * Khung trưng bày tác phẩm *"Đôi Lục Bình Men Rạn Bát Tràng — Cá Chép Vượt Vũ Môn"* trên nền Giấy Dó có viền triện đồng.
     * Tích hợp **Kính lúp soi chi tiết men rạn 400% (`ArtworkMagnifier`)** ngay khi di chuột qua ảnh.
     * Thẻ nổi (`antd/Card` nhỏ gọn) hiển thị thông số thật: Nghệ nhân Ưu tú Bùi Gia Gốm • Mã Hộ chiếu `VN-BT882194` • Trạng thái `ĐÃ BẢO CHỨNG ON-CHAIN` • Nút xem nhanh Hộ chiếu.
2. **Khối Minh họa Quy trình 4 Bước Bảo Chứng & Giao Dịch (`antd/Steps`):**
   * Hiển thị trực quan 4 bước tường minh: `Bước 1: Chế tác tại xưởng` $\to$ `Bước 2: Cấp Hộ chiếu QR & Băm Merkle Root` $\to$ `Bước 3: Giao dịch Ký quỹ Escrow 7 ngày` $\to$ `Bước 4: Cào mã kích hoạt Sở hữu Chính chủ`.
3. **Khối Không Gian Làng Nghề Truyền Thống (`antd/Row` + `antd/Col` 4 cột desktop / 2 cột tablet):**
   * Hiển thị danh sách các làng nghề tiêu biểu lấy từ API (Gốm Bát Tràng, Lụa Vạn Phúc, Đúc đồng Đại Bái, Tranh Đông Hồ, Gốm Chu Đậu, Nón Chuông...) kèm ảnh chụp thực tế tại Việt Nam, năm hình thành và số lượng nghệ nhân.
4. **Khối Tôn Vinh Nghệ Nhân Làng Nghề Việt Nam:**
   * Hiển thị thẻ hồ sơ các Nghệ nhân (`ArtisanCard` dùng `antd/Avatar`, `antd/Badge` danh hiệu *Nghệ nhân Ưu tú*, năm kinh nghiệm, trích dẫn triết lý làm nghề và ảnh chân dung nghệ nhân Việt Nam thật).
5. **Khối Tác Phẩm Độc Bản Tiêu Biểu & Tour Trải Nghiệm Thực Cảnh:**
   * Hiển thị 6 tác phẩm nổi bật có gắn con dấu *"Có Hộ Chiếu Di Sản"* và 3 Tour workshop thực tế tại làng nghề.

### 1.2. Danh sách API sử dụng trong Tab 1 (`Khám Phá`)
| STT | Chức năng trên UI | HTTP Method & Endpoint | Params / Payload | Dữ liệu trả về (Response) | Quyền hạn |
| :---: | :--- | :--- | :--- | :--- | :---: |
| 1 | Lấy danh sách Làng nghề tiêu biểu | `GET /api/v1/public/villages` | Không | `ApiResponse<List<CraftVillage>>` | `PUBLIC` |
| 2 | Lấy danh sách Nghệ nhân tiêu biểu | `GET /api/v1/public/artisans` | Không | `ApiResponse<List<ArtisanProfile>>` | `PUBLIC` |
| 3 | Lấy danh sách Tác phẩm độc bản nổi bật | `GET /api/v1/public/products/popular` | `?limit=6` | `ApiResponse<List<Product>>` | `PUBLIC` |
| 4 | Lấy danh sách Tour trải nghiệm nổi bật | `GET /api/v1/tours` | `?villageId=` (tùy chọn) | `ApiResponse<List<TourDetailResponse>>` | `PUBLIC` |
| 5 | Tra cứu nhanh mã Hộ chiếu từ ô tìm kiếm Hero | `GET /api/v1/passports/{serialNumber}/verify` | `@PathVariable serialNumber` | `ApiResponse<PassportVerifyResponse>` | `PUBLIC` |

---

## TAB 2: CHỢ DI SẢN (`/shop`) & CHI TIẾT TÁC PHẨM (`/products/:slug`)

* **File Component:**
  * Danh mục: [`fe/src/modules/ecommerce/pages/ProductCatalogPage.tsx`](file:///d:/RND/fe/src/modules/ecommerce/pages/ProductCatalogPage.tsx)
  * Chi tiết: [`fe/src/modules/ecommerce/pages/ProductDetailPage.tsx`](file:///d:/RND/fe/src/modules/ecommerce/pages/ProductDetailPage.tsx)
  * Giỏ hàng & Thanh toán: [`CartDrawer.tsx`](file:///d:/RND/fe/src/components/cart/CartDrawer.tsx), [`CheckoutModal.tsx`](file:///d:/RND/fe/src/components/cart/CheckoutModal.tsx), [`CustomOrderWorkflowModal.tsx`](file:///d:/RND/fe/src/modules/ecommerce/components/CustomOrderWorkflowModal.tsx)
* **Quyền truy cập:** Xem công khai (`PUBLIC`); Đặt mua / Đặt chế tác riêng / Gửi đánh giá yêu cầu đăng nhập (`ROLE_CUSTOMER` trở lên).

### 2.1. Mô tả Chi tiết Giao diện Tab `/shop` (Chợ Di Sản)
*(Đã xóa bỏ hoàn toàn khối "AI Search • Độ khớp 98%" giả lập để giao diện tinh gọn, chuyên nghiệp)*
1. **Header Gian Hàng Làng Nghề (`DigitalStorefrontHeader`):**
   * Thanh chọn nhanh Làng nghề (`antd/Segmented` hoặc dải thẻ ngang lấy từ API `/api/v1/public/villages`): Khi bấm vào một làng nghề (VD: *Làng Gốm Bát Tràng*), hiển thị câu chuyện lịch sử làng nghề đó và lọc danh sách tác phẩm thuộc làng.
2. **Thanh Bộ Lọc & Tìm Kiếm Chuẩn (`antd/Card` nền `#F4F3EF`, bo góc `8px`):**
   * Ô tìm kiếm từ khóa áp dụng **debounce 500ms** (tự động reset về trang 1 khi thay đổi).
   * Bộ lọc Danh mục chất liệu (`antd/Select` / `Radio.Group`): *Tất cả, Gốm sứ, Lụa & Thổ cẩm, Đồ đồng & Kim hoàn, Mộc điêu khắc & Sơn mài, Tranh dân gian & Mây tre đan*.
   * Bộ lọc Khoảng giá & Loại tác phẩm (*Tác phẩm độc bản 1/1* vs *Tác phẩm chế tác theo lô*) + Sắp xếp (*Mới nhất, Giá tăng dần, Giá giảm dần*).
   * Nút nổi bật **"Đặt Chế Tác Riêng Theo Yêu Cầu"** (mở `CustomOrderWorkflowModal`).
3. **Lưới Trưng Bày Tác Phẩm (`antd/Row` 4 cột $\to$ 2 cột responsive, phân trang chuẩn 10/12 bản ghi):**
   * Mỗi thẻ tác phẩm (`ProductCard`) hiển thị:
     * Ảnh tác phẩm thật sắc nét (viền `1px solid #E5DEC9`, góc `8px`).
     * Huy hiệu góc trên: `"ĐỘC BẢN 1/1"` (màu đỏ `#8B1E1E`) hoặc `"CẤP HỘ CHIẾU SỐ"` (xanh men lam `#1A365D`).
     * Tên tác phẩm, Tên nghệ nhân & Làng nghề, Chất liệu chính.
     * Giá niêm yết định dạng VNĐ (`BigDecimal` căn phải rõ ràng) + Nút `"Xem Chi Tiết"` & Nút `"Thêm Vào Giỏ"`.

### 2.2. Mô tả Chi tiết Giao diện Trang `/products/:slug` (Chi tiết Tác phẩm — ĐÃ BỎ 3D CONVERSION)
1. **Thanh Đường Dẫn (`antd/Breadcrumb`):** `Trang chủ > Chợ Di Sản > [Tên Làng Nghề] > [Tên Tác Phẩm]`.
2. **Khối Trưng Bày Hiện Vật (Cột trái 55% — Thay thế hoàn toàn 3D bằng Đa phương tiện Thực tế):**
   * Thanh chuyển đổi 2 chế độ xem tường minh (`antd/Segmented`):
     1. **Ảnh Hiện Vật & Kính Lúp Soi Chi Tiết 400% (`ArtworkMagnifier`):** Cho phép rê chuột soi từng vết rạn men gốm, sợi tơ tằm, đường chạm đồng.
     2. **Phim Tư Liệu Chế Tác Tại Xưởng:** Trình phát video thực tế ghi lại quá trình nghệ nhân tạo tác sản phẩm.
   * Dải ảnh thu nhỏ (Thumbnails) nhiều góc chụp bên dưới.
3. **Khối Thông Tin Giao Dịch & Bảo Chứng Ký Quỹ (Cột phải 45%):**
   * Tên tác phẩm, Mã định danh SKU, Trạng thái tồn kho, Giá bán VNĐ.
   * **Hộp Bảo Chứng Ký Quỹ (`antd/Alert` / `Descriptions`):** Giải thích rõ ràng cho người mua: *"Tiền thanh toán của bạn được giữ an toàn trong Quỹ Ký Quỹ (Escrow) của hệ thống và chỉ giải ngân cho Nghệ nhân sau 7 ngày kể từ khi bạn nhận hàng nguyên vẹn"*.
   * Nút hành động lớn: **"MUA NGAY QUA KÝ QUỸ ESCROW"**, **"THÊM VÀO GIỎ HÀNG"**, và **"ĐẶT CHẾ TÁC PHIÊN BẢN TƯƠNG TỰ"**.
   * Thẻ Hồ sơ Nghệ nhân chế tác + Nút **"Tra Cứu Hộ Chiếu Di Sản Đính Kèm"** + Nút **"Đồng Hành Bảo Trợ Nghệ Nhân"**.
4. **Khối Tab Chi Tiết Nghiệp Vụ (`antd/Tabs` bên dưới):**
   * *Tab 2.1: Thông Số Kỹ Thuật & Nguồn Gốc Nguyên Liệu* (`antd/Descriptions` có viền: Kích thước, Trọng lượng, Chất liệu, Nhiệt độ nung / Thời gian hoàn thiện, Làng nghề xuất xứ).
   * *Tab 2.2: Quy Trình Chế Tác Thủ Công* (`antd/Timeline` mô tả các công đoạn từ chọn đất/chọn tơ đến thành phẩm).
   * *Tab 2.3: Đánh Giá Có Xác Thực (`VerifiedReviewSection`)*: Chỉ hiển thị nút gửi đánh giá cho khách hàng đã mua và nhận hàng thành công (`DELIVERED`), kèm nhãn xanh `"ĐÃ MUA TÁC PHẨM TẠI LÀNG NGHỀ"`.

### 2.3. Danh sách API sử dụng trong Tab 2 (`Chợ Di Sản & Chi Tiết Tác Phẩm`)
| STT | Chức năng trên UI | HTTP Method & Endpoint | Params / Payload | Dữ liệu trả về (Response) | Quyền hạn |
| :---: | :--- | :--- | :--- | :--- | :---: |
| 1 | Lấy danh sách sản phẩm phân trang & lọc | `GET /api/v1/public/products` | `?categoryId=&keyword=&villageId=&page=1&size=10` | `ApiResponse<PagedResponse<Product>>` | `PUBLIC` |
| 2 | Lấy chi tiết tác phẩm theo `slug` | `GET /api/v1/public/products/{slug}` | `@PathVariable slug` | `ApiResponse<Product>` | `PUBLIC` |
| 3 | Lấy danh sách tác phẩm tương tự cùng dòng nghề | `GET /api/v1/public/products/{productId}/similar` | `@PathVariable productId`, `?limit=6` | `ApiResponse<List<Product>>` | `PUBLIC` |
| 4 | Lấy thống kê sao & danh sách đánh giá đã xác thực | `GET /api/v1/public/products/{productId}/reviews`<br>`GET /api/v1/public/products/{productId}/reviews/summary` | `@PathVariable productId`, `?page=0&size=10` | `ApiResponse<PagedResponse<ReviewResponse>>`<br>`ApiResponse<ReviewSummaryResponse>` | `PUBLIC` |
| 5 | Gửi đánh giá tác phẩm (Verified Purchase) | `POST /api/v1/reviews` | `CreateReviewRequest { productId, orderId, rating, comment, imageUrls }` | `ApiResponse<ReviewResponse>` | `AUTHENTICATED` |
| 6 | Nhấn "Hữu ích" trên một đánh giá | `POST /api/v1/reviews/{reviewId}/helpful` | `@PathVariable reviewId` | `ApiResponse<Void>` | `AUTHENTICATED` |
| 7 | Đặt hàng & Khởi tạo giao dịch Ký quỹ + Sinh VietQR | `POST /api/v1/orders` | `CreateOrderRequest { shippingAddress, paymentMethod, items: [{productId, quantity}] }` | `ApiResponse<OrderResponse>` *(kèm `vietQrUrl`)* | `AUTHENTICATED` |
| 8 | Gửi yêu cầu Đặt chế tác riêng (Custom Commission) | `POST /api/v1/commissions` *(Bổ sung mới)* | `CreateCommissionRequest { artisanId, productId, customDimensions, materialNote, budget, contactPhone, referenceImages }` | `ApiResponse<CommissionResponse>` | `AUTHENTICATED` |

---

## TAB 3: QUÉT & TRA CỨU HỘ CHIẾU DI SẢN (`/passport/:passportCode`)

* **File Component:**
  * Trang chính: [`fe/src/modules/passport/pages/PassportDetailPage.tsx`](file:///d:/RND/fe/src/modules/passport/pages/PassportDetailPage.tsx)
  * Các Modal phụ trợ: [`QrScannerModal.tsx`](file:///d:/RND/fe/src/modules/passport/components/QrScannerModal.tsx), [`CertificateModal.tsx`](file:///d:/RND/fe/src/components/passport/CertificateModal.tsx), [`DigitalPassport3DModal.tsx`](file:///d:/RND/fe/src/components/passport/DigitalPassport3DModal.tsx) (đổi thành Sổ Hộ Chiếu Di Sản Điện Tử), [`AntiCounterfeitTester.tsx`](file:///d:/RND/fe/src/components/passport/AntiCounterfeitTester.tsx)
* **Quyền truy cập:** Tra cứu, quét QR, xem Merkle Proof công khai (`PUBLIC`); Kích hoạt sở hữu chính chủ lần đầu yêu cầu nhập mã cào bí mật (`activationSecretCode`).

### 3.1. Mô tả Chi tiết Giao diện Tab 3 (`Tra Cứu Hộ Chiếu Di Sản`)
1. **Thanh Công Cụ Tra Cứu Đa Phương Thức (Đầu trang):**
   * Ô nhập mã Serial / Mã Hộ chiếu (VD: `VN-BT882194`) + Nút **"Tra Cứu Ngay"**.
   * Nút **"Quét Tem QR Bằng Camera"** và Nút **"Tải Ảnh Chụp Mã QR Từ Máy"** (`QrScannerModal`).
2. **Banner Trạng Thái Xác Thực Pháp Lý (`antd/Alert` nổi bật):**
   * **Trạng thái Hợp lệ (`ACTIVE`):** Nền xanh ngọc `#2C7A7B`, hiển thị con dấu *"BẢO CHỨNG CHÍNH GỐC LÀNG NGHỀ VIỆT NAM — ĐÃ ĐỐI CHIẾU MÃ BĂM SHA-256 & MERKLE ROOT"*.
   * **Trạng thái Cảnh báo Giả mạo (`FLAGGED_ANOMALY`):** Nền đỏ `#C53030`, hiển thị cảnh báo khẩn cấp khi thuật toán Haversine phát hiện 2 lượt quét cách nhau $> 100\text{ km}$ trong $< 5\text{ phút}$ ($V > 900\text{ km/h}$).
   * **Trạng thái Đã Thu hồi (`REVOKED`):** Hiển thị rõ lý do Ban Quản lý Làng nghề thu hồi tem.
3. **Bố Cục 2 Cột Thông Tin Hộ Chiếu:**
   * **Cột trái — Hồ Sơ Hiện Vật & Quy Trình Chế Tác:**
     * Ảnh hiện vật độ nét cao tích hợp Kính lúp soi chi tiết men/vân gỗ (`ArtworkMagnifier`).
     * Thông số vật lý độc bản: Chất liệu, Kích thước, Trọng lượng, Ngày xuất xưởng, Mã lô (`batchCode`).
     * Trình phát **Phim Tư Liệu Chế Tác Tại Xưởng** (Video thực tế làng nghề Việt Nam).
     * Hồ sơ Nghệ nhân chế tác kèm lời tâm huyết của nghệ nhân (`artisanStoryQuote`).
   * **Cột phải — Sổ Cái Blockchain, Chuỗi Cung Ứng & Quyền Sở Hữu:**
     * **Khối Chứng Thực Sổ Cái Bất Biến (`BlockchainProofCard`):** Hiển thị `Verification Hash (SHA-256)`, `Merkle Root`, `Polygon Transaction Hash`, `Smart Contract Address` kèm nút kiểm tra nhánh băm Merkle Proof trực tiếp.
     * **Khối Kích Hoạt Quyền Sở Hữu Chính Chủ Lần Đầu (`OwnershipClaimCard`):**
       * Nếu `isClaimed == false`: Hiển thị form nhập **Mã Cào Bảo Mật (`activationSecretCode`)** dưới lớp nhũ bạc trên tem vật lý + Họ tên chủ sở hữu để kích hoạt.
       * Nếu `isClaimed == true`: Hiển thị tên chủ sở hữu đã che bảo mật (`Ng*** A**`), thời điểm kích hoạt, và nút mở **Giấy Chứng Nhận Sở Hữu Khổ A4 (`CertificateModal`)** để in / xuất PDF.
     * **Dòng Thời Gian Hành Trình Tác Phẩm (`Provenance Timeline` dùng `antd/Timeline`):** Hiển thị các mốc `CREATED` (Tạo phôi tại xưởng) $\to$ `INSPECTED` (Hội đồng làng thẩm định) $\to$ `SHIPPED` $\to$ `DELIVERED` $\to$ `ACTIVATED`.
     * **Nhật Ký Quét GPS Chống Hàng Giả & Trình Mô Phỏng Kiểm Định (`AntiCounterfeitTester`):** Bảng lịch sử các lượt quét (Thời gian, Thành phố, Tọa độ GPS, Trạng thái an toàn/bất thường) và công cụ mô phỏng quét tại Hà Nội vs Paris để kiểm chứng thuật toán chống nhân bản QR.

### 3.2. Danh sách API sử dụng trong Tab 3 (`Tra Cứu Hộ Chiếu`)
| STT | Chức năng trên UI | HTTP Method & Endpoint | Params / Payload | Dữ liệu trả về (Response) | Quyền hạn |
| :---: | :--- | :--- | :--- | :--- | :---: |
| 1 | Tra cứu Hộ chiếu & Kiểm tra vận tốc chống giả GPS | `GET /api/v1/passports/{serialNumber}/verify` | `@PathVariable serialNumber`, `?lat=&lng=` | `ApiResponse<PassportVerifyResponse>` | `PUBLIC` |
| 2 | Lấy chi tiết Hộ chiếu theo `passportCode` | `GET /api/v1/public/passports/{passportCode}` | `@PathVariable passportCode` | `ApiResponse<HeritagePassport>` | `PUBLIC` |
| 3 | Lấy bằng chứng nhánh băm Merkle Proof On-chain | `GET /api/v1/passports/{serialNumber}/blockchain-proof` | `@PathVariable serialNumber` | `ApiResponse<BlockchainProofResponse>` | `PUBLIC` |
| 4 | Lấy dòng thời gian chuỗi cung ứng (Provenance Timeline) | `GET /api/v1/passports/{serialNumber}/timeline` | `@PathVariable serialNumber` | `ApiResponse<List<PassportTimelineEvent>>` | `PUBLIC` |
| 5 | Lấy lịch sử nhật ký quét QR & Cảnh báo GPS | `GET /api/v1/public/passports/{passportCode}/audit-logs` | `@PathVariable passportCode` | `ApiResponse<List<PassportAuditLog>>` | `PUBLIC` |
| 6 | Kích hoạt sở hữu chính chủ bằng Mã cào bí mật | `POST /api/v1/passports/{serialNumber}/claim` | `ClaimPassportRequest { activationSecretCode, ownerName, ownerEmail }` | `ApiResponse<ClaimPassportResponse>` | `PUBLIC` / `AUTHENTICATED` |

---

## TAB 4: BẢN ĐỒ SỐ DI SẢN & LÀNG NGHỀ GIS (`/heritage-map`)

* **File Component:** [`fe/src/modules/map/pages/HeritageMapPage.tsx`](file:///d:/RND/fe/src/modules/map/pages/HeritageMapPage.tsx), [`ProposeLocationModal.tsx`](file:///d:/RND/fe/src/modules/map/components/ProposeLocationModal.tsx), [`HeritageDataEntryModal.tsx`](file:///d:/RND/fe/src/modules/map/components/HeritageDataEntryModal.tsx)
* **Quyền truy cập:**
  * Xem bản đồ, lọc vùng miền, chỉ đường: `PUBLIC`.
  * Đề xuất điểm di sản mới & xem lịch sử đề xuất của mình: `AUTHENTICATED` (`ROLE_CUSTOMER` trở lên).
  * Thêm mới trực tiếp / Chỉnh sửa thông tin Làng nghề & Điểm di tích: **Chỉ hiển thị cho `ROLE_VILLAGE_ADMIN` và `ROLE_SUPER_ADMIN`** (bọc qua `<CanAccess />`).

### 4.1. Mô tả Chi tiết Giao diện Tab 4 (`Bản Đồ Di Sản GIS`)
1. **Thanh Điều Khiển Lớp Bản Đồ & Chế Độ Xem (Top Control Bar):**
   * Chuyển đổi 2 lớp dữ liệu chính (`antd/Segmented`):
     1. **Làng Nghề Truyền Thống Việt Nam** (12+ làng nghề Bắc - Trung - Nam).
     2. **Di Tích Văn Hóa & Lịch Sử Quốc Gia** (20+ điểm di sản từ bảng `map_locations` PostGIS — Hoàng Thành Thăng Long, Văn Miếu, Chùa Một Cột, Cầu Long Biên...).
   * Bộ lọc Vùng miền (*Toàn quốc, Bắc Bộ, Trung Bộ, Tây Nguyên, Nam Bộ*) + Bộ lọc Loại hình di sản + Ô tìm kiếm nhanh địa danh (debounce 500ms).
   * Nút **"Đề Xuất Điểm Di Sản Mới"** (mở `ProposeLocationModal` cho cộng đồng đóng góp tọa độ) và nút **"+ Quản Trị Dữ Liệu Bản Đồ"** (chỉ hiện cho Admin).
2. **Khung Bản Đồ Tương Tác Leaflet (`MapContainer`):**
   * Hỗ trợ chuyển đổi 4 lớp nền: *Bản đồ Hành chính, Vệ tinh kết hợp (Hybrid), Địa hình (Terrain), OpenStreetMap*.
   * **Cấu hình Mobile Gesture Handling chuẩn:** Yêu cầu dùng 2 ngón tay để di chuyển bản đồ trên màn hình cảm ứng kèm hướng dẫn *"Dùng 2 ngón tay để di chuyển bản đồ"*, chống kẹt cuộn trang.
   * Marker tùy biến theo từng nhóm nghề/di tích; khi bấm vào Marker hiển thị `Drawer` / `Card` chi tiết bên phải.
3. **Ngăn Chi Tiết Địa Điểm (Right Detail Panel):**
   * Hiển thị ảnh chụp thực tế đúng địa danh Việt Nam (100% đã chuẩn hóa), lịch sử hình thành, năm thành lập, thờ tổ nghề, tọa độ GPS.
   * Nút **"Xem Gian Hàng Làng Nghề"** (chuyển sang `/shop?village=...`), nút **"Đặt Tour Trải Nghiệm Tại Đây"**, và nút **"Chỉ Đường Google Maps"**.

### 4.2. Danh sách API sử dụng trong Tab 4 (`Bản Đồ Di Sản GIS`)
| STT | Chức năng trên UI | HTTP Method & Endpoint | Params / Payload | Dữ liệu trả về (Response) | Quyền hạn |
| :---: | :--- | :--- | :--- | :--- | :---: |
| 1 | Lấy danh sách Làng nghề truyền thống trên bản đồ | `GET /api/v1/public/villages` | `?region=` (tùy chọn) | `ApiResponse<List<CraftVillage>>` | `PUBLIC` |
| 2 | Lấy cây phân cấp Vùng miền $\to$ Tỉnh $\to$ Làng nghề | `GET /api/v1/public/villages/tree` | Không | `ApiResponse<List<VillageTreeNode>>` | `PUBLIC` |
| 3 | Lấy dữ liệu điểm Di sản chuẩn GeoJSON theo khung nhìn | `GET /api/v1/map/locations` | `?bbox=minLng,minLat,maxLng,maxLat&category=&craftType=` | `GeoJsonFeatureCollection` | `PUBLIC` |
| 4 | Cộng đồng gửi đề xuất điểm di sản mới (PostGIS `ST_DWithin`) | `POST /api/v1/map/locations/propose` | `ProposeLocationRequest { title, category, latitude, longitude, description, images }` | `ProposeLocationResponse` (`HTTP 201`) | `AUTHENTICATED` |
| 5 | Xem lịch sử & trạng thái các điểm do chính mình đề xuất | `GET /api/v1/map/locations/my-proposals` | Không (lấy `userId` từ JWT) | `ApiResponse<List<MapLocation>>` | `AUTHENTICATED` |
| 6 | Quản trị viên thêm / cập nhật thông tin Làng nghề | `POST /api/v1/admin/villages`<br>`PUT /api/v1/admin/villages/{id}` | `CreateVillageRequest` | `ApiResponse<CraftVillage>` | `VILLAGE_ADMIN` / `SUPER_ADMIN` |

---

## TAB 5: CỘNG ĐỒNG & BẢO TỒN DI SẢN (`/community`)

* **File Component:** [`fe/src/modules/community/pages/HeritageCommunityPage.tsx`](file:///d:/RND/fe/src/modules/community/pages/HeritageCommunityPage.tsx)
* **Quyền truy cập:** Xem danh sách công khai (`PUBLIC`); Đặt vé tour, Hủy vé, Đóng góp quỹ, Đề xuất địa điểm yêu cầu đăng nhập (`AUTHENTICATED`).

### 5.1. Mô tả Chi tiết Giao diện 4 Sub-tabs trong Tab 5 (`Cộng Đồng & Bảo Tồn`)

#### Sub-tab 5.1: Tour Trải Nghiệm Làng Nghề (`Workshop & Heritage Tours`)
* **Giao diện:**
  * Danh sách các khóa học thực cảnh tại xưởng (VD: *Vuốt gốm Bát Tràng, Ươm tơ dệt lụa Vạn Phúc, Đúc đồng Đại Bái*) hiển thị dưới dạng `antd/Card` ngang hoặc lưới 3 cột.
  * Hiển thị rõ: Thời lượng (giờ), Giá vé/người, Số chỗ trống mỗi ca, Nguyên vật liệu được chuẩn bị sẵn.
  * **Modal Đặt Vé Tour & Giữ Chỗ 15 Phút:** Chọn ngày khởi hành (`DatePicker` chuẩn `dd/mm/yyyy`), chọn ca (*Ca Sáng 08:30* / *Ca Chiều 14:00*), số lượng khách, số điện thoại. Sau khi đặt, sinh **Vé Điện Tử QR Code (`ticketQrCode`)** kèm đồng hồ đếm ngược 15 phút giữ chỗ thanh toán.
  * **Khu vực "Vé Tour Đã Đặt Của Tôi":** Cho phép xem lại mã QR vé để xuất trình tại cổng làng và nút **"Hủy Vé & Hoàn Tiền"** (chỉ cho phép hủy trước giờ khởi hành $\ge 24\text{ giờ}$).

#### Sub-tab 5.2: Gây Quỹ Bảo Tồn Kỹ Nghệ Cổ (`Heritage Crowdfunding`)
* **Giao diện:**
  * Thẻ chiến dịch gây quỹ hiển thị: Ảnh bìa thực tế tại làng nghề Việt Nam, Câu chuyện bảo tồn, Nhãn mô hình gọi vốn (`ALL_OR_NOTHING` hoặc `FLEXIBLE`).
  * Thanh tiến độ (`antd/Progress` màu `#2C7A7B`): Phần trăm đạt được (phòng chống chia cho 0), Số tiền hiện tại / Mục tiêu (`BigDecimal`), Số nhà hảo tâm (`donorsCount`), Số ngày còn lại.
  * **Modal Quyên Góp & Chọn Quà Tri Ân (`Reward Tiers`):** Chọn mức đóng góp nhận vật phẩm kỷ niệm từ nghệ nhân, tùy chọn ủng hộ ẩn danh (`isAnonymous`), lời nhắn gửi làng nghề và mã QR VietQR chuyển khoản trực tiếp.

#### Sub-tab 5.3: Tạp Chí Văn Hóa & Ký Sự Nghệ Nhân (`Heritage Stories & Podcast`)
* **Giao diện:**
  * Giao diện báo chí chuyên khảo (Editorial Magazine): Bài viết tiêu điểm đầu trang + Lưới bài viết phân loại theo Làng nghề và Nghệ nhân.
  * **Drawer / Modal Đọc Bài Viết Chi Tiết:** Nội dung bài viết trình bày trên nền Giấy Dó `#FBF9F5`, tích hợp trình phát **Audio Podcast phỏng vấn nghệ nhân (`audioInterviewUrl`)** và **Video phóng sự làng nghề (`videoInterviewUrl`)**, tự động cộng lượt đọc (`viewsCount`).

#### Sub-tab 5.4: Đóng Góp & Đề Xuất Địa Điểm Di Sản (`Community Proposals`)
* **Giao diện:**
  * Bảng danh sách các địa điểm di sản do cộng đồng phát hiện và đề xuất, kèm nút mở `ProposeLocationModal` (chọn tọa độ trên bản đồ mini, tải ảnh thực tế có nén tự động $\le 1.5\text{MB}$) và tab theo dõi trạng thái duyệt (`PENDING`, `APPROVED`, `REJECTED` kèm lý do) của các đề xuất do chính người dùng gửi.

### 5.2. Danh sách API sử dụng trong Tab 5 (`Cộng Đồng & Bảo Tồn`)
| STT | Sub-tab | Chức năng trên UI | HTTP Method & Endpoint | Params / Payload | Quyền hạn |
| :---: | :--- | :--- | :--- | :--- | :---: |
| 1 | **5.1. Tour** | Lấy danh sách Tour trải nghiệm | `GET /api/v1/tours` | `?villageId=&minPrice=&maxPrice=` | `PUBLIC` |
| 2 | **5.1. Tour** | Xem chi tiết 1 Tour trải nghiệm | `GET /api/v1/tours/{id}` | `@PathVariable UUID id` | `PUBLIC` |
| 3 | **5.1. Tour** | Đặt vé Tour (Giữ slot 15 phút & Sinh vé QR) | `POST /api/v1/tours/book` | `BookingRequest { tourId, bookingDate, sessionTime, numberOfGuests, contactPhone }` | `AUTHENTICATED` |
| 4 | **5.1. Tour** | Hủy vé Tour đã đặt (trước $\ge 24\text{h}$) | `PUT /api/v1/tours/bookings/{bookingId}/cancel` | `@PathVariable UUID bookingId`, `{ reason }` | `AUTHENTICATED` |
| 5 | **5.2. Quỹ** | Lấy danh sách Chiến dịch gây quỹ | `GET /api/v1/crowdfunding` | Không | `PUBLIC` |
| 6 | **5.2. Quỹ** | Xem chi tiết Chiến dịch & Các gói tri ân | `GET /api/v1/crowdfunding/{id}` | `@PathVariable UUID id` | `PUBLIC` |
| 7 | **5.2. Quỹ** | Quyên góp ủng hộ Chiến dịch (Pessimistic Lock) | `POST /api/v1/crowdfunding/{id}/donate` | `DonateRequest { donorName, donorEmail, amount, isAnonymous, message, tierId }` | `PUBLIC` / `AUTHENTICATED` |
| 8 | **5.3. Tạp chí** | Lấy danh sách Bài viết văn hóa (phân trang) | `GET /api/v1/articles` | `?page=0&size=10&villageId=&artisanId=` | `PUBLIC` |
| 9 | **5.3. Tạp chí** | Đọc chi tiết Bài viết theo `slug` & Tăng view | `GET /api/v1/articles/{slug}` | `@PathVariable String slug` | `PUBLIC` |
| 10 | **5.4. Đề xuất** | Gửi đề xuất điểm di sản mới lên bản đồ | `POST /api/v1/map/locations/propose` | `ProposeLocationRequest` | `AUTHENTICATED` |
| 11 | **5.4. Đề xuất** | Xem danh sách đề xuất của chính mình | `GET /api/v1/map/locations/my-proposals` | Không (lấy từ JWT) | `AUTHENTICATED` |

---

## TAB 6: TÀI KHOẢN, ĐĂNG NHẬP & ĐƠN HÀNG CỦA TÔI (`/auth` & `OrderHistoryModal`)

* **File Component:** [`fe/src/modules/auth/pages/HeritageAuthPage.tsx`](file:///d:/RND/fe/src/modules/auth/pages/HeritageAuthPage.tsx), [`fe/src/components/cart/OrderHistoryModal.tsx`](file:///d:/RND/fe/src/components/cart/OrderHistoryModal.tsx)
* **Quyền truy cập:** Màn hình Đăng nhập / Đăng ký (`PUBLIC`); Hồ sơ cá nhân & Lịch sử đơn hàng (`AUTHENTICATED`).

### 6.1. Mô tả Chi tiết Giao diện Tab 6
1. **Khi chưa đăng nhập (`Form Đăng nhập / Đăng ký` chuẩn hóa):**
   * Chuyển đổi giữa **Đăng Nhập** và **Đăng Ký Tài Khoản** (hỗ trợ đăng ký vai trò: *Nhà sưu tầm / Du khách*, *Nghệ nhân Làng nghề*, *Đại diện Ban Quản lý Làng nghề*).
   * **Bảng "Tài Khoản Demo Trải Nghiệm Nhanh (Real JWT)"**: Chỉ hiển thị gọn gàng ở chân form Đăng nhập với 4 nút điền tự động tài khoản thật đã khởi tạo trong Database (`customer@heritage.vn`, `artisan.bui@heritage.vn`, `village.admin@heritage.vn`, `superadmin@heritage.vn`) và gọi API `/api/v1/auth/login` thật để lấy JWT chuẩn.
2. **Khi đã đăng nhập (`Hồ Sơ Thành Viên & Quản Lý Đơn Hàng Ký Quỹ`):**
   * Hiển thị thông tin định danh tài khoản, vai trò hiện tại, làng nghề trực thuộc (nếu có) và nút chuyển nhanh vào Workspace quản trị.
   * **Bảng Lịch Sử Đơn Hàng & Bảo Hộ Ký Quỹ (`OrderHistoryModal`):**
     * Hiển thị tiến độ 4 bước của từng đơn hàng (`PREPARING` $\to$ `CRAFTING` $\to$ `SHIPPED` $\to$ `DELIVERED`).
     * Nút **"Xác Nhận Đã Nhận Hàng Nguyên Vẹn & Giải Ngân Cho Nghệ Nhân"**: Giải phóng tiền từ ví Escrow sang ví khả dụng của nghệ nhân.
     * Nút **"Mở Khiếu Nại / Tranh Chấp Ký Quỹ (Dispute)"**: Cho phép khách hàng đóng băng khoản tiền ký quỹ nếu tác phẩm bị nứt vỡ hoặc sai lệch so với mô tả.
     * Nút **"Hủy Đơn Hàng"**: Chỉ cho phép hủy khi đơn còn ở trạng thái `PREPARING`.

### 6.2. Danh sách API sử dụng trong Tab 6 (`Tài Khoản & Đơn Hàng`)
| STT | Chức năng trên UI | HTTP Method & Endpoint | Params / Payload | Dữ liệu trả về (Response) | Quyền hạn |
| :---: | :--- | :--- | :--- | :--- | :---: |
| 1 | Đăng nhập hệ thống nhận JWT Token | `POST /api/v1/auth/login` | `LoginRequest { usernameOrEmailOrPhone, password }` | `ApiResponse<AuthResponse>` | `PUBLIC` |
| 2 | Đăng ký tài khoản mới | `POST /api/v1/auth/register` | `RegisterRequest { fullName, email, phone, password, role, villageName... }` | `ApiResponse<AuthResponse>` | `PUBLIC` |
| 3 | Lấy thông tin phiên đăng nhập hiện tại từ JWT | `GET /api/v1/auth/me` *(Bổ sung mới)* | Header `Authorization: Bearer <token>` | `ApiResponse<AuthResponse>` | `AUTHENTICATED` |
| 4 | Xem lịch sử đơn hàng của tôi | `GET /api/v1/orders/my-orders` | Lấy `userId` từ JWT | `ApiResponse<List<OrderResponse>>` | `AUTHENTICATED` |
| 5 | Xem chi tiết trạng thái Ký quỹ của đơn hàng | `GET /api/v1/escrow/order/{orderId}` | `@PathVariable Long orderId` | `ApiResponse<EscrowTransaction>` | `AUTHENTICATED` |
| 6 | Khách hàng xác nhận nhận hàng & Giải ngân Escrow | `POST /api/v1/escrow/{orderId}/release` | `@PathVariable Long orderId` | `ApiResponse<Void>` | `AUTHENTICATED` *(Chủ đơn)* |
| 7 | Khách hàng gửi khiếu nại đóng băng Escrow | `POST /api/v1/escrow/{orderId}/dispute` | `@PathVariable Long orderId`, `DisputeEscrowRequest { reason, evidenceImages }` | `ApiResponse<Void>` | `AUTHENTICATED` *(Chủ đơn)* |
| 8 | Khách hàng hủy đơn hàng khi chưa chế tác/giao | `PUT /api/v1/orders/{orderId}/cancel` | `@PathVariable Long orderId`, `CancelOrderRequest { reason }` | `ApiResponse<OrderResponse>` | `AUTHENTICATED` *(Chủ đơn)* |

---

## TAB 7: XƯỞNG NGHỆ NHÂN — ARTISAN STUDIO (`/artisan/*`)

* **File Component:** [`fe/src/modules/artisan/pages/ArtisanStudioPage.tsx`](file:///d:/RND/fe/src/modules/artisan/pages/ArtisanStudioPage.tsx)
* **Quyền truy cập:** Chỉ dành cho `ROLE_ARTISAN` và `ROLE_SUPER_ADMIN` (`ProtectedRoute`).
* **Thiết kế Trợ năng (Elderly-Friendly UX):** Cỡ chữ tối thiểu `16px`, nút bấm cao $\ge 48\text{px}$, tích hợp nhập liệu bằng giọng nói tiếng Việt (`Web Speech API vi-VN`), tự động nén ảnh chụp từ camera về $\le 1.5\text{MB}$ trước khi tải lên MinIO.

### 7.1. Mô tả Chi tiết Giao diện 4 Sub-tabs trong Tab 7 (`Xưởng Nghệ Nhân`)

#### Sub-tab 7.1: Quản Lý Tác Phẩm (SKU) & Yêu Cầu Cấp Lô Hộ Chiếu
* **Giao diện:**
  * Form/Modal **"Đăng Ký Mẫu Tác Phẩm Mới (SKU)"** (ĐÃ BỎ phần tạo 3D AI):
    * Nút lớn **"Nhập Bằng Giọng Nói Tiếng Việt"** giúp nghệ nhân cao tuổi đọc tên tác phẩm, chất liệu, kích thước, câu chuyện chế tác.
    * Khung tải ảnh chụp thực tế (tự động nén Client-side $\le 1.5\text{MB}$) và tải video quy trình tại xưởng lên MinIO.
    * Hai nút chuẩn mực ở chân form: **`"LƯU DỮ LIỆU"`** và **`"THOÁT"`** (hỏi xác nhận nếu đã nhập dở).
  * Bảng danh sách các mẫu tác phẩm của xưởng (`APPROVED`, `PENDING_REVIEW`, `REJECTED`) kèm nút **"Khởi Tạo Lô Tem QR Hộ Chiếu"** cho các mẫu đã được Ban Quản lý Làng duyệt.

#### Sub-tab 7.2: Bảng Kanban Quản Lý Đơn Hàng & Vận Đơn
* **Giao diện:**
  * Bảng điều khiển 4 cột trạng thái trực quan:
    1. `Chờ Chuẩn Bị (PREPARING)`
    2. `Đang Chế Tác / Đóng Gói (CRAFTING)`
    3. `Đã Giao Vận Chuyển (SHIPPED)`
    4. `Giao Thành Công (DELIVERED)`
  * Trên mỗi thẻ đơn có nút bấm lớn ($\ge 48\text{px}$) để chuyển bước tiếp theo và nút **"In Phiếu Giao Hàng & Mã Vạch VNPost"**.
  * Khu vực xem và phản hồi các **Yêu cầu Đặt Chế Tác Riêng (Custom Commissions)** của khách hàng gửi tới xưởng.

#### Sub-tab 7.3: Quét Kiểm Tra Tem QR & Soát Vé Tour Tại Xưởng
* **Giao diện:**
  * Tích hợp trình quét Camera phục vụ 2 mục đích thực tế tại xưởng của nghệ nhân:
    1. **Kiểm tra tem QR Hộ chiếu** trước khi dán lên sản phẩm xuất xưởng.
    2. **Quét Soát Vé Điện Tử (`verify-ticket`)** khi du khách đến tham gia Workshop / Tour trải nghiệm tại xưởng.

#### Sub-tab 7.4: Ví Nghệ Nhân & Rút Tiền Doanh Thu Về Ngân Hàng
* **Giao diện:**
  * Hiển thị tách biệt 2 thẻ số dư lớn (`antd/Statistic`):
    * **Số Dư Khả Dụng (`availableBalance`):** Tiền từ các đơn hàng đã hoàn tất bảo hành 7 ngày, có thể rút ngay.
    * **Số Dư Đang Ký Quỹ (`escrowBalance`):** Tiền của các đơn hàng đang giao hoặc đang trong 7 ngày bảo hành.
  * Nút lớn **"RÚT TIỀN VỀ TÀI KHOẢN NGÂN HÀNG"** (mở form chọn ngân hàng, nhập số tài khoản, tên chủ tài khoản, số tiền muốn rút kiểm tra bằng `BigDecimal`).
  * Bảng lịch sử biến động số dư (`WalletTransaction`: Giải ngân từ Escrow, Rút tiền về ngân hàng).

### 7.2. Danh sách API sử dụng trong Tab 7 (`Xưởng Nghệ Nhân`)
| STT | Sub-tab | Chức năng trên UI | HTTP Method & Endpoint | Params / Payload | Quyền hạn |
| :---: | :--- | :--- | :--- | :--- | :---: |
| 1 | **Chung** | Lấy thông tin hồ sơ Nghệ nhân & Tổng quan xưởng | `GET /api/v1/artisan/dashboard/summary`<br>`PUT /api/v1/artisans/profile` | Lấy `artisanId` từ JWT | `ROLE_ARTISAN` |
| 2 | **7.1. SKU** | Tải ảnh (đã nén $\le 1.5\text{MB}$) & video lên MinIO S3 | `POST /api/v1/public/storage/upload/image`<br>`POST /api/v1/public/storage/upload/video` | `MultipartFile file` | `ROLE_ARTISAN` |
| 3 | **7.1. SKU** | Lấy danh sách tác phẩm (SKU) của nghệ nhân | `GET /api/v1/artisans/products` | Lấy `artisanId` từ JWT | `ROLE_ARTISAN` |
| 4 | **7.1. SKU** | Tạo mới / Cập nhật mẫu tác phẩm (SKU) | `POST /api/v1/products`<br>`PUT /api/v1/products/{id}` | `CreateProductRequest` | `ROLE_ARTISAN` |
| 5 | **7.1. Lô QR** | Khởi tạo lô Hộ chiếu & Sinh gói tem QR cho mẫu đã duyệt | `POST /api/v1/villages/passports/batch-generate` | `BatchGenerateRequest { productId, quantity, batchVideoUrl }` | `ROLE_ARTISAN` / `ROLE_VILLAGE_ADMIN` |
| 6 | **7.2. Đơn hàng** | Lấy danh sách đơn đặt hàng của xưởng | `GET /api/v1/artisan/orders` | Lấy `artisanId` từ JWT | `ROLE_ARTISAN` |
| 7 | **7.2. Đơn hàng** | Chuyển trạng thái đơn hàng trên Kanban (`CRAFTING`, `SHIPPED`) | `PUT /api/v1/artisan/orders/{orderId}/status` | `UpdateOrderStatusRequest { status, trackingNumber, note }` | `ROLE_ARTISAN` |
| 8 | **7.2. Đơn hàng** | Sinh mã vận đơn & Nhãn in gửi hàng VNPost | `POST /api/v1/artisan/orders/{orderId}/shipping-label` | `@PathVariable Long orderId` | `ROLE_ARTISAN` |
| 9 | **7.3. Soát vé** | Quét mã QR soát vé khách tham gia Tour tại xưởng | `POST /api/v1/tours/verify-ticket` | `VerifyTicketRequest { ticketQrCode }` | `ROLE_ARTISAN` / `ROLE_VILLAGE_ADMIN` |
| 10 | **7.4. Ví tiền** | Xem số dư Khả dụng, Số dư Ký quỹ & Lịch sử giao dịch ví | `GET /api/v1/artisan/wallet` | Lấy `artisanId` từ JWT | `ROLE_ARTISAN` |
| 11 | **7.4. Ví tiền** | Gửi lệnh rút tiền doanh thu về tài khoản ngân hàng | `POST /api/v1/artisan/wallet/withdraw` | `WithdrawRequest { amount, bankName, bankAccountNumber, bankAccountName, note }` | `ROLE_ARTISAN` |

---

## TAB 8: BAN QUẢN LÝ LÀNG NGHỀ — VILLAGE ADMIN PORTAL (`/village/*`)

* **File Component:** [`fe/src/modules/village/pages/VillageDashboardPage.tsx`](file:///d:/RND/fe/src/modules/village/pages/VillageDashboardPage.tsx), [`BatchManagementModal.tsx`](file:///d:/RND/fe/src/modules/passport/components/BatchManagementModal.tsx), [`QrExportModal.tsx`](file:///d:/RND/fe/src/modules/passport/components/QrExportModal.tsx)
* **Quyền truy cập:** Chỉ dành cho `ROLE_VILLAGE_ADMIN` và `ROLE_SUPER_ADMIN`.
* **Thẩm mỹ giao diện:** Đồng bộ hoàn toàn về bảng màu Đông Dương Đương Đại (`#8B1E1E`, `#1A365D`, `#FBF9F5`, bo góc `8px`), xóa bỏ các dải gradient xanh-tím-ngọc lệch tông hiện tại.

### 8.1. Mô tả Chi tiết Giao diện 5 Sub-tabs trong Tab 8 (`Quản Lý Làng Nghề`)

#### Sub-tab 8.1: Tổng Quan Làng Nghề & Thẩm Định Mẫu Tác Phẩm (SKU Review)
* **Giao diện:**
  * 4 Thẻ chỉ số thống kê của làng (`antd/Statistic`): Tổng số Nghệ nhân đã xác thực, Tổng số Mẫu tác phẩm (SKU), Số Lô Hộ chiếu đã cấp, Tổng số lượt quét QR toàn cầu.
  * Bảng `HeritageProTable` danh sách các mẫu SKU do nghệ nhân trong làng mới đăng ký (`PENDING_REVIEW`): Xem chi tiết ảnh, chất liệu, quy trình và bấm **"Phê Duyệt Chuẩn Làng Nghề (`APPROVE`)"** hoặc **"Từ Chối & Yêu Cầu Bổ Sung (`REJECT`)"**.

#### Sub-tab 8.2: Quản Lý Lô Xuất Xưởng, Phê Duyệt Merkle Root & Xuất Tem QR
* **Giao diện:**
  * Bảng quản lý các lô sản phẩm (`ProductBatch`) của làng nghề.
  * Nút **"Phê Duyệt Lô & Đẩy Merkle Root Lên Blockchain"**: Khi bấm, API phản hồi tức thì (`HTTP 200/202` $< 300\text{ms}$) và chạy `@Async` gom toàn bộ `verification_hash` của lô thành cây Merkle Root ghi lên mạng Polygon.
  * Nút **"Cập Nhật Video Tư Liệu Chế Tác Của Lô"** và nút **"Tải Gói Tem QR Vector (.ZIP/SVG)"** (`QrExportModal`) để chuyển cho xưởng in tem chống bóc.
  * Chức năng **"Thu Hồi Hộ Chiếu (`Revoke`)"** (xóa mềm kèm lý do thu hồi) khi phát hiện sản phẩm bị lỗi/vỡ hỏng.

#### Sub-tab 8.3: Quản Lý Danh Sách Nghệ Nhân Trực Thuộc Làng
* **Giao diện:**
  * Bảng danh sách nghệ nhân trong làng nghề (`HeritageProTable` phân trang 10 bản ghi, lọc debounce 500ms).
  * Nút **"Cấp Tài Khoản Cho Nghệ Nhân Cao Tuổi (Proxy Create)"**: Hỗ trợ Ban quản lý làng tạo giúp tài khoản và hồ sơ cho các nghệ nhân lớn tuổi không rành công nghệ.
  * Duyệt xác thực danh hiệu nghệ nhân (`VERIFIED`) hoặc tạm khóa khi vi phạm quy chế làng nghề.

#### Sub-tab 8.4: Quản Trị Nội Dung Cộng Đồng Của Làng (Tour, Quỹ Bảo Tồn, Bài Viết, Điểm Bản Đồ)
* **Giao diện:**
  * Cho phép Ban Quản lý Làng nghề trực tiếp Thêm / Sửa / Đóng các **Tour trải nghiệm**, **Chiến dịch gây quỹ bảo tồn**, **Bài viết tạp chí di sản** của làng mình, và **Duyệt các điểm bản đồ (`MapLocation`)** do du khách đề xuất nằm trong bán kính địa giới làng nghề.

#### Sub-tab 8.5: Hồ Sơ & Ranh Giới Địa Lý Làng Nghề
* **Giao diện:**
  * Form cập nhật lịch sử hình thành, năm thành lập, thông tin thờ tổ nghề, ảnh bìa làng nghề Việt Nam và tọa độ tâm / bán kính làng nghề trên bản đồ.

### 8.2. Danh sách API sử dụng trong Tab 8 (`Ban Quản Lý Làng Nghề`)
| STT | Sub-tab | Chức năng trên UI | HTTP Method & Endpoint | Params / Payload | Quyền hạn |
| :---: | :--- | :--- | :--- | :--- | :---: |
| 1 | **8.1 & 8.5** | Xem & Cập nhật hồ sơ Làng nghề của tôi + Thống kê | `GET /api/v1/villages/me`<br>`PUT /api/v1/villages/me`<br>`GET /api/v1/villages/statistics` | `UpdateVillageProfileRequest` | `ROLE_VILLAGE_ADMIN` |
| 2 | **8.1. SKU** | Lấy danh sách SKU chờ duyệt & Phê duyệt/Từ chối SKU | `GET /api/v1/villages/products/pending`<br>`PUT /api/v1/villages/products/{id}/approve` | `ApproveSkuRequest { approved, rejectionReason }` | `ROLE_VILLAGE_ADMIN` |
| 3 | **8.2. Lô QR** | Lấy danh sách Lô sản phẩm & Danh sách Hộ chiếu trong lô | `GET /api/v1/villages/batches`<br>`GET /api/v1/villages/batches/{batchId}/passports` | `?villageId=` | `ROLE_VILLAGE_ADMIN` |
| 4 | **8.2. Lô QR** | Duyệt Lô xuất xưởng & Kích hoạt `@Async` Merkle Root On-chain | `PUT /api/v1/villages/batches/{batchId}/review` | `BatchReviewRequest { action: "APPROVE" \| "REJECT", note }` | `ROLE_VILLAGE_ADMIN` |
| 5 | **8.2. Lô QR** | Cập nhật / Xóa Video tư liệu chế tác chung của Lô | `PUT /api/v1/villages/batches/{batchId}/media`<br>`DELETE /api/v1/villages/batches/{batchId}/media` | `{ videoUrl }` | `ROLE_VILLAGE_ADMIN` / `ROLE_ARTISAN` |
| 6 | **8.2. Lô QR** | Ghi thêm mốc sự kiện vận chuyển/kiểm định & Thu hồi Hộ chiếu | `POST /api/v1/passports/{serialNumber}/timeline-events`<br>`PUT /api/v1/villages/passports/{serialNumber}/revoke` | `TimelineEventRequest`<br>`RevokePassportRequest { reason }` | `ROLE_VILLAGE_ADMIN` |
| 7 | **8.3. Nghệ nhân** | Danh sách nghệ nhân, Tạo hộ tài khoản & Duyệt nghệ nhân | `GET /api/v1/villages/artisans`<br>`POST /api/v1/villages/artisans`<br>`PUT /api/v1/villages/artisans/{id}/review` | `ProxyArtisanCreateRequest`<br>`ReviewArtisanRequest` | `ROLE_VILLAGE_ADMIN` |
| 8 | **8.4. Cộng đồng** | Quản lý Bài viết, Tour, Quỹ bảo tồn & Duyệt điểm bản đồ của Làng | • `POST/PUT/DELETE /api/v1/villages/articles/**`<br>• `POST/PUT/DELETE /api/v1/villages/tours/**`<br>• `POST/PUT/DELETE /api/v1/villages/crowdfunding/**`<br>• `PUT/DELETE /api/v1/villages/map/{id}/**` | Các DTO tương ứng | `ROLE_VILLAGE_ADMIN` |

---

## TAB 9: CỔNG QUẢN TRỊ DI SẢN QUỐC GIA — SUPER ADMIN PORTAL (`/admin/*`)

* **File Component:** [`fe/src/modules/admin/pages/SuperAdminVillagesPage.tsx`](file:///d:/RND/fe/src/modules/admin/pages/SuperAdminVillagesPage.tsx)
* **Quyền truy cập:** Chỉ dành riêng cho `ROLE_SUPER_ADMIN`.
* **Cải tiến cốt lõi:** Xóa bỏ hoàn toàn sub-tab giả lập *"12/12 Node Consensus • Zero Carbon Heritage"*; thay bằng **Quản trị Tài khoản & Phân quyền Hệ thống (`UserController`)** và **Duyệt Điểm Di Tích Văn Hóa Cấp Quốc Gia (`MapLocationController`)** kết nối 100% API thật.

### 9.1. Mô tả Chi tiết Giao diện 3 Sub-tabs trong Tab 9 (`Quản Trị Quốc Gia`)

#### Sub-tab 9.1: Quản Lý Danh Mục Làng Nghề Toàn Quốc & Phê Duyệt Làng Nghề Mới
* **Giao diện:**
  * Bảng chuẩn `HeritageProTable` tuân thủ nghiêm ngặt Global Rules:
    * Phân trang mặc định 10 bản ghi/trang, Cột STT rộng `60px`, Cột Thao tác rộng `130px` dùng Icon thẳng hàng (Xem, Sửa, Duyệt, Xóa mềm).
    * Thanh lọc theo Vùng miền (`Bac_Bo`, `Trung_Bo`, `Nam_Bo`), Tỉnh/Thành phố, Trạng thái xác thực và Từ khóa (debounce 500ms, lấy state mới nhất qua `useStore.getState()`).
    * Tự động gọi `focusRowByTableAction` sau khi Thêm/Sửa/Xóa và `clearFocusedRow` khi Tìm kiếm/Làm mới.
  * Modal Thêm / Sửa Làng nghề có đầy đủ 2 nút `"LƯU DỮ LIỆU"` và `"THOÁT"`, trường mã `slug`/`code` tự động disable khi ở chế độ Sửa.

#### Sub-tab 9.2: Trung Tâm Giám Sát An Ninh QR, Chống Hàng Giả & Điểm Di Tích Quốc Gia
* **Giao diện:**
  * **Bảng Cảnh Báo Quét QR Bất Thường (`FLAGGED_ANOMALY`):** Liệt kê theo thời gian thực các Hộ chiếu di sản bị thuật toán Haversine phát hiện di chuyển bất khả thi ($V > 900\text{ km/h}$ hoặc $D > 100\text{ km}$ trong $< 5\text{ phút}$), hiển thị rõ tọa độ 2 điểm xung đột, vận tốc tính toán và nút **"Khóa / Thu Hồi Tem Khẩn Cấp"** hoặc **"Xác Nhận An Toàn"**.
  * **Bảng Duyệt Điểm Di Tích Văn Hóa - Lịch Sử Cấp Quốc Gia (`reviewScope = SUPER_ADMIN`):** Phê duyệt hoặc từ chối các điểm di tích ngoài phạm vi làng nghề do cộng đồng đề xuất.

#### Sub-tab 9.3: Quản Lý Người Dùng & Phân Quyền Hệ Thống (RBAC Management)
* **Giao diện:**
  * Bảng quản lý toàn bộ tài khoản người dùng trên hệ thống (`ROLE_CUSTOMER`, `ROLE_ARTISAN`, `ROLE_VILLAGE_ADMIN`, `ROLE_SUPER_ADMIN`).
  * Hỗ trợ tìm kiếm theo tên/email/số điện thoại, lọc theo vai trò, cấp quyền Quản lý Làng nghề cho tài khoản đại diện, hoặc khóa mềm (`DELETED` / `INACTIVE`) các tài khoản vi phạm.

### 9.2. Danh sách API sử dụng trong Tab 9 (`Quản Trị Quốc Gia`)
| STT | Sub-tab | Chức năng trên UI | HTTP Method & Endpoint | Params / Payload | Quyền hạn |
| :---: | :--- | :--- | :--- | :--- | :---: |
| 1 | **9.1. Làng nghề** | Lấy danh sách Làng nghề toàn quốc & Làng nghề chờ duyệt | `GET /api/v1/public/villages`<br>`GET /api/v1/admin/villages/pending` | Không | `ROLE_SUPER_ADMIN` |
| 2 | **9.1. Làng nghề** | Thêm mới / Cập nhật / Xóa mềm Làng nghề | `POST /api/v1/admin/villages`<br>`PUT /api/v1/admin/villages/{id}`<br>`DELETE /api/v1/admin/villages/{id}` | `CreateVillageRequest` | `ROLE_SUPER_ADMIN` |
| 3 | **9.1. Làng nghề** | Thẩm định & Cấp chứng nhận Làng nghề lên cổng quốc gia | `PUT /api/v1/admin/villages/{id}/verify` | `VerifyVillageRequest { status, verificationNote }` | `ROLE_SUPER_ADMIN` |
| 4 | **9.2. An ninh QR** | Lấy danh sách các lượt quét & Hộ chiếu cảnh báo giả mạo | `GET /api/v1/admin/passports/anomalies` *(Bổ sung mới)* | `?page=0&size=10` | `ROLE_SUPER_ADMIN` |
| 5 | **9.2. An ninh QR** | Thu hồi khẩn cấp Hộ chiếu bị nhân bản lậu | `PUT /api/v1/villages/passports/{serialNumber}/revoke` | `RevokePassportRequest { reason }` | `ROLE_SUPER_ADMIN` |
| 6 | **9.2. Bản đồ** | Duyệt / Từ chối điểm Di tích Văn hóa cấp Quốc gia | `PUT /api/v1/admin/map/{id}/review` | `ReviewMapLocationActionRequest` | `ROLE_SUPER_ADMIN` |
| 7 | **9.3. Người dùng** | Danh sách người dùng phân trang & Lọc theo Role | `GET /api/v1/users` | `?keyword=&role=&page=0&size=10` | `ROLE_SUPER_ADMIN` |
| 8 | **9.3. Người dùng** | Tạo mới / Cập nhật Role / Xóa mềm tài khoản người dùng | `POST /api/v1/users`<br>`PUT /api/v1/users/{id}`<br>`DELETE /api/v1/users/{id}` | `CreateUserRequest`<br>`UpdateUserRequest` | `ROLE_SUPER_ADMIN` |
