# Kế Hoạch Triển Khai Kỹ Thuật Chi Tiết: Tái Thiết Kế Giao Diện Di Sản Làng Nghề
## Tham chiếu Đặc Tả: [SPEC.md](file:///D:/RND/SPEC.md) (SPEC-FULL-APP-REDESIGN-2026)

---

## 1. Sơ Đồ Phụ Thuộc Lát Cắt Dọc (Vertical Slice Dependency Graph)

```
[Phase 1: Mặt Tiền Di Sản]
   Task 1.1 (Landing Page Hero & Giám Tuyển)
      │
      ▼
   Task 1.2 (Thẻ Tác Phẩm Nghệ Thuật ProductCard)
      │
      ▼
   Task 1.3 (Chợ Di Sản & Bộ Lọc Chạm 8 Nhóm Nghề)
      │
      ▼
[Phase 2: Bản Đồ & Trải Nghiệm Khám Phá Di Sản]
   Task 2.1 (Bản Đồ Leaflet 2-Finger Gesture & Marker Mộc)
      │
      ▼
   Task 2.2 (Trang Hộ Chiếu Chứng Thư Triện Son)
      │
      ▼
[Phase 3: Không Gian Chuyên Môn & Trợ Năng Thực Địa]
   Task 3.1 (Studio Nghệ Nhân: Nút $\ge 48$px, Font $\ge 16$px & Voice-to-Text)
      │
      ▼
   Task 3.2 (Bàn Làm Việc HDV: QR Ngoài Trời & Nén Ảnh Camera)
      │
      ▼
   Task 3.3 (Cổng Quản Lý Làng: Thẩm Định Lô & Duyệt Nghệ Nhân)
      │
      ▼
[Phase 4: Quality Gate & Kiểm Tra Toàn Diện]
   Task 4.1 (Quét Sạch AI Artifacts & Regression Type Check)
```

---

## 2. Nguyên Tắc Kiểm Soát Phạm Vi Mỗi Task
1. **Quy mô tập tin:** Mỗi task chỉ tác động tối đa từ 1 đến 3 file liên quan trực tiếp.
2. **Tính độc lập:** Mỗi task sau khi hoàn thành để lại hệ thống ở trạng thái hoạt động tốt, không đứt gãy code, vượt qua kiểm tra tĩnh `npm run check:types --prefix fe`.
3. **Tiêu chí nghiệm thu (AC):** Mỗi task có tối thiểu 2-3 điều kiện kiểm thử đo lường được (Testable & Measurable).
