import React, { useState, useRef, useEffect } from 'react';
import { ZoomIn, ShieldCheck } from 'lucide-react';
import { SmartImage, isTrustedImageUrl } from '../common/SmartImage';

export interface ArtworkGalleryItem {
  src: string;
  label: string;
}

interface ArtworkMagnifierProps {
  mainImage: string;
  artworkName: string;
  category?: string;
  gallery?: ArtworkGalleryItem[];
}

export const ArtworkMagnifier: React.FC<ArtworkMagnifierProps> = ({
  mainImage,
  artworkName,
  category = 'CERAMIC',
  gallery
}) => {
  const [activeImage, setActiveImage] = useState(mainImage);
  const [showMagnifier, setShowMagnifier] = useState(false);
  const [magnifierPosition, setMagnifierPosition] = useState({ x: 50, y: 50 });
  const [cursorPosition, setCursorPosition] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setActiveImage(mainImage);
  }, [mainImage]);

  const galleryImages: ArtworkGalleryItem[] =
    gallery && gallery.length > 0
      ? gallery
      : [
          { src: mainImage, label: 'Góc chính diện hiện vật' },
          { src: mainImage, label: 'Cận cảnh hoa văn chế tác thủ công' },
          { src: mainImage, label: 'Chi tiết bề mặt chất liệu truyền thống' },
          { src: mainImage, label: 'Dấu mộc nghệ nhân dưới đáy tác phẩm' },
        ];

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const { top, left, width, height } = containerRef.current.getBoundingClientRect();
    const x = e.clientX - left;
    const y = e.clientY - top;

    if (x < 0 || y < 0 || x > width || y > height) {
      setShowMagnifier(false);
      return;
    }

    setShowMagnifier(true);
    setCursorPosition({ x, y });

    const xPercent = Math.max(0, Math.min(100, (x / width) * 100));
    const yPercent = Math.max(0, Math.min(100, (y / height) * 100));
    setMagnifierPosition({ x: xPercent, y: yPercent });
  };

  return (
    <div className="space-y-4">
      {/* Khung ảnh chính tích hợp kính lúp quang học 400% */}
      <div
        ref={containerRef}
        className="relative h-[440px] sm:h-[500px] w-full bg-[#FBF9F5] rounded-2xl overflow-hidden border border-[#E5DCCB] shadow-sm flex items-center justify-center cursor-crosshair group select-none"
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setShowMagnifier(false)}
      >
        <SmartImage
          src={activeImage}
          alt={artworkName}
          category={category}
          className="max-h-[90%] max-w-[90%] object-contain rounded-xl shadow-md transition-transform duration-300"
        />

        {/* Kính lúp phóng đại quang học 400% */}
        {showMagnifier && (
          <div
            className="absolute pointer-events-none w-52 h-52 rounded-full border-4 border-[#B7791F] shadow-2xl overflow-hidden z-20 bg-no-repeat bg-[#FBF9F5]"
            style={{
              top: `${cursorPosition.y - 104}px`,
              left: `${cursorPosition.x - 104}px`,
              // Chỉ hiển thị ảnh thuộc whitelist host (SPEC §3.1.2); nguồn ngoài → nền giấy dó
              backgroundImage: isTrustedImageUrl(activeImage) ? `url(${activeImage})` : undefined,
              backgroundSize: '400%',
              backgroundPosition: `${magnifierPosition.x}% ${magnifierPosition.y}%`,
            }}
          />
        )}

        {/* Huy hiệu Bảo Chứng Di Sản Việt */}
        <div className="absolute top-4 left-4 bg-[#8B1E1E] text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-sm border border-[#B7791F]/50">
          <ShieldCheck className="w-3.5 h-3.5 text-[#F3D279]" />
          <span>Bảo Chứng Di Sản Việt • Kính Lúp 400%</span>
        </div>

        <div className="absolute bottom-4 left-4 right-4 sm:right-auto bg-white/95 backdrop-blur-xs px-3.5 py-1.5 rounded-lg text-xs text-[#1A365D] font-medium flex items-center gap-1.5 shadow-xs border border-[#E5DCCB]">
          <ZoomIn className="w-3.5 h-3.5 text-[#8B1E1E] shrink-0" />
          <span>Di chuột trên ảnh để soi chi tiết từng đường nét chế tác thủ công (Zoom 400%)</span>
        </div>
      </div>

      {/* Thư viện đa góc chụp hiện vật */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {galleryImages.map((img, idx) => {
          const isSelected = activeImage === img.src && idx === 0;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => setActiveImage(img.src)}
              className={`flex items-center gap-2.5 p-2 rounded-xl border text-xs transition-all text-left cursor-pointer ${
                isSelected
                  ? 'bg-white border-[#8B1E1E] ring-1 ring-[#8B1E1E]/25 shadow-xs'
                  : 'bg-white/80 hover:bg-white border-[#E5DCCB]'
              }`}
            >
              <SmartImage
                src={img.src}
                alt={img.label}
                category={category}
                className="w-11 h-11 object-cover rounded-lg border border-[#E5DCCB] shrink-0"
              />
              <span className="font-medium text-[#1F2937] line-clamp-2 leading-snug">{img.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
