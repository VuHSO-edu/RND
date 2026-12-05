/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Bảng màu Neo-Heritage — khớp 100% giá trị DESIGN.md (đã hợp nhất 2 cặp token trùng lặp).
        // Chú thích (/90, /5, /10...) bọc Tailwind trên từng token cho phép tỷ lệ alpha theo đúng ngữ cảnh.
        heritage: {
          paper: '#FDFBF7',      // Nền giấy Dó cổ truyền — DESIGN.md
          paperWarm: '#FBF9F5',  // Nền Giấy Dó ấm (panel, form chuẩn) — DESIGN.md §2
          surface: '#F5EFE6',    // Nền bề mặt thẻ card, modal
          surfaceCard: '#F5EFE6',
          border: '#E8DEC8',     // Viền mảnh ánh đồng (duy nhất — thay cho #E5DCCB trùng lặp)
          red: '#8B1E1E',        // Đỏ son / Chu sa (Màu nhấn CTA chính) — DESIGN.md
          hoverRed: '#731818',   // Đỏ son hover
          redBright: '#A92525',  // Đỏ sáng trên nền tối (hover của button trong band chàm)
          gold: '#C59A3F',       // Vàng đồng hoàng gia (Huy hiệu, điểm nhấn)
          hoverGold: '#B08832',  // Vàng đồng hover
          goldLight: '#F3D279',  // Vàng nhạt — icon trên nền đỏ/chàm
          bronze: '#B7791F',     // Huy hiệu & viền đồng — DESIGN.md
          indigo: '#1A365D',     // Chàm sẫm Thăng Long — DESIGN.md (Chữ chính & Header)
          inkDark: '#1C2D37',    // Chàm đen trầm (body, sidebar)
          ink: '#1F2937',        // Chữ mặc định nội dung — DESIGN.md
          subtext: '#5C5346',    // Xám ấm cho văn bản phụ (khớp .text-heritage-subtext)
          success: '#2D6A4F',    // Xanh ngọc bích Celadon (Chứng thực, thành công)
          terracotta: '#C53030', // Đỏ gạch son đất nung / cảnh báo — DESIGN.md
          celadon: '#2C7A7B',    // Xanh men ngọc (bảo chứng, thành công phụ)
          brass: '#D69E2E',      // Vàng đồng cổ
          gray: '#F0F2F5',       // Xám nhạt nền form chuẩn
          dark: '#1C2D37'        // Đen trầm chàm (alias inkDark)
        }
      },
      fontFamily: {
        heading: ['"Playfair Display"', 'Merriweather', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        serif: ['"Playfair Display"', 'Merriweather', 'serif'],
      },
      boxShadow: {
        'heritage-card': '0 4px 20px -2px rgba(28, 45, 55, 0.06), 0 2px 6px -1px rgba(28, 45, 55, 0.03)',
        'heritage-modal': '0 25px 50px -12px rgba(28, 45, 55, 0.35)',
      },
      zIndex: {
        'modal-backdrop': '9990',
        'modal': '9999',
        'toast': '10000',
      }
    },
  },
  plugins: [],
}
