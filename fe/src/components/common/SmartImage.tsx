import React, { useState, useEffect } from 'react';
import { getHeritageFallbackByCategory, HeritageCraftCategory } from '../../constants/vietnamHeritageMedia';

export interface SmartImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallbackSrc?: string;
  category?: HeritageCraftCategory | string;
  fallbackCategory?: HeritageCraftCategory | string;
  priority?: boolean;
}

const ALLOWED_IMAGE_PATTERNS = [
  '/images/',
  '/media/',
  'data:image/',
  'upload.wikimedia.org',
  'commons.wikimedia.org',
  'localhost:9000',
  'minio:9000',
  'disan360.cloud',
  'img.vietqr.io',
  'api.vietqr.io',
  'api.qrserver.com',
  'bwipjs-api.metafloor.com',
  'tile.openstreetmap.org',
  'mt1.google.com',
  'server.arcgisonline.com',
];

const INLINE_SVG_FALLBACK =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300" fill="%23FBF9F5"><rect width="400" height="300" fill="%23FBF9F5"/><rect x="40" y="30" width="320" height="240" rx="8" fill="%23F0ECE1" stroke="%23D4C5A9" stroke-width="2"/><circle cx="200" cy="130" r="45" fill="%23E2D7C0"/><path d="M120 230 L170 170 L210 210 L250 160 L300 230 Z" fill="%23C2B295"/><text x="200" y="260" fill="%238B1E1E" font-family="sans-serif" font-size="13" font-weight="bold" text-anchor="middle">Di sản Văn hóa Việt Nam</text></svg>';

export function isTrustedImageUrl(url?: string): boolean {
  if (!url || !url.trim()) return false;
  return ALLOWED_IMAGE_PATTERNS.some((pattern) => url.includes(pattern));
}

export const SmartImage: React.FC<SmartImageProps> = ({
  src,
  fallbackSrc,
  category,
  fallbackCategory,
  priority = false,
  alt = 'Tác phẩm di sản văn hóa Việt Nam',
  className = '',
  loading,
  fetchPriority,
  ...rest
}) => {
  const resolvedFallback = fallbackSrc || getHeritageFallbackByCategory(category || fallbackCategory);
  const isForeignOrInvalid = (url?: string) => !isTrustedImageUrl(url);

  const [imgSrc, setImgSrc] = useState<string>(
    isForeignOrInvalid(src) ? resolvedFallback : (src as string)
  );

  useEffect(() => {
    setImgSrc(isForeignOrInvalid(src) ? resolvedFallback : (src as string));
  }, [src, resolvedFallback]);

  const resolvedLoading: 'eager' | 'lazy' = priority ? 'eager' : (loading ?? 'lazy');
  const resolvedFetchPriority = priority ? 'high' : fetchPriority;

  return (
    <img
      src={imgSrc}
      alt={alt}
      loading={resolvedLoading}
      fetchPriority={resolvedFetchPriority}
      decoding="async"
      onError={(e) => {
        if (imgSrc !== resolvedFallback) {
          setImgSrc(resolvedFallback);
        } else {
          e.currentTarget.src = INLINE_SVG_FALLBACK;
        }
      }}
      className={className}
      {...rest}
    />
  );
};

export default SmartImage;
