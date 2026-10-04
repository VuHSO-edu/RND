import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  ShoppingBag, Sparkles, Filter, Check, Eye, Search, 
  Heart, ShieldCheck, Compass, SlidersHorizontal, ArrowUpDown,
  X, CheckCircle2, MessageSquareText
} from 'lucide-react';
import { fetchProducts, Product } from '../../../services/heritageApi';
import { useCartStore } from '../../../stores/useCartStore';
import { Button } from '../../../components/ui/Button';
import { ProductDetailPage } from './ProductDetailPage';
import { DigitalStorefrontHeader, VillageStorefrontInfo } from '../components/DigitalStorefrontHeader';
import { CustomOrderWorkflowModal } from '../components/CustomOrderWorkflowModal';

interface ProductCatalogPageProps {
  onSelectProductForPassport?: (code: string) => void;
  onExploreOnMap?: () => void;
}

export const ProductCatalogPage: React.FC<ProductCatalogPageProps> = ({ 
  onSelectProductForPassport,
  onExploreOnMap = () => {}
}) => {
  const { t } = useTranslation();
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<number | undefined>(undefined);
  const [loading, setLoading] = useState(true);

  // Natural Language AI Search
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedMaterial, setSelectedMaterial] = useState<string>('all');
  const [selectedPriceRange, setSelectedPriceRange] = useState<string>('all');

  // Custom Order Modal State
  const [isCustomOrderOpen, setIsCustomOrderOpen] = useState<boolean>(false);
  const [likedProductIds, setLikedProductIds] = useState<number[]>([]);

  // Hovered product for 3D preview
  const [hoveredProductId, setHoveredProductId] = useState<number | null>(null);

  const addToCart = useCartStore((state) => state.addToCart);

  const sampleSearchQueries = [
    'Quà tặng gốm thủ công dưới 2 triệu',
    'Lụa tơ tằm dệt tay Vạn Phúc',
    'Lục bình men rạn phong thủy Bát Tràng',
    'Tượng đồng đúc liền khối'
  ];

  const allVillages: VillageStorefrontInfo[] = [
    {
      id: 1,
      name: 'Làng Gốm Bát Tràng',
      slug: 'bat-trang',
      century: 'Thế kỷ X',
      province: 'Gia Lâm, Hà Nội',
      artisansCount: 420,
      specialty: 'Gốm men rạn, men lam cổ truyền',
      summary: 'Khu di sản gốm sứ cổ truyền ven sông Hồng với bề dày hơn 1.000 năm lịch sử, nổi danh với kỹ thuật nung củi liên tục 36 giờ tạo mạng men rạn độc bản.',
      coverImage: 'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=1200&q=80',
      passportCount: 890
    },
    {
      id: 2,
      name: 'Làng Lụa Vạn Phúc',
      slug: 'van-phuc',
      century: 'Hơn 1.000 năm',
      province: 'Hà Đông, Hà Nội',
      artisansCount: 180,
      specialty: 'Lụa tơ tằm vân mây, the cổ',
      summary: 'Nơi khởi nguồn của dải lụa cung tiến hoàng triều, nổi tiếng với kỹ nghệ ươm tơ dệt the tinh xảo và họa tiết vân mây mộc mạc.',
      coverImage: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=1200&q=80',
      passportCount: 340
    },
    {
      id: 3,
      name: 'Làng Gỗ Mỹ Nghệ Đồng Kỵ',
      slug: 'dong-ky',
      century: 'Thế kỷ XI',
      province: 'Từ Sơn, Bắc Ninh',
      artisansCount: 310,
      specialty: 'Chạm khắc gỗ trầm, cẩn ốc xà cừ',
      summary: 'Làng nghề chạm khắc mộc nức tiếng kinh kỳ, lưu giữ các hoa văn cung đình tứ linh và kỹ nghệ cẩn ốc bảy màu tinh xảo.',
      coverImage: 'https://images.unsplash.com/photo-1533090161767-e6ffed986c88?auto=format&fit=crop&w=1200&q=80',
      passportCount: 220
    }
  ];

  const [currentVillage, setCurrentVillage] = useState<VillageStorefrontInfo>(allVillages[0]);
  const [isStorefrontMode, setIsStorefrontMode] = useState<boolean>(true);

  const categories = [
    { id: undefined, name: 'Tất Cả Tác Phẩm' },
    { id: 1, name: '🏺 Gốm Sứ Men Cổ' },
    { id: 2, name: '🧣 Lụa & Thêu Ren' },
    { id: 3, name: '🪵 Điêu Khắc Gỗ Trầm' },
    { id: 4, name: '🪙 Kim Hoàn & Đúc Đồng' },
  ];

  useEffect(() => {
    setLoading(true);
    fetchProducts(selectedCategory)
      .then((data) => setProducts(data))
      .finally(() => setLoading(false));
  }, [selectedCategory]);

  const toggleWishlist = (id: number) => {
    setLikedProductIds((prev) => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  // Filtered products logic
  const filteredProducts = products.filter((p) => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = p.name.toLowerCase().includes(q);
      const matchDesc = p.description?.toLowerCase().includes(q);
      const matchArtisan = p.artisan?.user?.fullName?.toLowerCase().includes(q);
      const matchVillage = p.artisan?.craftVillage?.name?.toLowerCase().includes(q);
      if (!matchName && !matchDesc && !matchArtisan && !matchVillage) return false;
    }

    if (selectedPriceRange === '<5tr' && p.price >= 5000000) return false;
    if (selectedPriceRange === '5-20tr' && (p.price < 5000000 || p.price > 20000000)) return false;
    if (selectedPriceRange === '>20tr' && p.price <= 20000000) return false;

    return true;
  });

  // Nếu người dùng chọn xem chi tiết một tác phẩm
  if (selectedProduct) {
    return (
      <ProductDetailPage
        product={selectedProduct}
        onBack={() => setSelectedProduct(null)}
        onOpenPassport={onSelectProductForPassport}
      />
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-10">
      {/* 1. Digital Storefront Header cho Làng Nghề */}
      {isStorefrontMode && (
        <DigitalStorefrontHeader
          currentVillage={currentVillage}
          allVillages={allVillages}
          onSelectVillage={(v) => setCurrentVillage(v)}
          onExploreOnMap={onExploreOnMap}
        />
      )}

      {/* 2. Natural Language AI Smart Search Bar */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-heritage-border shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="space-y-1">
            <span className="text-xs uppercase tracking-widest text-heritage-red font-bold flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-heritage-gold animate-pulse" />
              Tìm Kiếm Thông Minh Bằng Ngôn Ngữ Tự Nhiên (AI Search)
            </span>
            <h2 className="text-xl sm:text-2xl font-heading font-bold text-heritage-indigo">
              Tìm Tác Phẩm Di Sản Theo Ý Bạn
            </h2>
          </div>

          <Button
            variant="heritage"
            size="sm"
            onClick={() => setIsCustomOrderOpen(true)}
            className="self-start sm:self-auto text-xs shadow-sm gap-1.5"
          >
            <MessageSquareText className="w-4 h-4 text-heritage-gold" />
            <span>Đặt Chế Tác Riêng (Custom Order)</span>
          </Button>
        </div>

        {/* Input Bar */}
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Ví dụ: Tôi muốn tìm một món quà gốm men rạn Bát Tràng dưới 5 triệu..."
            className="w-full px-5 py-4 pl-12 text-sm border border-heritage-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-heritage-indigo text-heritage-indigo bg-heritage-surface/40 shadow-inner"
          />
          <Search className="w-5 h-5 text-heritage-gold absolute left-4 top-4" />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-4 top-4 text-heritage-subtext hover:text-heritage-indigo"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Sample queries chips */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs text-heritage-subtext font-semibold">Gợi ý tìm kiếm:</span>
          {sampleSearchQueries.map((sample, i) => (
            <button
              key={i}
              onClick={() => setSearchQuery(sample)}
              className="px-3 py-1 rounded-full text-xs bg-heritage-surface hover:bg-stone-200 text-heritage-indigo border border-heritage-border transition-colors"
            >
              {sample}
            </button>
          ))}
        </div>
      </div>

      {/* 3. Cultural Categories Filter & Price Filters */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {categories.map((cat) => (
            <button
              key={String(cat.id)}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all ${
                selectedCategory === cat.id
                  ? 'bg-heritage-red text-white shadow-sm'
                  : 'bg-white text-heritage-indigo hover:bg-stone-100 border border-heritage-border'
              }`}
              style={selectedCategory === cat.id ? { backgroundColor: '#8B1E1E', color: '#FFFFFF' } : undefined}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Price Range Filter */}
        <div className="flex items-center gap-2 text-xs">
          <span className="text-heritage-subtext font-bold">Mức giá:</span>
          <select
            value={selectedPriceRange}
            onChange={(e) => setSelectedPriceRange(e.target.value)}
            className="bg-white border border-heritage-border rounded-xl px-3 py-1.5 text-xs text-heritage-indigo font-bold focus:outline-none"
          >
            <option value="all">Tất cả mức giá</option>
            <option value="<5tr">Dưới 5 triệu</option>
            <option value="5-20tr">5 triệu – 20 triệu</option>
            <option value=">20tr">Trên 20 triệu</option>
          </select>
        </div>
      </div>

      {/* 4. AI Recommendation Section: “Curated For You” */}
      <div className="bg-gradient-to-r from-heritage-surface via-white to-heritage-surface p-6 rounded-3xl border border-heritage-gold/40 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-widest text-heritage-gold flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              Tuyển Chọn Cho Gu Thẩm Mỹ Của Bạn (Curated For You)
            </span>
          </div>
          <h3 className="font-heading font-bold text-lg text-heritage-indigo">
            Dựa trên sự quan tâm của bạn với Nghệ thuật Gốm Men Rạn &amp; Lụa Cổ Truyền
          </h3>
          <p className="text-xs text-heritage-subtext">
            Hệ thống AI đề xuất các tác phẩm độc bản đạt chứng nhận Hộ Chiếu Di Sản Số cấp 1.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="px-3 py-1.5 rounded-xl bg-white border border-heritage-border text-xs font-bold text-heritage-red">
            ✨ Độ khớp 98%
          </span>
        </div>
      </div>

      {/* 5. Product Grid with 3D Preview on Hover */}
      {loading ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-heritage-border p-8">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-heritage-red mx-auto"></div>
          <p className="mt-4 text-xs text-heritage-subtext">Đang tải các tác phẩm di sản số...</p>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-heritage-border p-8 space-y-3">
          <Sparkles className="w-10 h-10 text-heritage-gold mx-auto" />
          <h3 className="text-base font-heading font-bold text-heritage-indigo">
            Chưa tìm thấy tác phẩm phù hợp với bộ lọc
          </h3>
          <p className="text-xs text-heritage-subtext">
            Thử thay đổi từ khóa hoặc điều chỉnh khoảng giá để khám phá thêm nhiều kiệt tác khác.
          </p>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setSearchQuery('');
              setSelectedPriceRange('all');
              setSelectedCategory(undefined);
            }}
          >
            Đặt lại bộ lọc
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredProducts.map((product) => {
            const isLiked = likedProductIds.includes(product.id);
            const isHovered = hoveredProductId === product.id;

            return (
              <div
                key={product.id}
                onMouseEnter={() => setHoveredProductId(product.id)}
                onMouseLeave={() => setHoveredProductId(null)}
                className="bg-white rounded-3xl border border-heritage-border overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col group relative"
              >
                {/* Image Preview & Hover 3D badge */}
                <div 
                  onClick={() => setSelectedProduct(product)}
                  className="relative h-64 w-full bg-stone-100 overflow-hidden cursor-pointer"
                >
                  <img
                    src={product.imageUrl || 'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=800&q=80'}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />

                  {/* Badges */}
                  {product.isUniqueArtwork && (
                    <span className="absolute top-3 left-3 bg-heritage-red text-white text-[10px] font-bold px-3 py-1 rounded-full shadow-sm">
                      Độc Bản (1 of 1)
                    </span>
                  )}

                  <div className="absolute top-3 right-3 flex items-center gap-1.5">
                    {/* Wishlist button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleWishlist(product.id);
                      }}
                      className={`p-2 rounded-full backdrop-blur-md transition-all shadow-sm ${
                        isLiked 
                          ? 'bg-heritage-red text-white' 
                          : 'bg-white/80 text-heritage-indigo hover:bg-white'
                      }`}
                      title={isLiked ? 'Bỏ yêu thích' : 'Lưu vào danh sách mong muốn'}
                    >
                      <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-white' : ''}`} />
                    </button>

                    <div className="bg-white/90 backdrop-blur px-2.5 py-1 rounded-full text-[10px] font-bold text-emerald-800 border border-emerald-200 flex items-center gap-1 shadow-sm">
                      <ShieldCheck className="w-3 h-3 text-emerald-600" />
                      Passport Số
                    </div>
                  </div>

                  {/* Hover 3D inspection pill */}
                  <div className="absolute bottom-3 left-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                    <span className="bg-black/75 backdrop-blur-md text-white text-[11px] font-bold px-3.5 py-1.5 rounded-full flex items-center gap-1.5 shadow-lg">
                      <Eye className="w-3.5 h-3.5 text-heritage-gold" />
                      Nhấp xem chi tiết &amp; không gian 3D
                    </span>
                  </div>
                </div>

                {/* Product Info */}
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <span className="text-[11px] text-heritage-subtext uppercase tracking-wider block font-bold">
                      {product.artisan?.craftVillage?.name || 'Làng Nghề Truyền Thống'}
                    </span>
                    <h3 
                      onClick={() => setSelectedProduct(product)}
                      className="font-heading font-bold text-base text-heritage-indigo group-hover:text-heritage-red transition-colors mt-1 cursor-pointer line-clamp-1"
                    >
                      {product.name}
                    </h3>
                    <p className="text-xs text-heritage-subtext mt-1">
                      Nghệ nhân: <strong className="text-heritage-indigo">{product.artisan?.user?.fullName || 'Nghệ Nhân Làng Nghề'}</strong>
                    </p>
                    <p className="text-xs text-gray-600 line-clamp-2 mt-2 leading-relaxed font-sans">
                      {product.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-heritage-border flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-heritage-subtext block">Giá tác phẩm:</span>
                      <span className="text-base font-bold font-sans text-heritage-red">
                        {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(product.price)}
                      </span>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setSelectedProduct(product)}
                        title="Xem chi tiết tác phẩm & 3D"
                        className="text-xs"
                      >
                        <Eye className="w-3.5 h-3.5 mr-1" />
                        Xem 3D
                      </Button>
                      <Button
                        variant="heritage"
                        size="sm"
                        onClick={() => addToCart(product)}
                        className="gap-1.5 text-xs shadow-sm"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        Đặt Mua
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 6. Custom Order Consultation Modal */}
      <CustomOrderWorkflowModal
        isOpen={isCustomOrderOpen}
        onClose={() => setIsCustomOrderOpen(false)}
      />
    </div>
  );
};
