/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Bảng màu Neo-Heritage — khớp 100% giá trị DESIGN.md & tokens.css
        heritage: {
          paper: '#FDFBF7',         // Nền giấy Dó cổ truyền — DESIGN.md
          paperWarm: '#FBF9F5',     // Nền Giấy Dó ấm (panel, form chuẩn) — DESIGN.md §2
          surface: '#F5EFE6',       // Nền bề mặt phân cấp
          surfaceCard: '#F5EFE6',
          surfaceElevated: '#FFFDF9', // Bề mặt card/modal thay thế trắng thuần (Gate 7a)
          surfaceMuted: '#F5F5F5',  // Nền trường Read-only (AGENTS.md §2)
          border: '#E8DEC8',        // Viền mảnh ánh đồng duy nhất
          borderStrong: '#D4C5A9',  // Viền đồng đậm hơn cho khung nhấn
          red: '#8B1E1E',           // Đỏ son / Chu sa (Màu nhấn CTA chính) — DESIGN.md
          hoverRed: '#731818',      // Đỏ son hover
          redBright: '#A92525',     // Đỏ sáng trên nền tối
          gold: '#C59A3F',          // Vàng đồng hoàng gia (Huy hiệu, điểm nhấn)
          hoverGold: '#B08832',     // Vàng đồng hover
          goldHover: '#B0852F',     // Vàng đồng hover (alias chuẩn hóa)
          goldLight: '#F3D279',     // Vàng nhạt — icon/chữ nhấn trên nền đỏ/chàm
          bronze: '#B7791F',        // Huy hiệu & viền đồng — DESIGN.md
          redDeep: '#731818',       // Đỏ son đậm hover/active
          indigo: '#1A365D',        // Chàm sẫm Thăng Long — DESIGN.md (Chữ chính & Header)
          indigoDeep: '#142A4A',    // Nền header sidebar Admin
          indigoInk: '#122028',     // Chàm đậm nhất hover
          inkDark: '#1C2D37',       // Chàm đen trầm (body, sidebar)
          ink: '#1F2937',           // Chữ mặc định nội dung — DESIGN.md
          subtext: '#5C5346',       // Xám ấm cho văn bản phụ (tương phản >= 4.5:1 trên Giấy Dó)
          success: '#2D6A4F',       // Xanh ngọc bích Celadon (Chứng thực, thành công)
          terracotta: '#C53030',    // Đỏ gạch son đất nung / cảnh báo — DESIGN.md
          danger: '#C53030',        // Alias cảnh báo lỗi
          dangerHover: '#9B2C2C',   // Hover nút cảnh báo
          dangerTint: '#FFF5F5',    // Nền nhạt thông báo lỗi
          dangerBorder: '#FEB2B2',  // Viền thông báo lỗi
          celadon: '#2C7A7B',       // Xanh men ngọc (bảo chứng, thành công phụ)
          celadonHover: '#236364',
          brass: '#D69E2E',         // Vàng đồng cổ
          gray: '#F0F2F5',          // Xám nhạt nền form chuẩn
          dark: '#1C2D37',          // Đen trầm chàm (alias inkDark)
          backdrop: 'rgba(20, 42, 74, 0.62)'
        }
      },
      fontFamily: {
        heading: ['"Playfair Display"', '"Times New Roman"', '"Palatino Linotype"', 'Cambria', 'serif'],
        sans: ['"Be Vietnam Pro"', '"Segoe UI"', 'Arial', 'sans-serif'],
        serif: ['"Playfair Display"', '"Times New Roman"', '"Palatino Linotype"', 'Cambria', 'serif'],
      },
      boxShadow: {
        'heritage-card': '0 4px 20px -2px rgba(28, 45, 55, 0.06), 0 2px 6px -1px rgba(28, 45, 55, 0.03)',
        'heritage-modal': '0 25px 50px -12px rgba(28, 45, 55, 0.35)',
      },
      zIndex: {
        'modal-backdrop': '9990',
        'modal': '9999',
        'toast': '10000',
        'confirm': '10010',
      }
    },
  },
  plugins: [],
}
