import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Eye, ShoppingBag, ShieldCheck, Heart } from 'lucide-react';
import { SmartImage } from '../../../components/common/SmartImage';
import { Product } from '../../../services/heritageApi';
import { VIETNAM_PRODUCT_IMAGES } from '../../../constants/vietnamHeritageMedia';
import { getCategoryNameByCategoryId } from '../../../constants/imageRegistry';

export interface ProductCardProps {
  product: Product;
  onAddToCart?: (product: Product) => void;
  isLiked?: boolean;
  onToggleLike?: (productId: number) => void;
}

type ProductWithOptionalFlatMeta = Product & {
  artisanName?: string;
  villageName?: string;
};

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onAddToCart,
  isLiked = false,
  onToggleLike,
}) => {
  const { t } = useTranslation('commerce');
  const extendedProduct = product as ProductWithOptionalFlatMeta;

  // Fallback ảnh theo categoryId chuẩn (§2.3.1): đúng chất liệu, không lẫn nhóm nghề
  const fallbackCat =
    product.categoryId != null && product.categoryId > 0
      ? String(product.categoryId)
      : 'DEFAULT';

  const artisanName =
    product.artisan?.user?.fullName ||
    extendedProduct.artisanName ||
    t('card.defaultArtisan', 'Nghệ nhân ưu tú');
  const villageName =
    product.artisan?.craftVillage?.name ||
    extendedProduct.villageName ||
    t('card.defaultVillage');
  const passportCode =
    product.passportCode || `VN-${product.slug?.toUpperCase().slice(0, 6) || 'HERITAGE'}`;

  const categoryName = getCategoryNameByCategoryId(product.categoryId);
  const productPath = `/products/${product.slug || product.id}`;

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

  return (
    <article className="bg-heritage-surfaceElevated rounded-xl border border-heritage-border hover:border-heritage-borderStrong transition-colors duration-200 flex flex-col justify-between h-full group overflow-hidden font-sans text-[13px]">
      {/* 1. Khu Vực Trình Diễn Tác Phẩm Nghệ Thuật */}
      <div>
        <div className="relative h-64 w-full bg-heritage-surface overflow-hidden">
          <Link
            to={productPath}
            aria-label={t('card.viewProductAria', { name: product.name })}
            className="block w-full h-full focus-visible:outline-2 focus-visible:outline-heritage-red focus-visible:outline-offset-[-2px]"
          >
            <SmartImage
              src={product.imageUrl || VIETNAM_PRODUCT_IMAGES.TC001}
              alt={product.name}
              category={fallbackCat}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 motion-reduce:transition-none"
            />
          </Link>

          {/* Tem Triện Son Đỏ Bảo Chứng Hộ Chiếu */}
          <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 px-2.5 py-1 bg-heritage-red text-heritage-paper rounded text-xs font-semibold pointer-events-none">
            <ShieldCheck className="w-3.5 h-3.5 text-heritage-goldLight shrink-0" aria-hidden="true" />
            <span>{t('card.shaBadge')}</span>
          </div>

          {/* Nút Yêu Thích */}
          {onToggleLike && (
            <button
              type="button"
              onClick={() => onToggleLike(product.id)}
              aria-label={isLiked ? t('card.unlikeAria') : t('card.likeAria')}
              aria-pressed={isLiked}
              className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-heritage-surfaceElevated/95 flex items-center justify-center text-heritage-subtext hover:text-heritage-red hover:bg-heritage-paper transition-colors border border-heritage-border cursor-pointer"
            >
              <Heart
                className={`w-4 h-4 ${isLiked ? 'fill-heritage-red text-heritage-red' : ''}`}
                aria-hidden="true"
              />
            </button>
          )}

          {/* Nhãn Hộ Chiếu & Làng Nghề Ở Đáy Ảnh */}
          <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between gap-2 text-xs font-medium bg-heritage-inkDark/90 text-heritage-paper px-2.5 py-1 rounded pointer-events-none">
            <span className="truncate max-w-[150px]">{villageName}</span>
            <span className="font-mono text-heritage-goldLight font-bold shrink-0 tabular-nums">
              {passportCode}
            </span>
          </div>
        </div>

        {/* 2. Nội Dung Giám Tuyển Tác Phẩm */}
        <div className="p-4">
          <div className="flex items-center justify-between gap-2 text-xs text-heritage-subtext mb-1.5 font-medium">
            <span className="text-heritage-red font-semibold shrink-0">{categoryName}</span>
            <span className="truncate">
              {t('card.artisanPrefix')}{' '}
              <strong className="text-heritage-indigo font-bold">{artisanName}</strong>
            </span>
          </div>

          <h3 className="text-[15px] font-bold text-heritage-indigo leading-snug mb-2 min-h-[42px]">
            <Link
              to={productPath}
              className="line-clamp-2 hover:text-heritage-red transition-colors focus-visible:outline-2 focus-visible:outline-heritage-red rounded"
            >
              {product.name}
            </Link>
          </h3>

          <p className="text-xs text-heritage-subtext line-clamp-2 leading-relaxed mb-3">
            {product.description || t('card.defaultDesc')}
          </p>

          <div className="text-base font-bold text-heritage-red tabular-nums">
            {formatPrice(product.price)}
          </div>
        </div>
      </div>

      {/* 3. Chân Thẻ Cố Định Đáy (Bottom Pinned Actions) */}
      <div className="p-4 pt-0">
        <div className="flex items-center gap-2 border-t border-heritage-border pt-3">
          <Link
            to={productPath}
            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border border-heritage-indigo text-heritage-indigo hover:bg-heritage-indigo/5 text-xs font-bold transition-colors"
          >
            <Eye className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{t('card.viewDetails')}</span>
          </Link>

          {onAddToCart && (
            <button
              type="button"
              onClick={() => onAddToCart(product)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-heritage-red hover:bg-heritage-hoverRed text-heritage-paper text-xs font-bold transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-heritage-goldLight shrink-0" aria-hidden="true" />
              <span>{t('card.orderArtwork')}</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
};
