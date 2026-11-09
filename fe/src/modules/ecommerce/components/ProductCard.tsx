import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, ShoppingBag, ShieldCheck, Heart } from 'lucide-react';
import { SmartImage } from '../../../components/common/SmartImage';
import { Product } from '../../../services/heritageApi';
import { VIETNAM_PRODUCT_IMAGES } from '../../../constants/vietnamHeritageMedia';

export interface ProductCardProps {
  product: Product;
  onAddToCart?: (product: Product) => void;
  isLiked?: boolean;
  onToggleLike?: (productId: number) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onAddToCart,
  isLiked = false,
  onToggleLike
}) => {
  const navigate = useNavigate();

  const fallbackCat =
    product.categoryId === 2
      ? 'SILK'
      : product.categoryId === 3
      ? 'BAMBOO'
      : product.categoryId === 4
      ? 'LACQUER'
      : product.categoryId === 5
      ? 'WOOD'
      : product.categoryId === 6
      ? 'BRONZE'
      : 'CERAMIC';

  const artisanName = product.artisan?.user?.fullName || (product as any).artisanName || 'Nghệ nhân ưu tú';
  const villageName = product.artisan?.craftVillage?.name || (product as any).villageName || 'Làng nghề truyền thống';
  const passportCode = product.passportCode || `VN-${product.slug?.toUpperCase().slice(0, 6) || 'HERITAGE'}`;

  const categoryName = 
    product.categoryId === 2 ? 'Lụa Tơ Tằm' :
    product.categoryId === 3 ? 'Mây Tre Đan' :
    product.categoryId === 4 ? 'Sơn Mài' :
    product.categoryId === 5 ? 'Mộc Mỹ Nghệ' :
    product.categoryId === 6 ? 'Đúc Đồng' : 'Gốm Sứ Men Cổ';

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  };

  return (
    <div className="bg-[#FDFBF7] rounded-[10px] border border-[#E5DCCB] shadow-2xs hover:shadow-xs transition-all duration-300 flex flex-col justify-between h-full group overflow-hidden font-tahoma text-[13px]">
      {/* 1. Khu Vực Trình Diễn Tác Phẩm Nghệ Thuật */}
      <div>
        <div 
          onClick={() => navigate(`/products/${product.slug || product.id}`)}
          className="relative h-64 w-full bg-[#F5EFE6] overflow-hidden cursor-pointer"
        >
          <SmartImage
            src={product.imageUrl || VIETNAM_PRODUCT_IMAGES.TC001}
            alt={product.name}
            category={fallbackCat}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />

          {/* Tem Triện Son Đỏ Bảo Chứng Hộ Chiếu On-chain */}
          <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 px-2.5 py-1 bg-[#8B1E1E] text-white rounded-[4px] shadow-xs text-[10px] font-bold uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5 text-[#F3D279]" />
            <span>Bảo Chứng SHA-256</span>
          </div>

          {/* Nút Yêu Thích */}
          {onToggleLike && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleLike(product.id);
              }}
              className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/90 backdrop-blur-xs flex items-center justify-center text-[#5C5346] hover:text-[#8B1E1E] hover:bg-white transition-colors shadow-2xs cursor-pointer"
            >
              <Heart className={`w-4 h-4 ${isLiked ? 'fill-[#8B1E1E] text-[#8B1E1E]' : ''}`} />
            </button>
          )}

          {/* Nhãn Hộ Chiếu & Làng Nghề Ở Đáy Ảnh */}
          <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between text-[11px] font-medium bg-black/60 backdrop-blur-xs text-white px-2.5 py-1 rounded-[4px]">
            <span className="truncate max-w-[150px]">{villageName}</span>
            <span className="font-mono text-[#F3D279] font-bold shrink-0">{passportCode}</span>
          </div>
        </div>

        {/* 2. Nội Dung Giám Tuyển Tác Phẩm */}
        <div className="p-4">
          <div className="flex items-center justify-between text-[11px] text-[#5C5346] mb-1 font-medium">
            <span className="text-[#8B1E1E] font-bold uppercase tracking-wider">
              {categoryName}
            </span>
            <span className="italic">Nghệ nhân: <strong className="text-[#1A365D] font-bold not-italic">{artisanName}</strong></span>
          </div>

          <h3 
            onClick={() => navigate(`/products/${product.slug || product.id}`)}
            className="text-[14px] md:text-[15px] font-bold text-[#1A365D] line-clamp-2 min-h-[42px] leading-snug cursor-pointer hover:text-[#8B1E1E] transition-colors mb-2"
          >
            {product.name}
          </h3>

          <p className="text-[12px] text-gray-600 line-clamp-2 leading-relaxed mb-3">
            {product.description || 'Tác phẩm thủ công mỹ nghệ tinh hoa, nung đúc từ tâm huyết và bàn tay tài hoa của nghệ nhân truyền thống.'}
          </p>

          <div className="text-[16px] font-bold text-[#8B1E1E]">
            {formatPrice(product.price)}
          </div>
        </div>
      </div>

      {/* 3. Chân Thẻ Cố Định Đáy (Bottom Pinned Actions) */}
      <div className="p-4 pt-0">
        <div className="flex items-center gap-2 border-t border-[#E8DEC8] pt-3">
          <button
            type="button"
            onClick={() => navigate(`/products/${product.slug || product.id}`)}
            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-[6px] border border-[#1A365D] text-[#1A365D] hover:bg-[#1A365D]/5 text-[12px] font-bold transition-colors cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Thưởng Lãm</span>
          </button>

          {onAddToCart && (
            <button
              type="button"
              onClick={() => onAddToCart(product)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-[6px] bg-[#8B1E1E] hover:bg-[#721818] text-white text-[12px] font-bold transition-colors shadow-xs cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-[#F3D279]" />
              <span>Đặt Tác Phẩm</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
