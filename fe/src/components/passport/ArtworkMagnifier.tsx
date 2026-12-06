import React, { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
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
  gallery,
}) => {
  const { t } = useTranslation('discovery');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [activeImage, setActiveImage] = useState(mainImage);
  const [showMagnifier, setShowMagnifier] = useState(false);
  const [magnifierPosition, setMagnifierPosition] = useState({ x: 50, y: 50 });
  const [cursorPosition, setCursorPosition] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSelectedIndex(0);
    setActiveImage(mainImage);
  }, [mainImage]);

  const galleryImages: ArtworkGalleryItem[] =
    gallery && gallery.length > 0
      ? gallery
      : [
          { src: mainImage, label: t('magnifier.angleFront') },
          { src: mainImage, label: t('magnifier.anglePattern') },
          { src: mainImage, label: t('magnifier.angleSurface') },
          { src: mainImage, label: t('magnifier.angleStamp') },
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
        className="relative h-[440px] sm:h-[500px] w-full bg-heritage-paperWarm rounded-2xl overflow-hidden border border-heritage-border shadow-heritage-card flex items-center justify-center cursor-crosshair group select-none"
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
            className="absolute pointer-events-none w-52 h-52 rounded-full border-4 border-heritage-bronze shadow-2xl overflow-hidden z-20 bg-no-repeat bg-heritage-paperWarm"
            style={{
              top: `${cursorPosition.y - 104}px`,
              left: `${cursorPosition.x - 104}px`,
              backgroundImage: isTrustedImageUrl(activeImage) ? `url(${activeImage})` : undefined,
              backgroundSize: '400%',
              backgroundPosition: `${magnifierPosition.x}% ${magnifierPosition.y}%`,
            }}
          />
        )}

        {/* Huy hiệu Bảo Chứng Di Sản Việt */}
        <div className="absolute top-4 left-4 bg-heritage-red text-heritage-paper px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 border border-heritage-bronze/50">
          <ShieldCheck className="w-3.5 h-3.5 text-heritage-goldLight shrink-0" aria-hidden="true" />
          <span>{t('magnifier.badge')}</span>
        </div>

        <div className="absolute bottom-4 left-4 right-4 sm:right-auto bg-heritage-surfaceElevated px-3.5 py-1.5 rounded-lg text-xs text-heritage-indigo font-medium flex items-center gap-1.5 border border-heritage-border">
          <ZoomIn className="w-3.5 h-3.5 text-heritage-red shrink-0" aria-hidden="true" />
          <span>{t('magnifier.hint')}</span>
        </div>
      </div>

      {/* Thư viện đa góc chụp hiện vật */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {galleryImages.map((img, idx) => {
          const isSelected = selectedIndex === idx;
          return (
            <button
              key={`${idx}-${img.label}`}
              type="button"
              aria-pressed={isSelected}
              onClick={() => {
                setSelectedIndex(idx);
                setActiveImage(img.src);
              }}
              className={`flex items-center gap-2.5 p-2 rounded-xl border text-xs transition-colors text-left cursor-pointer ${
                isSelected
                  ? 'bg-heritage-surfaceElevated border-heritage-red ring-1 ring-heritage-red/30'
                  : 'bg-heritage-surfaceElevated/80 hover:bg-heritage-surfaceElevated border-heritage-border'
              }`}
            >
              <SmartImage
                src={img.src}
                alt={img.label}
                category={category}
                className="w-11 h-11 object-cover rounded-lg border border-heritage-border shrink-0"
              />
              <span className="font-medium text-heritage-ink line-clamp-2 leading-snug">{img.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
