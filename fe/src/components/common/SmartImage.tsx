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
      onError={() => {
        if (imgSrc !== resolvedFallback) {
          setImgSrc(resolvedFallback);
        }
      }}
      className={className}
      {...rest}
    />
  );
};

export default SmartImage;
