import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Input, Select, Segmented } from 'antd';
import { Search, MessageSquareText, RotateCcw } from 'lucide-react';
import { fetchProducts, Product } from '../../../services/heritageApi';
import { useCartStore } from '../../../stores/useCartStore';
import { Button } from '../../../components/ui/Button';
import { ProductCard } from '../components/ProductCard';
import { DigitalStorefrontHeader, VillageStorefrontInfo } from '../components/DigitalStorefrontHeader';
import { CustomOrderWorkflowModal } from '../components/CustomOrderWorkflowModal';
import { VIETNAM_VILLAGE_IMAGES } from '../../../constants/vietnamHeritageMedia';

const QUERY_CATEGORY_MAP: Record<string, string> = {
  all: 'all',
  '1': '1',
  ceramic: '1',
  ceramics: '1',
  gom_su: '1',
  'gom-su': '1',
  '2': '2',
  silk: '2',
  lua_to_tam: '2',
  'lua-to-tam': '2',
  '3': '3',
  lacquer: '3',
  son_mai: '3',
  'son-mai': '3',
  '4': '4',
  wood: '4',
  moc_dieu_khac: '4',
  'moc-dieu-khac': '4',
  '5': '5',
  bronze: '5',
  do_dong: '5',
  'do-dong': '5',
  '6': '6',
  bamboo: '6',
  may_tre_dan: '6',
  'may-tre-dan': '6',
  '7': '7',
  conical: '7',
  non_la: '7',
  'non-la': '7',
  '8': '8',
  painting: '8',
  tranh_dan_gian: '8',
  'tranh-dan-gian': '8',
};

const QUERY_VILLAGE_MAP: Record<string, string> = {
  'bat-trang': 'Bát Tràng',
  'van-phuc': 'Vạn Phúc',
  chuong: 'Chuông',
  'dong-ho': 'Đông Hồ',
  'chu-dau': 'Chu Đậu',
  'phu-vinh': 'Phú Vinh',
  'ha-thai': 'Hạ Thái',
  'dai-bai': 'Đại Bái',
  'dong-ky': 'Đồng Kỵ',
};

function resolveCategoryQuery(raw: string | null): string {
  if (!raw) return 'all';
  const normalized = raw.trim().toLowerCase();
  return QUERY_CATEGORY_MAP[normalized] ?? 'all';
}

function resolveVillageQuery(raw: string | null): string {
  if (!raw) return 'all';
  const trimmed = raw.trim();
  if (!trimmed) return 'all';
  const mapped = QUERY_VILLAGE_MAP[trimmed.toLowerCase()];
  return mapped ?? trimmed;
}

export const ProductCatalogPage: React.FC = () => {
  const { t } = useTranslation('commerce');
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>(() =>
    resolveCategoryQuery(searchParams.get('category'))
  );
  const [loading, setLoading] = useState(true);

  // Bộ lọc tìm kiếm chuẩn Ant Design (Debounce 500ms)
  const [searchInput, setSearchInput] = useState<string>('');
  const [debouncedQuery, setDebouncedQuery] = useState<string>('');
  const [selectedPriceRange, setSelectedPriceRange] = useState<string>('all');
  const [selectedVillageFilter, setSelectedVillageFilter] = useState<string>(() =>
    resolveVillageQuery(searchParams.get('village'))
  );

  // Custom Order Modal State
  const [isCustomOrderOpen, setIsCustomOrderOpen] = useState<boolean>(false);
  const [likedProductIds, setLikedProductIds] = useState<number[]>([]);

  const addToCart = useCartStore((state) => state.addToCart);

  const allVillages: VillageStorefrontInfo[] = useMemo(
    () => [
      {
        id: 1,
        name: t('storefront.villages.batTrang.name'),
        slug: 'bat-trang',
        century: t('storefront.villages.batTrang.century'),
        province: t('storefront.villages.batTrang.province'),
        artisansCount: 420,
        specialty: t('storefront.villages.batTrang.specialty'),
        summary: t('storefront.villages.batTrang.summary'),
        coverImage: VIETNAM_VILLAGE_IMAGES.BAT_TRANG,
        passportCount: 890,
      },
      {
        id: 2,
        name: t('storefront.villages.vanPhuc.name'),
        slug: 'van-phuc',
        century: t('storefront.villages.vanPhuc.century'),
        province: t('storefront.villages.vanPhuc.province'),
        artisansCount: 180,
        specialty: t('storefront.villages.vanPhuc.specialty'),
        summary: t('storefront.villages.vanPhuc.summary'),
        coverImage: VIETNAM_VILLAGE_IMAGES.VAN_PHUC,
        passportCount: 340,
      },
      {
        id: 3,
        name: t('storefront.villages.dongKy.name'),
        slug: 'dong-ky',
        century: t('storefront.villages.dongKy.century'),
        province: t('storefront.villages.dongKy.province'),
        artisansCount: 310,
        specialty: t('storefront.villages.dongKy.specialty'),
        summary: t('storefront.villages.dongKy.summary'),
        coverImage: VIETNAM_VILLAGE_IMAGES.DONG_KY,
        passportCount: 220,
      },
    ],
    [t]
  );

  const [selectedVillageId, setSelectedVillageId] = useState<number>(1);
  const currentVillage = useMemo(
    () => allVillages.find((v) => v.id === selectedVillageId) ?? allVillages[0],
    [allVillages, selectedVillageId]
  );

  // Sync URL query params (?category= & ?village=) on mount and reset when returning to /shop (F20)
  useEffect(() => {
    const catParam = searchParams.get('category');
    const villageParam = searchParams.get('village');

    setSelectedCategory(catParam !== null ? resolveCategoryQuery(catParam) : 'all');

    if (villageParam !== null) {
      const resolvedVillage = resolveVillageQuery(villageParam);
      setSelectedVillageFilter(resolvedVillage);
      const matchedStorefront = allVillages.find(
        (v) =>
          v.slug.toLowerCase() === villageParam.trim().toLowerCase() ||
          v.name.toLowerCase().includes(resolvedVillage.toLowerCase())
      );
      if (matchedStorefront) {
        setSelectedVillageId(matchedStorefront.id);
      }
    } else {
      setSelectedVillageFilter('all');
    }
  }, [searchParams, allVillages]);

  // Debounce 500ms cho ô tìm kiếm
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchInput.trim());
    }, 500);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const categoryOptions = useMemo(
    () => [
      { value: 'all', label: t('catalog.categories.all') },
      { value: '1', label: t('catalog.categories.1') },
      { value: '2', label: t('catalog.categories.2') },
      { value: '3', label: t('catalog.categories.3') },
      { value: '4', label: t('catalog.categories.4') },
      { value: '5', label: t('catalog.categories.5') },
      { value: '6', label: t('catalog.categories.6') },
      { value: '7', label: t('catalog.categories.7') },
      { value: '8', label: t('catalog.categories.8') },
    ],
    [t]
  );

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

  const filteredProducts = products.filter((p) => {
    if (debouncedQuery) {
      const q = debouncedQuery.toLowerCase();
      const matchName = p.name.toLowerCase().includes(q);
      const matchDesc = p.description?.toLowerCase().includes(q);
      const matchArtisan = p.artisan?.user?.fullName?.toLowerCase().includes(q);
      const matchVillage = p.artisan?.craftVillage?.name?.toLowerCase().includes(q);
      const matchSku =
        p.skuCode?.toLowerCase().includes(q) || p.passportCode?.toLowerCase().includes(q);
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
    if (searchParams.toString()) {
      setSearchParams({});
    }
  };

  const hasActiveFilters =
    Boolean(searchInput) ||
    selectedCategory !== 'all' ||
    selectedPriceRange !== 'all' ||
    selectedVillageFilter !== 'all';

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      {/* 1. Digital Storefront Header cho Làng Nghề */}
      <DigitalStorefrontHeader
        currentVillage={currentVillage}
        allVillages={allVillages}
        onSelectVillage={(v) => setSelectedVillageId(v.id)}
        onExploreOnMap={() => navigate('/heritage-map')}
      />

      {/* 2. Thanh Công Cụ Tra Cứu & Bộ Lọc Chuẩn Ant Design */}
      <section className="bg-heritage-surfaceElevated rounded-2xl p-6 md:p-8 border border-heritage-border shadow-heritage-card space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-heritage-border pb-5">
          <div>
            <h2 className="text-xl sm:text-2xl font-heading font-bold text-heritage-indigo">
              {t('catalog.heading')}
            </h2>
            <p className="text-xs text-heritage-subtext mt-1">{t('catalog.badge')}</p>
          </div>

          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsCustomOrderOpen(true)}
            className="self-start sm:self-auto text-xs gap-1.5 px-4 py-2 font-bold rounded-lg"
          >
            <MessageSquareText className="w-4 h-4 text-heritage-goldLight shrink-0" aria-hidden="true" />
            <span>{t('catalog.customCommissionBtn')}</span>
          </Button>
        </div>

        {/* Hàng lọc 1: Ô tìm kiếm Debounce 500ms + Lọc Làng Nghề + Lọc Mức Giá */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-6">
            <Input.Search
              allowClear
              size="large"
              aria-label={t('catalog.searchAria')}
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={t('catalog.searchPlaceholder')}
            />
          </div>

          <div className="md:col-span-3">
            <Select
              size="large"
              className="w-full"
              aria-label={t('catalog.villageAria')}
              value={selectedVillageFilter}
              onChange={(val) => setSelectedVillageFilter(val)}
              options={[
                { value: 'all', label: t('catalog.allVillages') },
                { value: 'Bát Tràng', label: t('catalog.villages.batTrang') },
                { value: 'Vạn Phúc', label: t('catalog.villages.vanPhuc') },
                { value: 'Chuông', label: t('catalog.villages.chuong') },
                { value: 'Đông Hồ', label: t('catalog.villages.dongHo') },
                { value: 'Chu Đậu', label: t('catalog.villages.chuDau') },
                { value: 'Phú Vinh', label: t('catalog.villages.phuVinh') },
                { value: 'Hạ Thái', label: t('catalog.villages.haThai') },
                { value: 'Đại Bái', label: t('catalog.villages.daiBai') },
                { value: 'Đồng Kỵ', label: t('catalog.villages.dongKy') },
              ]}
            />
          </div>

          <div className="md:col-span-3">
            <Select
              size="large"
              className="w-full"
              aria-label={t('catalog.priceAria')}
              value={selectedPriceRange}
              onChange={(val) => setSelectedPriceRange(val)}
              options={[
                { value: 'all', label: t('catalog.allPrices') },
                { value: '<1tr', label: t('catalog.priceUnder1m') },
                { value: '1-5tr', label: t('catalog.price1to5m') },
                { value: '>5tr', label: t('catalog.priceOver5m') },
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

          <div className="flex items-center gap-3 text-xs text-heritage-subtext shrink-0 font-medium">
            <span>
              {t('catalog.showingPrefix')}{' '}
              <strong className="text-heritage-red font-bold tabular-nums">
                {filteredProducts.length}
              </strong>{' '}
              {t('catalog.showingSuffix')}
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1 text-heritage-indigo hover:text-heritage-red font-bold cursor-pointer transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t('catalog.reset')}</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 3. Lưới Tác Phẩm Thủ Công (Product Grid) */}
      {loading ? (
        <div
          role="status"
          aria-live="polite"
          className="text-center py-20 bg-heritage-surfaceElevated rounded-2xl border border-heritage-border p-8 shadow-heritage-card"
        >
          <div className="motion-safe:animate-spin rounded-full h-10 w-10 border-b-2 border-heritage-red mx-auto" />
          <p className="mt-4 text-xs text-heritage-subtext font-medium">{t('catalog.loading')}</p>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="text-center py-16 bg-heritage-surfaceElevated rounded-2xl border border-heritage-border p-8 space-y-3 shadow-heritage-card">
          <Search className="w-10 h-10 text-heritage-bronze mx-auto" aria-hidden="true" />
          <h3 className="text-base font-heading font-bold text-heritage-indigo">
            {t('catalog.emptyTitle')}
          </h3>
          <p className="text-xs text-heritage-subtext font-sans max-w-md mx-auto">
            {t('catalog.emptyDesc')}
          </p>
          <Button variant="secondary" size="sm" onClick={handleResetFilters}>
            {t('catalog.resetFilters')}
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product) => {
            const isLiked = likedProductIds.includes(product.id);
            return (
              <ProductCard
                key={product.id}
                product={product}
                isLiked={isLiked}
                onToggleLike={toggleWishlist}
                onAddToCart={addToCart}
              />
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
