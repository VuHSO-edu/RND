import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Input, Select, Segmented } from 'antd';
import { 
  ShoppingBag, Eye, Search, 
  Heart, ShieldCheck, MessageSquareText, RotateCcw
} from 'lucide-react';
import { fetchProducts, Product } from '../../../services/heritageApi';
import { useCartStore } from '../../../stores/useCartStore';
import { Button } from '../../../components/ui/Button';
import { SmartImage } from '../../../components/common/SmartImage';
import { DigitalStorefrontHeader, VillageStorefrontInfo } from '../components/DigitalStorefrontHeader';
import { CustomOrderWorkflowModal } from '../components/CustomOrderWorkflowModal';
import { VIETNAM_VILLAGE_IMAGES, VIETNAM_PRODUCT_IMAGES } from '../../../constants/vietnamHeritageMedia';

export const ProductCatalogPage: React.FC = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  // Bộ lọc tìm kiếm chuẩn Ant Design (Debounce 500ms)
  const [searchInput, setSearchInput] = useState<string>('');
  const [debouncedQuery, setDebouncedQuery] = useState<string>('');
  const [selectedPriceRange, setSelectedPriceRange] = useState<string>('all');
  const [selectedVillageFilter, setSelectedVillageFilter] = useState<string>('all');

  // Custom Order Modal State
  const [isCustomOrderOpen, setIsCustomOrderOpen] = useState<boolean>(false);
  const [likedProductIds, setLikedProductIds] = useState<number[]>([]);

  const addToCart = useCartStore((state) => state.addToCart);

  // Debounce 500ms cho ô tìm kiếm
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchInput.trim());
    }, 500);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const allVillages: VillageStorefrontInfo[] = [
    {
      id: 1,
      name: 'Làng Gốm Bát Tràng',
      slug: 'bat-trang',
      century: 'Thế kỷ XIV',
      province: 'Gia Lâm, Hà Nội',
      artisansCount: 420,
      specialty: 'Gốm men rạn, men lam cổ truyền',
      summary: 'Khu di sản gốm sứ cổ truyền ven sông Hồng với bề dày hơn 700 năm lịch sử, nổi danh với kỹ thuật nung củi liên tục 36 giờ tạo mạng men rạn độc bản.',
      coverImage: VIETNAM_VILLAGE_IMAGES.BAT_TRANG,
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
      summary: 'Nơi khởi nguồn của dải lụa cung tiến hoàng triều, nổi tiếng với kỹ nghệ ươm tơ dệt the tinh xảo và họa tiết vân mây truyền thống.',
      coverImage: VIETNAM_VILLAGE_IMAGES.VAN_PHUC,
      passportCount: 340
    },
    {
      id: 3,
      name: 'Làng Gỗ Mỹ Nghệ Đồng Kỵ',
      slug: 'dong-ky',
      century: 'Thế kỷ XV',
      province: 'Từ Sơn, Bắc Ninh',
      artisansCount: 310,
      specialty: 'Chạm khắc gỗ trầm, cẩn ốc xà cừ',
      summary: 'Làng nghề chạm khắc mộc nức tiếng kinh kỳ, lưu giữ các hoa văn cung đình tứ linh và kỹ nghệ cẩn ốc xà cừ tinh xảo.',
      coverImage: VIETNAM_VILLAGE_IMAGES.DONG_KY,
      passportCount: 220
    }
  ];

  const [currentVillage, setCurrentVillage] = useState<VillageStorefrontInfo>(allVillages[0]);

  const categoryOptions = [
    { value: 'all', label: 'Tất Cả Tác Phẩm' },
    { value: '1', label: 'Gốm Sứ Bát Tràng & Chu Đậu' },
    { value: '2', label: 'Lụa Tơ Tằm Vạn Phúc' },
    { value: '3', label: 'Mây Tre, Nón Lá & Tranh Dân Gian' },
    { value: '4', label: 'Sơn Mài & Đồ Đồng Đại Bái' },
  ];

  useEffect(() => {
    setLoading(true);
    const catId = selectedCategory === 'all' ? undefined : Number(selectedCategory);
    fetchProducts(catId)
      .then((data) => setProducts(data))
      .finally(() => setLoading(false));
  }, [selectedCategory]);

  const toggleWishlist = (id: number) => {
    setLikedProductIds((prev) => 
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Filtered products logic
  const filteredProducts = products.filter((p) => {
    if (debouncedQuery) {
      const q = debouncedQuery.toLowerCase();
      const matchName = p.name.toLowerCase().includes(q);
      const matchDesc = p.description?.toLowerCase().includes(q);
      const matchArtisan = p.artisan?.user?.fullName?.toLowerCase().includes(q);
      const matchVillage = p.artisan?.craftVillage?.name?.toLowerCase().includes(q);
      const matchSku = p.skuCode?.toLowerCase().includes(q) || p.passportCode?.toLowerCase().includes(q);
      if (!matchName && !matchDesc && !matchArtisan && !matchVillage && !matchSku) return false;
    }

    if (selectedVillageFilter !== 'all') {
      const vName = p.artisan?.craftVillage?.name?.toLowerCase() || '';
      if (!vName.includes(selectedVillageFilter.toLowerCase())) return false;
    }

    if (selectedPriceRange === '<1tr' && p.price >= 1000000) return false;
    if (selectedPriceRange === '1-5tr' && (p.price < 1000000 || p.price > 5000000)) return false;
    if (selectedPriceRange === '>5tr' && p.price <= 5000000) return false;

    return true;
  });

  const handleResetFilters = () => {
    setSearchInput('');
    setDebouncedQuery('');
    setSelectedCategory('all');
    setSelectedPriceRange('all');
    setSelectedVillageFilter('all');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      {/* 1. Digital Storefront Header cho Làng Nghề */}
      <DigitalStorefrontHeader
        currentVillage={currentVillage}
        allVillages={allVillages}
        onSelectVillage={(v) => setCurrentVillage(v)}
        onExploreOnMap={() => navigate('/heritage-map')}
      />

      {/* 2. Thanh Công Cụ Tra Cứu & Bộ Lọc Chuẩn Ant Design */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border border-[#E8DEC8] shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E8DEC8] pb-5">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#8B1E1E]/10 border border-[#8B1E1E]/20 mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#8B1E1E]" />
              <span className="text-xs uppercase tracking-wider text-[#8B1E1E] font-bold">
                Không Gian Giao Dịch Tác Phẩm Thủ Công Có Bảo Chứng
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-heading font-bold text-[#1A365D]">
              Tra Cứu &amp; Lọc Tác Phẩm Theo Làng Nghề Việt Nam
            </h2>
          </div>

          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsCustomOrderOpen(true)}
            className="self-start sm:self-auto text-xs shadow-xs gap-1.5 px-4 py-2 font-bold"
          >
            <MessageSquareText className="w-4 h-4 text-[#F3D279]" />
            <span>Đặt Chế Tác Riêng Cùng Nghệ Nhân</span>
          </Button>
        </div>

        {/* Hàng lọc 1: Ô tìm kiếm Debounce 500ms + Lọc Làng Nghề + Lọc Mức Giá */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-6">
            <Input.Search
              allowClear
              size="large"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Nhập tên tác phẩm, mã hộ chiếu (VD: TC001), nghệ nhân hoặc làng nghề..."
            />
          </div>

          <div className="md:col-span-3">
            <Select
              size="large"
              className="w-full"
              value={selectedVillageFilter}
              onChange={(val) => setSelectedVillageFilter(val)}
              options={[
                { value: 'all', label: 'Tất cả làng nghề' },
                { value: 'Bát Tràng', label: 'Làng Gốm Bát Tràng' },
                { value: 'Vạn Phúc', label: 'Làng Lụa Vạn Phúc' },
                { value: 'Chuông', label: 'Làng Nón Chuông' },
                { value: 'Đông Hồ', label: 'Làng Tranh Đông Hồ' },
                { value: 'Chu Đậu', label: 'Làng Gốm Chu Đậu' },
                { value: 'Phú Vinh', label: 'Làng Mây Tre Phú Vinh' },
                { value: 'Hạ Thái', label: 'Làng Sơn Mài Hạ Thái' },
                { value: 'Đại Bái', label: 'Làng Đồng Đại Bái' },
              ]}
            />
          </div>

          <div className="md:col-span-3">
            <Select
              size="large"
              className="w-full"
              value={selectedPriceRange}
              onChange={(val) => setSelectedPriceRange(val)}
              options={[
                { value: 'all', label: 'Tất cả mức giá' },
                { value: '<1tr', label: 'Dưới 1.000.000 ₫' },
                { value: '1-5tr', label: '1.000.000 ₫ – 5.000.000 ₫' },
                { value: '>5tr', label: 'Trên 5.000.000 ₫' },
              ]}
            />
          </div>
        </div>

        {/* Hàng lọc 2: Segmented Danh mục ngành nghề thủ công */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <div className="overflow-x-auto pb-1">
            <Segmented
              value={selectedCategory}
              onChange={(val) => setSelectedCategory(String(val))}
              options={categoryOptions}
            />
          </div>

          <div className="flex items-center gap-3 text-xs text-[#5C5346] shrink-0 font-medium">
            <span>
              Hiển thị <strong className="text-[#8B1E1E] font-bold">{filteredProducts.length}</strong> tác phẩm di sản
            </span>
            {(searchInput || selectedCategory !== 'all' || selectedPriceRange !== 'all' || selectedVillageFilter !== 'all') && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1 text-[#1A365D] hover:text-[#8B1E1E] font-bold cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Đặt lại</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 3. Lưới Tác Phẩm Thủ Công (Product Grid) */}
      {loading ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-[#E8DEC8] p-8 shadow-sm">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#8B1E1E] mx-auto"></div>
          <p className="mt-4 text-xs text-[#5C5346] font-medium">Đang tải danh mục tác phẩm làng nghề Việt Nam...</p>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-[#E8DEC8] p-8 space-y-3 shadow-sm">
          <Search className="w-10 h-10 text-[#B7791F] mx-auto" />
          <h3 className="text-base font-heading font-bold text-[#1A365D]">
            Không tìm thấy tác phẩm phù hợp với điều kiện lọc
          </h3>
          <p className="text-xs text-[#5C5346] font-sans">
            Vui lòng thử từ khóa khác hoặc nhấn Đặt lại bộ lọc để xem toàn bộ danh mục tác phẩm làng nghề tiêu biểu.
          </p>
          <Button
            variant="secondary"
            size="sm"
            onClick={handleResetFilters}
          >
            Đặt lại bộ lọc
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product) => {
            const isLiked = likedProductIds.includes(product.id);
            const fallbackCat =
              product.categoryId === 2
                ? 'SILK'
                : product.categoryId === 3
                ? 'BAMBOO'
                : product.categoryId === 4
                ? 'LACQUER'
                : 'CERAMIC';

            return (
              <div
                key={product.id}
                className="heritage-card overflow-hidden flex flex-col group relative"
              >
                {/* Ảnh Hiện Vật */}
                <div 
                  onClick={() => navigate(`/products/${product.slug || product.id}`)}
                  className="relative h-64 w-full bg-stone-100 overflow-hidden cursor-pointer"
                >
                  <SmartImage
                    src={product.imageUrl || VIETNAM_PRODUCT_IMAGES.TC001}
                    alt={product.name}
                    category={fallbackCat}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />

                  {product.isUniqueArtwork && (
                    <span className="absolute top-3 left-3 bg-[#8B1E1E] text-white text-[10px] font-bold px-3 py-1 rounded-full shadow-xs">
                      Độc Bản (1/1)
                    </span>
                  )}

                  <div className="absolute top-3 right-3 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleWishlist(product.id);
                      }}
                      className={`p-2 rounded-full backdrop-blur-xs transition-all shadow-xs cursor-pointer ${
                        isLiked 
                          ? 'bg-[#8B1E1E] text-white' 
                          : 'bg-white/90 text-[#1A365D] hover:bg-white'
                      }`}
                      title={isLiked ? 'Bỏ yêu thích' : 'Lưu vào danh sách yêu thích'}
                    >
                      <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-white' : ''}`} />
                    </button>

                    <div className="bg-white/95 backdrop-blur-xs px-2.5 py-1 rounded-full text-[10px] font-bold text-[#2C7A7B] border border-[#2C7A7B]/40 flex items-center gap-1 shadow-xs" title="Hộ Chiếu Di Sản Số On-chain">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#2C7A7B]" />
                      <span>#{product.passportCode || product.skuCode || 'VN-BT882194'}</span>
                    </div>
                  </div>
                </div>

                {/* Thông Tin Tác Phẩm */}
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <span className="text-[11px] text-[#B7791F] uppercase tracking-wider block font-bold">
                      {product.artisan?.craftVillage?.name || 'Làng Nghề Truyền Thống'}
                    </span>
                    <h3 
                      onClick={() => navigate(`/products/${product.slug || product.id}`)}
                      className="font-heading font-bold text-base text-[#1A365D] group-hover:text-[#8B1E1E] transition-colors mt-1 cursor-pointer line-clamp-2"
                    >
                      {product.name}
                    </h3>
                    <p className="text-xs text-[#5C5346] mt-1 font-sans">
                      Nghệ nhân: <strong className="text-[#1A365D]">{product.artisan?.user?.fullName || 'Nghệ Nhân Làng Nghề'}</strong>
                    </p>
                    <p className="text-xs text-[#5C5346] line-clamp-2 mt-2 leading-relaxed font-sans">
                      {product.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#E8DEC8] flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-[#5C5346] block uppercase tracking-wider font-semibold">Giá bảo chứng:</span>
                      <span className="text-base sm:text-lg font-bold font-sans text-[#8B1E1E]">
                        {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(product.price)}
                      </span>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => navigate(`/products/${product.slug || product.id}`)}
                        title="Soi chi tiết tác phẩm 400%"
                        className="text-xs px-3 py-1.5 bg-white border-[#E8DEC8] text-[#1A365D]"
                      >
                        <Eye className="w-3.5 h-3.5 mr-1" />
                        Chi Tiết
                      </Button>
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => addToCart(product)}
                        className="gap-1.5 text-xs px-3.5 py-1.5 font-bold"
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

      {/* 4. Modal Đặt Chế Tác Riêng */}
      <CustomOrderWorkflowModal
        isOpen={isCustomOrderOpen}
        onClose={() => setIsCustomOrderOpen(false)}
      />
    </div>
  );
};
