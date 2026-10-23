import React, { useState, useEffect } from 'react';
import { getHeritageFallbackByCategory, HeritageCraftCategory } from '../../constants/vietnamHeritageMedia';

export interface SmartImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallbackSrc?: string;
  category?: HeritageCraftCategory | string;
  fallbackCategory?: HeritageCraftCategory | string;
}

const BANNED_FOREIGN_PATTERNS = [
  '1618221195710', // Sofa châu Âu
  '1509042239860', // Cà phê Latte
  '1544717305',    // Phụ nữ phương Tây
  '1573496359142', // Doanh nhân phương Tây
  '1507003211169', // Đàn ông phương Tây
];

const INLINE_SVG_FALLBACK =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300" fill="%23FBF9F5"><rect width="400" height="300" fill="%23FBF9F5"/><rect x="40" y="30" width="320" height="240" rx="8" fill="%23F0ECE1" stroke="%23D4C5A9" stroke-width="2"/><circle cx="200" cy="130" r="45" fill="%23E2D7C0"/><path d="M120 230 L170 170 L210 210 L250 160 L300 230 Z" fill="%23C2B295"/><text x="200" y="260" fill="%238B1E1E" font-family="Tahoma" font-size="13" font-weight="bold" text-anchor="middle">Di sản Văn hóa Việt Nam</text></svg>';

export const SmartImage: React.FC<SmartImageProps> = ({
  src,
  fallbackSrc,
  category,
  fallbackCategory,
  alt = 'Tác phẩm di sản văn hóa Việt Nam',
  className = '',
  ...rest
}) => {
  const resolvedFallback = fallbackSrc || getHeritageFallbackByCategory(category || fallbackCategory);

  const isForeignOrInvalid = (url?: string) => {
    if (!url || !url.trim()) return true;
    return BANNED_FOREIGN_PATTERNS.some((pattern) => url.includes(pattern));
  };

  const [imgSrc, setImgSrc] = useState<string>(
    isForeignOrInvalid(src) ? resolvedFallback : (src as string)
  );

  useEffect(() => {
    setImgSrc(isForeignOrInvalid(src) ? resolvedFallback : (src as string));
  }, [src, resolvedFallback]);

  return (
    <img
      src={imgSrc}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={(e) => {
        if (imgSrc !== resolvedFallback) {
          setImgSrc(resolvedFallback);
        } else {
          // Fallback cấp 2 nếu cả ảnh chính lẫn URL fallback ngoài đều gặp sự cố
          (e.currentTarget as HTMLImageElement).src = INLINE_SVG_FALLBACK;
        }
      }}
      className={className}
      {...rest}
    />
  );
};

export default SmartImage;
