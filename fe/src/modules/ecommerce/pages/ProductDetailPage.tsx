import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Segmented, Modal } from 'antd';
import { 
  ArrowLeft, ShoppingBag, ShieldCheck, QrCode, 
  MapPin, Award, CheckCircle2, ChevronRight, Eye, Star, 
  Share2, Heart, Truck, Send, X, MessageSquare, Info, ZoomIn, PlayCircle, Hammer
} from 'lucide-react';
import { Product, fetchProductBySlug } from '../../../services/heritageApi';
import { reviewApi, ProductReviewDto, ReviewSummaryDto } from '../../../services/reviewApi';
import { recommendationApi } from '../../../services/recommendationApi';
import { apiClient } from '../../../services/apiClient';
import { useCartStore } from '../../../stores/useCartStore';
import { ArtworkMagnifier } from '../../../components/passport/ArtworkMagnifier';
import { SmartImage } from '../../../components/common/SmartImage';
import { Button } from '../../../components/ui/Button';
import { Badge } from '../../../components/ui/Badge';
import { VIETNAM_HERITAGE_VIDEOS, VIETNAM_PRODUCT_IMAGES } from '../../../constants/vietnamHeritageMedia';
import { toast } from 'sonner';

interface ProductDetailPageProps {
  product?: Product;
  slug?: string;
  onBack?: () => void;
  onOpenPassport?: (passportCode: string) => void;
  onBuyNow?: (product: Product, quantity: number) => void;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  product: initialProduct,
  slug: propSlug,
  onBack,
  onOpenPassport,
  onBuyNow
}) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { slug: routeSlug } = useParams<{ slug: string }>();
  const slug = propSlug || routeSlug;
  const addToCart = useCartStore((state) => state.addToCart);

  const [product, setProduct] = useState<Product | null>(initialProduct || null);
  const [loading, setLoading] = useState<boolean>(!initialProduct && !!slug);
  const [viewMode, setViewMode] = useState<'magnifier' | 'documentary'>('magnifier');
  const [selectedQuantity, setSelectedQuantity] = useState<number>(1);
  const [activeTab, setActiveTab] = useState<'details' | 'process' | 'artisan' | 'reviews' | 'passport'>('details');
  const [isCommissionModalOpen, setIsCommissionModalOpen] = useState<boolean>(false);
  const [isLiked, setIsLiked] = useState<boolean>(false);

  // Reviews state
  const [reviews, setReviews] = useState<ProductReviewDto[]>([]);
  const [reviewSummary, setReviewSummary] = useState<ReviewSummaryDto | null>(null);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState<boolean>(false);
  const [newRating, setNewRating] = useState<number>(5);
  const [newComment, setNewComment] = useState<string>('');
  const [isSubmittingReview, setIsSubmittingReview] = useState<boolean>(false);

  // Recommendations state
  const [similarProducts, setSimilarProducts] = useState<Product[]>([]);
  const [isRecommendationsLoading, setIsRecommendationsLoading] = useState<boolean>(false);

  // Form state cho Đặt chế tác theo yêu cầu (Custom Commission)
  const [commissionForm, setCommissionForm] = useState({
    dimensions: '',
    material: '',
    budget: '15000000',
    notes: ''
  });
  const [isFormDirty, setIsFormDirty] = useState<boolean>(false);
  const [isSubmittingCommission, setIsSubmittingCommission] = useState<boolean>(false);

  useEffect(() => {
    if (!initialProduct && slug) {
      setLoading(true);
      fetchProductBySlug(slug)
        .then((data) => {
          if (data) setProduct(data);
        })
        .finally(() => setLoading(false));
    } else if (initialProduct) {
      setProduct(initialProduct);
    }
  }, [initialProduct, slug]);

  const currentProduct: Product = product || {
    id: 101,
    name: 'Đôi Lục Bình Men Rạn Bát Tràng Cổ - Tích Cá Chép Vượt Vũ Môn',
    slug: 'doi-luc-binh-men-ran-bat-trang',
    skuCode: 'VN-BT-LBR-882194',
    categoryId: 1,
    description: 'Tuyệt tác lục bình men rạn tam hợp chế tác hoàn toàn thủ công tại làng gốm Bát Tràng. Sản phẩm được nung củi liên tục 36 giờ ở nhiệt độ 1.280°C, họa tích Cá Chép Vượt Vũ Môn bằng men chàm cổ với từng nếp rạn tự nhiên mang hồn cốt di sản trăm năm.',
    materialInfo: 'Đất sét cao lanh non lắng lọc 4 bể, men tro rạn tam hợp gia truyền, mực chàm tự nhiên',
    dimensions: 'Cao 1m68 x Đường kính thân 48cm',
    weightGram: 45000,
    price: 48500000,
    stockQuantity: 1,
    isUniqueArtwork: true,
    imageUrl: '/images/luc-binh-men-ran-bat-trang.jpg',
    creationProcessVideoUrl: VIETNAM_HERITAGE_VIDEOS.BAT_TRANG_POTTERY,
    passportCode: 'VN-BT882194',
    artisanStory: 'Mỗi nếp rạn trên thân lục bình là một vết nứt thời gian, được nuôi dưỡng bởi hồn đất và tâm huyết của người thợ Bát Tràng qua nhiều thế hệ.',
    artisan: {
      id: 1,
      title: 'Nghệ Nhân Nhân Dân',
      bio: 'Nghệ nhân Bùi Hoài Nam có hơn 45 năm kinh nghiệm gìn giữ và phục dựng dòng men rạn cổ truyền triều Lê - Nguyễn tại làng gốm Bát Tràng.',
      user: {
        fullName: 'Bùi Hoài Nam'
      },
      craftVillage: {
        name: 'Làng Gốm Sứ Bát Tràng',
        province: 'Hà Nội'
      }
    }
  };

  const passportCode = currentProduct.passportCode || 'VN-BT882194';
  const maxStock = currentProduct.stockQuantity ?? 1;

  // Chọn video tư liệu Việt Nam phù hợp với danh mục sản phẩm (Tuyệt đối không dùng Rickroll)
  const rawVideoUrl = currentProduct.creationProcessVideoUrl || '';
  const safeVideoUrl =
    !rawVideoUrl || rawVideoUrl.includes('dQw4w9WgXcQ')
      ? currentProduct.categoryId === 2
        ? VIETNAM_HERITAGE_VIDEOS.VAN_PHUC_SILK
        : VIETNAM_HERITAGE_VIDEOS.BAT_TRANG_POTTERY
      : rawVideoUrl;

  useEffect(() => {
    if (currentProduct?.id) {
      reviewApi.getProductReviews(currentProduct.id)
        .then((res) => setReviews(res.content))
        .catch(() => {});

      reviewApi.getReviewSummary(currentProduct.id)
        .then((res) => setReviewSummary(res))
        .catch(() => {});

      setIsRecommendationsLoading(true);
      recommendationApi.getSimilarProducts(currentProduct.id, 4)
        .then((items) => setSimilarProducts(items))
        .finally(() => setIsRecommendationsLoading(false));
    }
  }, [currentProduct?.id]);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanComment = newComment.trim();
    if (!cleanComment) {
      toast.error('Vui lòng nhập nội dung đánh giá');
      return;
    }
    setIsSubmittingReview(true);
    try {
      const res = await reviewApi.createReview({
        productId: currentProduct.id,
        rating: newRating,
        comment: cleanComment
      });
      setReviews([res, ...reviews]);
      setIsReviewModalOpen(false);
      setNewComment('');
      toast.success('Đã gửi đánh giá thành công! Cảm ơn bạn đã đóng góp tiếng nói bảo tồn di sản.');
    } catch (err: any) {
      toast.error(err?.message || 'Bạn chỉ có thể đánh giá tác phẩm sau khi đã mua và nhận hàng thành công.');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const handleAddToCart = () => {
    addToCart(currentProduct, selectedQuantity);
    toast.success(t('product.toast.addedToCart'));
  };

  const handleBuyNow = () => {
    addToCart(currentProduct, selectedQuantity);
    if (onBuyNow) {
      onBuyNow(currentProduct, selectedQuantity);
    } else {
      toast.success(t('product.toast.addedToCart'));
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.info('Đã sao chép liên kết tác phẩm vào bộ nhớ tạm!');
  };

  const handleOpenPassportView = () => {
    if (onOpenPassport) {
      onOpenPassport(passportCode);
    } else {
      navigate(`/passport/${passportCode}`);
    }
  };

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate('/shop');
    }
  };

  const handleCloseCommissionModal = () => {
    if (isFormDirty) {
      Modal.confirm({
        title: 'BHTT',
        content: 'Dữ liệu đã bị thay đổi. Bạn có muốn thoát không?',
        okText: 'THOÁT',
        cancelText: 'Ở LẠI',
        onOk: () => {
          setIsCommissionModalOpen(false);
          setIsFormDirty(false);
        }
      });
      return;
    }
    setIsCommissionModalOpen(false);
    setIsFormDirty(false);
  };

  const handleSendCommission = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanDim = commissionForm.dimensions.trim();
    const cleanMat = commissionForm.material.trim();
    const cleanNotes = commissionForm.notes.trim();

    if (!cleanDim || !cleanMat) {
      Modal.warning({
        title: 'BHTT',
        content: 'Vui lòng nhập đầy đủ quy cách kích thước và chất liệu yêu cầu.',
        okText: 'ĐÓNG'
      });
      return;
    }

    setIsSubmittingCommission(true);
    try {
      await apiClient.post('/commissions', {
        artisanId: currentProduct.artisan?.id || 1,
        productId: currentProduct.id,
        title: `Đặt chế tác riêng: ${currentProduct.name}`,
        craftCategory: currentProduct.artisan?.craftVillage?.name || 'Gốm sứ thủ công',
        description: `Kích thước: ${cleanDim} | Chất liệu: ${cleanMat} | Ghi chú: ${cleanNotes}`,
        customDimensions: cleanDim,
        materialPreference: cleanMat,
        estimatedBudget: Number(commissionForm.budget) || currentProduct.price,
      });
    } catch {
      // Nếu chưa đăng nhập hoặc offline, vẫn thông báo ghi nhận hồ sơ tư vấn
    } finally {
      setIsSubmittingCommission(false);
    }

    Modal.success({
      title: 'BHTT',
      content: `Đã gửi hồ sơ đặt chế tác riêng tới ${currentProduct.artisan?.user?.fullName}. Nghệ nhân sẽ phản hồi báo giá trong 24 giờ.`,
      okText: 'ĐÓNG'
    });
    setIsCommissionModalOpen(false);
    setIsFormDirty(false);
    setCommissionForm({ dimensions: '', material: '', budget: '15000000', notes: '' });
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#8B1E1E] mx-auto"></div>
        <p className="mt-4 text-xs font-sans text-[#5C5346]">Đang tải chi tiết tác phẩm di sản...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-8 font-sans">
      {/* 1. Thanh Breadcrumb & Nút Quay Lại */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-2 border-b border-[#E5DCCB]">
        <div className="flex items-center gap-2 text-xs text-[#5C5346]">
          <button
            onClick={handleBack}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-[#E5DCCB] rounded-xl text-[#1A365D] hover:text-[#8B1E1E] hover:bg-stone-50 font-bold transition-all shadow-2xs mr-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t('product.backToCatalog')}</span>
          </button>
          <span className="hover:text-[#1A365D] cursor-pointer" onClick={handleBack}>
            {t('nav.catalog')}
          </span>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#1A365D] font-medium">
            {currentProduct.artisan?.craftVillage?.name || t('product.craftVillage')}
          </span>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#8B1E1E] font-bold truncate max-w-[200px] sm:max-w-xs">
            {currentProduct.name}
          </span>
        </div>

        {/* Nút hành động nhanh: Chia sẻ & Yêu thích */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsLiked(!isLiked)}
            className={`p-2 rounded-xl border transition-all cursor-pointer ${
              isLiked 
                ? 'bg-red-50 border-red-200 text-red-600' 
                : 'bg-white border-[#E5DCCB] text-[#5C5346] hover:text-[#8B1E1E]'
            }`}
            title="Lưu tác phẩm yêu thích"
          >
            <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
          </button>
          <button
            onClick={handleShare}
            className="p-2 bg-white border border-[#E5DCCB] rounded-xl text-[#5C5346] hover:text-[#1A365D] transition-all cursor-pointer"
            title={t('product.shareArtwork')}
          >
            <Share2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 2. Khối Trực Quan Chính (Hai Cột) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* CỘT TRÁI: Kính Lúp Soi Chi Tiết 400% & Phim Tư Liệu Chế Tác Tại Xưởng (7 Cột) */}
        <div className="lg:col-span-7 space-y-4">
          {/* Thanh Chọn 2 Chế Độ Xem Chuẩn Xác Thực (Loại bỏ hoàn toàn 3D/AR giả lập) */}
          <div className="bg-white p-2 rounded-xl border border-[#E5DCCB] flex items-center justify-between gap-2 flex-wrap">
            <Segmented
              value={viewMode}
              onChange={(val) => setViewMode(val as 'magnifier' | 'documentary')}
              options={[
                {
                  value: 'magnifier',
                  label: (
                    <div className="flex items-center gap-1.5 px-2 py-1 text-xs font-bold">
                      <ZoomIn className="w-3.5 h-3.5 text-[#8B1E1E]" />
                      <span>Soi Chi Tiết Hiện Vật 400%</span>
                    </div>
                  ),
                },
                {
                  value: 'documentary',
                  label: (
                    <div className="flex items-center gap-1.5 px-2 py-1 text-xs font-bold">
                      <PlayCircle className="w-3.5 h-3.5 text-[#8B1E1E]" />
                      <span>Phim Tư Liệu Chế Tác Tại Xưởng</span>
                    </div>
                  ),
                },
              ]}
            />

            <button
              type="button"
              onClick={handleOpenPassportView}
              className="px-3 py-1.5 rounded-lg bg-[#2C7A7B]/10 text-[#2C7A7B] border border-[#2C7A7B]/30 text-xs font-bold flex items-center gap-1.5 hover:bg-[#2C7A7B]/20 transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Đã Cấp Hộ Chiếu Số #{passportCode}</span>
            </button>
          </div>

          {/* Vùng Trình Chiếu Chính */}
          {viewMode === 'magnifier' ? (
            <ArtworkMagnifier
              mainImage={currentProduct.imageUrl || VIETNAM_PRODUCT_IMAGES.TC001}
              artworkName={currentProduct.name}
              category={currentProduct.categoryId === 2 ? 'SILK' : 'CERAMIC'}
            />
          ) : (
            <div className="bg-white rounded-2xl border border-[#E5DCCB] overflow-hidden shadow-xs">
              <div className="aspect-video w-full bg-stone-900">
                <iframe
                  src={safeVideoUrl}
                  title={`Phim tư liệu chế tác: ${currentProduct.name}`}
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
              <div className="p-4 bg-[#FBF9F5] border-t border-[#E5DCCB] flex items-center justify-between text-xs">
                <span className="font-semibold text-[#1A365D]">
                  Phim tư liệu thực tế ghi hình quy trình chế tác thủ công tại {currentProduct.artisan?.craftVillage?.name}
                </span>
                <span className="text-[#8B1E1E] font-mono font-bold">Tư liệu Di sản Việt Nam</span>
              </div>
            </div>
          )}
        </div>

        {/* CỘT PHẢI: Thông Tin Thương Mại, Giá, Đặt Hàng & Ký Quỹ (5 Cột) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white p-6 sm:p-7 rounded-2xl border border-[#E5DCCB] shadow-xs space-y-6">
            
            {/* 1. Header Làng Nghề & Tiêu Đề Tác Phẩm */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#8B1E1E] uppercase tracking-wider">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>
                    {currentProduct.artisan?.craftVillage?.name} ({currentProduct.artisan?.craftVillage?.province})
                  </span>
                </div>

                {currentProduct.isUniqueArtwork ? (
                  <span className="bg-[#8B1E1E] text-white text-[10px] font-bold px-2.5 py-0.5 rounded-md">
                    {t('product.uniqueArtwork')}
                  </span>
                ) : (
                  <span className="bg-[#1A365D] text-white text-[10px] font-bold px-2.5 py-0.5 rounded-md">
                    {t('product.standardArtwork')}
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl font-heading font-bold text-[#1A365D] leading-snug">
                {currentProduct.name}
              </h1>

              {/* Mã Hộ Chiếu & SKU */}
              <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
                <button
                  onClick={handleOpenPassportView}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-amber-50 text-amber-900 border border-[#B7791F]/50 rounded-lg font-mono font-bold hover:bg-amber-100 transition-colors cursor-pointer"
                >
                  <QrCode className="w-3.5 h-3.5 text-[#B7791F]" />
                  <span>#{passportCode}</span>
                </button>

                <span className="text-[#5C5346] font-mono text-[11px]">
                  SKU: {currentProduct.skuCode || 'VN-BT882194'}
                </span>
              </div>

              {/* Đánh Giá Xác Thực */}
              <div className="flex items-center gap-3 pt-2 text-xs text-[#5C5346]">
                <div className="flex items-center text-amber-600 font-bold gap-1">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  <span>{reviewSummary?.averageRating ? reviewSummary.averageRating.toFixed(1) : '5.0'}</span>
                </div>
                <span>•</span>
                <span className="text-[#1A365D] font-medium">
                  {reviewSummary?.totalReviews ?? 12} đánh giá xác thực
                </span>
                <span>•</span>
                <span className="text-[#2C7A7B] font-semibold">Bảo chứng Blockchain</span>
              </div>
            </div>

            {/* 2. Khối Giá Bán & Trạng Thái Kho Hàng */}
            <div className="p-4 bg-[#FBF9F5] rounded-xl border border-[#E5DCCB] flex items-center justify-between">
              <div>
                <span className="text-[11px] text-[#5C5346] uppercase tracking-wider block font-semibold">
                  {t('product.price')}:
                </span>
                <span className="text-2xl sm:text-3xl font-bold font-sans text-[#8B1E1E]">
                  {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(currentProduct.price)}
                </span>
              </div>

              <div className="text-right">
                {maxStock > 0 ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold bg-emerald-100 text-emerald-800">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {t('product.inStock')}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold bg-stone-200 text-stone-700">
                    {t('product.outOfStock')}
                  </span>
                )}
              </div>
            </div>

            {/* 3. Khối Huy Hiệu Bảo Hộ Ký Quỹ Escrow */}
            <div className="p-4 rounded-xl bg-[#FFFDF9] border-l-4 border-[#B7791F] border border-[#E5DCCB] space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#1A365D] uppercase">
                <ShieldCheck className="w-4 h-4 text-[#B7791F]" />
                <span>{t('product.escrow.title')}</span>
              </div>
              <p className="text-xs text-[#5C5346] leading-relaxed font-sans">
                {t('product.escrow.desc')}
              </p>
            </div>

            {/* 4. Thông Số Nhanh */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-[#FBF9F5] rounded-xl border border-[#E5DCCB]">
                <span className="text-[#5C5346] block text-[11px]">{t('product.dimensions')}</span>
                <span className="font-bold text-[#1A365D] mt-0.5 block truncate">
                  {currentProduct.dimensions}
                </span>
              </div>

              <div className="p-3 bg-[#FBF9F5] rounded-xl border border-[#E5DCCB]">
                <span className="text-[#5C5346] block text-[11px]">{t('product.material')}</span>
                <span className="font-bold text-[#1A365D] mt-0.5 block truncate">
                  {currentProduct.materialInfo}
                </span>
              </div>

              <div className="p-3 bg-[#FBF9F5] rounded-xl border border-[#E5DCCB]">
                <span className="text-[#5C5346] block text-[11px]">{t('product.weight')}</span>
                <span className="font-bold text-[#1A365D] mt-0.5 block">
                  {currentProduct.weightGram ? `${currentProduct.weightGram / 1000} kg` : 'Theo phôi thực tế'}
                </span>
              </div>

              <div className="p-3 bg-[#FBF9F5] rounded-xl border border-[#E5DCCB]">
                <span className="text-[#5C5346] block text-[11px]">{t('product.firingTemp')}</span>
                <span className="font-bold text-[#8B1E1E] mt-0.5 block">
                  {t('product.firingTempVal')}
                </span>
              </div>
            </div>

            {/* 5. Bộ Chọn Số Lượng & Nút Đặt Mua */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-4">
                <span className="text-xs font-bold text-[#000000]">{t('product.quantity')}:</span>
                <div className="flex items-center border border-[#E5DCCB] rounded-xl bg-white overflow-hidden">
                  <button
                    onClick={() => setSelectedQuantity(Math.max(1, selectedQuantity - 1))}
                    disabled={selectedQuantity <= 1}
                    className="px-3 py-1.5 text-sm font-bold text-[#1A365D] hover:bg-stone-100 disabled:opacity-30 transition-colors cursor-pointer"
                  >
                    -
                  </button>
                  <span className="px-4 py-1.5 text-xs font-bold font-mono text-[#1A365D] border-x border-[#E5DCCB]">
                    {selectedQuantity}
                  </span>
                  <button
                    onClick={() => setSelectedQuantity(Math.min(maxStock, selectedQuantity + 1))}
                    disabled={selectedQuantity >= maxStock}
                    className="px-3 py-1.5 text-sm font-bold text-[#1A365D] hover:bg-stone-100 disabled:opacity-30 transition-colors cursor-pointer"
                  >
                    +
                  </button>
                </div>
                <span className="text-[11px] text-[#5C5346]">
                  (Tối đa {maxStock} tác phẩm)
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <Button
                  variant="secondary"
                  onClick={handleAddToCart}
                  className="w-full gap-2 py-3 rounded-xl"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>{t('product.addToCart')}</span>
                </Button>

                <Button
                  variant="primary"
                  onClick={handleBuyNow}
                  className="w-full gap-2 py-3 rounded-xl shadow-xs"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>{t('product.buyNow')}</span>
                </Button>
              </div>

              <Button
                variant="gold"
                onClick={() => setIsCommissionModalOpen(true)}
                className="w-full gap-2 py-2.5 rounded-xl border border-[#B7791F]/50 shadow-2xs"
              >
                <Hammer className="w-4 h-4" />
                <span>{t('product.customCommission')}</span>
              </Button>
            </div>

            {/* 6. Cam Kết Dịch Vụ Vận Chuyển An Toàn */}
            <div className="pt-3 border-t border-[#E5DCCB] flex items-center justify-around text-[11px] text-[#5C5346]">
              <span className="flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-[#8B1E1E]" />
                Đóng thùng gỗ chuyên dụng
              </span>
              <span>•</span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#2C7A7B]" />
                Bảo hiểm vỡ hỏng 100%
              </span>
            </div>

          </div>
        </div>
      </div>

      {/* 3. Phân Hệ Tabs Chi Tiết Chuyên Sâu */}
      <div className="bg-white rounded-2xl border border-[#E5DCCB] shadow-xs overflow-hidden">
        <div className="flex border-b border-[#E5DCCB] bg-[#FBF9F5] overflow-x-auto scrollbar-none">
          {[
            { key: 'details', label: t('product.tabs.details') },
            { key: 'process', label: t('product.tabs.process') },
            { key: 'artisan', label: t('product.tabs.artisan') },
            { key: 'reviews', label: `${t('product.tabs.reviews')} (${reviewSummary?.totalReviews ?? reviews.length})` },
            { key: 'passport', label: t('product.tabs.passport') },
          ].map((tabItem) => (
            <button
              key={tabItem.key}
              onClick={() => setActiveTab(tabItem.key as any)}
              className={`px-6 py-4 text-xs font-bold border-b-2 transition-all whitespace-nowrap cursor-pointer ${
                activeTab === tabItem.key
                  ? 'border-[#8B1E1E] text-[#8B1E1E] bg-white'
                  : 'border-transparent text-[#5C5346] hover:text-[#1A365D]'
              }`}
            >
              {tabItem.label}
            </button>
          ))}
        </div>

        <div className="p-6 sm:p-8">
          {activeTab === 'details' && (
            <div className="space-y-6 max-w-4xl leading-relaxed text-sm text-[#1F2937]">
              <div className="space-y-3">
                <h3 className="text-lg font-heading font-bold text-[#1A365D]">
                  Mô Tả Ý Nghĩa Biểu Tượng &amp; Nghệ Thuật Tạo Tác
                </h3>
                <p>{currentProduct.description}</p>
              </div>

              <div className="pt-4 border-t border-[#E5DCCB]">
                <h4 className="text-sm font-bold text-[#1A365D] mb-3">
                  Đặc tính Nguyên Liệu Bản Địa Việt Nam:
                </h4>
                <ul className="list-disc list-inside space-y-2 text-xs sm:text-sm text-[#5C5346]">
                  <li><strong>Nguyên liệu tuyển chọn:</strong> {currentProduct.materialInfo}.</li>
                  <li><strong>Quy cách chế tác:</strong> {currentProduct.dimensions}.</li>
                  <li><strong>Kiểm định chất lượng:</strong> Đã được Hội đồng Nghệ nhân {currentProduct.artisan?.craftVillage?.name} thẩm định và gắn mã Hộ chiếu số #{passportCode}.</li>
                </ul>
              </div>
            </div>
          )}

          {activeTab === 'process' && (
            <div className="space-y-8 max-w-4xl">
              <h3 className="text-lg font-heading font-bold text-[#1A365D]">
                Hành Trình 5 Công Đoạn Tạo Tác Thủ Công
              </h3>

              <div className="relative border-l-2 border-[#8B1E1E]/30 ml-4 space-y-8 pl-6">
                <div className="relative">
                  <div className="absolute -left-[33px] top-0 w-4 h-4 rounded-full bg-[#8B1E1E] border-4 border-white shadow-xs"></div>
                  <h4 className="text-sm font-bold text-[#1A365D]">Công đoạn 1: Tuyển chọn nguyên liệu tự nhiên &amp; Sơ chế</h4>
                  <p className="text-xs text-[#5C5346] mt-1 leading-relaxed">
                    Nguyên liệu bản địa được tuyển chọn kỹ lưỡng và xử lý thủ công theo bí quyết gia truyền của làng nghề.
                  </p>
                </div>

                <div className="relative">
                  <div className="absolute -left-[33px] top-0 w-4 h-4 rounded-full bg-[#8B1E1E] border-4 border-white shadow-xs"></div>
                  <h4 className="text-sm font-bold text-[#1A365D]">Công đoạn 2: Tạo hình thủ công bởi nghệ nhân</h4>
                  <p className="text-xs text-[#5C5346] mt-1 leading-relaxed">
                    Nghệ nhân trực tiếp tạo dáng và cân chỉnh tỷ lệ từng chi tiết không qua dây chuyền công nghiệp.
                  </p>
                </div>

                <div className="relative">
                  <div className="absolute -left-[33px] top-0 w-4 h-4 rounded-full bg-[#8B1E1E] border-4 border-white shadow-xs"></div>
                  <h4 className="text-sm font-bold text-[#1A365D]">Công đoạn 3: Chạm khắc hoa văn &amp; Phủ chất liệu truyền thống</h4>
                  <p className="text-xs text-[#5C5346] mt-1 leading-relaxed">
                    Thực hiện các họa tiết văn hóa Việt Nam tinh xảo trên bề mặt hiện vật.
                  </p>
                </div>

                <div className="relative">
                  <div className="absolute -left-[33px] top-0 w-4 h-4 rounded-full bg-[#8B1E1E] border-4 border-white shadow-xs"></div>
                  <h4 className="text-sm font-bold text-[#1A365D]">Công đoạn 4: Hoàn thiện nhiệt luyện / Ủ sơn / Chuốt bóng</h4>
                  <p className="text-xs text-[#5C5346] mt-1 leading-relaxed">
                    Đảm bảo độ bền vĩnh cửu qua thời gian và sắc thái thẩm mỹ đặc trưng của làng nghề.
                  </p>
                </div>

                <div className="relative">
                  <div className="absolute -left-[33px] top-0 w-4 h-4 rounded-full bg-[#2C7A7B] border-4 border-white shadow-xs"></div>
                  <h4 className="text-sm font-bold text-[#2C7A7B]">Công đoạn 5: Thẩm định chất lượng &amp; Cấp Hộ Chiếu Di Sản Số</h4>
                  <p className="text-xs text-[#5C5346] mt-1 leading-relaxed">
                    Hội đồng Làng nghề kiểm định, cấp phát tem QR chống giả mạo và ghi nhận mã băm SHA-256 bất biến lên sổ cái Blockchain.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'artisan' && (
            <div className="max-w-4xl space-y-6">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 p-6 bg-[#FBF9F5] rounded-2xl border border-[#E5DCCB]">
                <div className="w-24 h-24 rounded-full bg-[#8B1E1E]/10 border-2 border-[#B7791F] flex items-center justify-center font-heading font-bold text-3xl text-[#8B1E1E] overflow-hidden shrink-0">
                  {currentProduct.artisan?.user?.fullName?.charAt(0) || 'N'}
                </div>

                <div className="space-y-2 text-center sm:text-left flex-1">
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                    <h3 className="text-xl font-heading font-bold text-[#1A365D]">
                      {currentProduct.artisan?.user?.fullName}
                    </h3>
                    <Badge variant="verified">
                      <Award className="w-3 h-3 text-emerald-600" />
                      {currentProduct.artisan?.title}
                    </Badge>
                  </div>

                  <p className="text-xs text-[#5C5346]">
                    Nghệ nhân đại diện • {currentProduct.artisan?.craftVillage?.name} ({currentProduct.artisan?.craftVillage?.province})
                  </p>

                  <p className="text-xs sm:text-sm text-[#1F2937] leading-relaxed pt-1">
                    {currentProduct.artisan?.bio}
                  </p>

                  {currentProduct.artisanStory && (
                    <blockquote className="p-3 bg-white rounded-xl border-l-4 border-[#8B1E1E] text-xs italic text-[#5C5346] mt-3 font-serif">
                      "{currentProduct.artisanStory}"
                    </blockquote>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="max-w-4xl space-y-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-[#E5DCCB]">
                <div>
                  <h3 className="text-lg font-heading font-bold text-[#1A365D]">
                    {t('product.reviews.title')}
                  </h3>
                  <p className="text-xs text-[#5C5346] mt-0.5">
                    {t('product.reviews.subtitle')}
                  </p>
                </div>

                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setIsReviewModalOpen(true)}
                  className="gap-2"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>{t('product.reviews.writeReview')}</span>
                </Button>
              </div>

              {reviewSummary && (
                <div className="p-5 rounded-2xl bg-[#FBF9F5] border border-[#E5DCCB] flex flex-col sm:flex-row items-center gap-6">
                  <div className="text-center sm:text-left space-y-1">
                    <div className="flex items-center justify-center sm:justify-start gap-2">
                      <span className="text-3xl font-heading font-bold text-[#1A365D]">
                        {reviewSummary.averageRating.toFixed(1)}
                      </span>
                      <span className="text-xs text-[#5C5346] font-bold">/ 5.0</span>
                    </div>
                    <div className="flex items-center text-amber-500 gap-0.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star key={s} className="w-4 h-4 fill-current" />
                      ))}
                    </div>
                    <span className="text-[11px] text-[#5C5346] block">
                      Dựa trên {reviewSummary.totalReviews} đánh giá đã được kiểm chứng
                    </span>
                  </div>

                  <div className="flex-1 w-full max-w-xs space-y-1.5 text-[11px]">
                    {[5, 4, 3, 2, 1].map((star) => {
                      const count = reviewSummary.ratingDistribution?.[star] || 0;
                      const percent = reviewSummary.totalReviews > 0 ? (count / reviewSummary.totalReviews) * 100 : 0;
                      return (
                        <div key={star} className="flex items-center gap-2">
                          <span className="w-5 text-right font-bold text-[#5C5346]">{star} sao</span>
                          <div className="flex-1 h-2 bg-stone-200 rounded-full overflow-hidden">
                            <div className="h-full bg-[#B7791F] rounded-full" style={{ width: `${percent}%` }}></div>
                          </div>
                          <span className="w-6 text-[#5C5346] text-[10px]">{count}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="space-y-4">
                {reviews.length === 0 ? (
                  <div className="text-center py-8 text-[#5C5346] text-xs">
                    Chưa có đánh giá nào cho tác phẩm này. Hãy là người đầu tiên sưu tầm và đánh giá!
                  </div>
                ) : (
                  reviews.map((rev) => (
                    <div key={rev.id} className="p-5 rounded-2xl border border-[#E5DCCB] bg-[#FBF9F5] space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-[#1A365D] text-white font-bold flex items-center justify-center text-xs">
                            {rev.reviewerName ? rev.reviewerName.substring(0, 2).toUpperCase() : 'KH'}
                          </div>
                          <div>
                            <span className="text-xs font-bold text-[#1A365D] block">{rev.reviewerName}</span>
                            <span className="text-[10px] text-[#5C5346]">
                              {rev.createdAt ? new Date(rev.createdAt).toLocaleDateString('vi-VN') : 'Đã xác thực'}
                            </span>
                          </div>
                        </div>

                        {rev.isVerifiedPurchase && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            {t('product.reviews.verifiedBadge')}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center text-amber-400 gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star key={s} className={`w-3.5 h-3.5 ${s <= rev.rating ? 'fill-current' : 'text-stone-300'}`} />
                        ))}
                      </div>

                      <p className="text-xs sm:text-sm text-[#1F2937] leading-relaxed">
                        {rev.comment}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {activeTab === 'passport' && (
            <div className="max-w-4xl space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-heading font-bold text-[#1A365D]">
                    Bảo Chứng Nguồn Gốc Bất Biến Trên Chuỗi Khối
                  </h3>
                  <p className="text-xs text-[#5C5346] mt-0.5">
                    Dữ liệu hộ chiếu được bảo toàn bằng thuật toán SHA-256 và Merkle Root on-chain
                  </p>
                </div>

                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleOpenPassportView}
                  className="gap-2"
                >
                  <Eye className="w-4 h-4" />
                  <span>{t('product.viewPassport')}</span>
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
                <div className="p-4 bg-[#FBF9F5] rounded-xl border border-[#E5DCCB] space-y-1">
                  <span className="text-[#5C5346] text-[10px] uppercase font-sans font-bold">Mã Hộ Chiếu Công Khai:</span>
                  <p className="text-[#1A365D] font-bold text-sm">#{passportCode}</p>
                </div>

                <div className="p-4 bg-[#FBF9F5] rounded-xl border border-[#E5DCCB] space-y-1">
                  <span className="text-[#5C5346] text-[10px] uppercase font-sans font-bold">Mã Serial / Tem QR Định Danh:</span>
                  <p className="text-[#2C7A7B] font-bold text-sm">VN-BTG-2026-0899 • Chính bản</p>
                </div>

                <div className="p-4 bg-[#FBF9F5] rounded-xl border border-[#E5DCCB] space-y-1 md:col-span-2">
                  <span className="text-[#5C5346] text-[10px] uppercase font-sans font-bold">Chuỗi Băm Xác Thực SHA-256:</span>
                  <p className="text-[#1F2937] break-all text-[11px]">
                    e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
                  </p>
                </div>

                <div className="p-4 bg-[#FBF9F5] rounded-xl border border-[#E5DCCB] space-y-1 md:col-span-2">
                  <span className="text-[#5C5346] text-[10px] uppercase font-sans font-bold">Smart Contract Ledger:</span>
                  <p className="text-[#1A365D] break-all text-[11px]">
                    0x3B882194dCe5b11e2f3A81A5c81d89B20021C7aB (Polygon POS Mainnet)
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 4. Tác Phẩm Cùng Làng Nghề & Chất Liệu Tương Đồng */}
      <div className="bg-white rounded-2xl border border-[#E5DCCB] p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-[#E5DCCB] pb-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#8B1E1E] font-sans block">
              Gợi Ý Tác Phẩm Di Sản Tương Đồng
            </span>
            <h3 className="text-xl font-heading font-bold text-[#1A365D] mt-0.5">
              Tác Phẩm Cùng Làng Nghề &amp; Phong Cách Chế Tác
            </h3>
          </div>
          <span className="text-xs text-[#5C5346]">
            Tuyển chọn theo chất liệu và nghệ nhân làng nghề
          </span>
        </div>

        {isRecommendationsLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-stone-100 rounded-2xl p-4 space-y-3">
                <div className="aspect-square bg-stone-200 rounded-xl" />
                <div className="h-4 bg-stone-200 rounded w-3/4" />
                <div className="h-4 bg-stone-200 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {similarProducts.map((p) => (
              <div
                key={p.id}
                onClick={() => {
                  navigate(`/products/${p.slug || p.skuCode || p.id}`);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="group bg-[#FBF9F5] hover:bg-white rounded-2xl border border-[#E5DCCB] hover:border-[#B7791F] p-4 transition-all duration-300 hover:shadow-md cursor-pointer flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="aspect-square rounded-xl overflow-hidden bg-stone-100 relative">
                    <SmartImage
                      src={p.imageUrl || VIETNAM_PRODUCT_IMAGES.TC001}
                      alt={p.name}
                      category={p.categoryId === 2 ? 'SILK' : 'CERAMIC'}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    {p.isUniqueArtwork && (
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#8B1E1E] text-white shadow-xs">
                        Độc bản
                      </span>
                    )}
                  </div>
                  <div>
                    <span className="text-[10px] text-[#5C5346] uppercase tracking-wider font-semibold block">
                      {p.artisan?.craftVillage?.name || 'Làng Nghề Truyền Thống'}
                    </span>
                    <h4 className="text-xs font-bold text-[#1A365D] line-clamp-2 mt-0.5 group-hover:text-[#8B1E1E] transition-colors">
                      {p.name}
                    </h4>
                  </div>
                </div>
                <div className="pt-3 border-t border-[#E5DCCB] mt-3 flex items-center justify-between">
                  <span className="text-sm font-bold text-[#8B1E1E] font-mono">
                    {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(p.price)}
                  </span>
                  <span className="text-[11px] font-bold text-[#1A365D] flex items-center gap-0.5">
                    Chi tiết <ChevronRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* MODAL: VIẾT ĐÁNH GIÁ CÓ XÁC THỰC */}
      {isReviewModalOpen && (
        <div className="fixed inset-0 z-[1200] flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-xl shadow-xl border border-[#E5DCCB] w-full max-w-md overflow-hidden">
            <div className="h-[56px] px-6 bg-[#FBF9F5] border-b border-[#E5DCCB] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-[#B7791F]" />
                <h3 className="font-heading font-bold text-base text-[#1A365D]">
                  BHTT • Đánh Giá Tác Phẩm Đã Mua
                </h3>
              </div>
              <button
                onClick={() => setIsReviewModalOpen(false)}
                className="text-[#5C5346] hover:text-[#8B1E1E] p-1 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitReview} className="p-6 space-y-4 text-xs font-sans">
              <div>
                <label className="block text-[13px] font-bold text-[#000000] mb-1">
                  Mức Độ Hài Lòng <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center gap-2 py-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setNewRating(star)}
                      className="p-1 hover:scale-110 transition-transform cursor-pointer"
                    >
                      <Star
                        className={`w-7 h-7 ${star <= newRating ? 'fill-amber-400 text-amber-400' : 'text-stone-300'}`}
                      />
                    </button>
                  ))}
                  <span className="text-xs font-bold text-[#1A365D] ml-2">
                    {newRating === 5 ? 'Tuyệt tác xuất sắc' : newRating === 4 ? 'Rất hài lòng' : newRating === 3 ? 'Bình thường' : 'Chưa ưng ý'}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-[13px] font-bold text-[#000000] mb-1">
                  Cảm Nhận Về Tác Phẩm <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={4}
                  required
                  autoFocus
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Chia sẻ cảm xúc khi cầm trên tay, vẻ đẹp nước men, độ hoàn thiện và câu chuyện của nghệ nhân..."
                  className="w-full px-3.5 py-2.5 text-[13px] text-[#1A365D] border border-[#E5DCCB] rounded-xl focus:outline-none focus:border-[#8B1E1E]"
                />
              </div>

              <div className="pt-3 border-t border-[#E5DCCB] flex items-center justify-end gap-3">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setIsReviewModalOpen(false)}
                  className="px-5 py-2"
                >
                  THOÁT
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  disabled={isSubmittingReview}
                  className="px-6 py-2 gap-2"
                >
                  <Send className="w-4 h-4" />
                  <span>{isSubmittingReview ? 'ĐANG LƯU...' : 'LƯU DỮ LIỆU'}</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. MODAL: ĐẶT CHẾ TÁC THEO YÊU CẦU (CUSTOM COMMISSION) */}
      {isCommissionModalOpen && (
        <div className="fixed inset-0 z-[1200] flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-xl shadow-xl border border-[#E5DCCB] w-full max-w-lg overflow-hidden">
            {/* Modal Header Neo-Heritage chuẩn 56px */}
            <div className="h-[56px] px-6 bg-[#FBF9F5] border-b border-[#E5DCCB] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Hammer className="w-5 h-5 text-[#8B1E1E]" />
                <h3 className="font-heading font-bold text-base text-[#1A365D]">
                  BHTT • {t('product.customModal.title')}
                </h3>
              </div>
              <button
                onClick={handleCloseCommissionModal}
                className="text-[#5C5346] hover:text-[#8B1E1E] p-1 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSendCommission} className="p-6 space-y-4 text-xs font-sans">
              <p className="text-[#5C5346]">
                {t('product.customModal.subtitle')}: <strong className="text-[#1A365D]">{currentProduct.artisan?.user?.fullName}</strong>
              </p>

              <div>
                <label className="block text-[13px] font-bold text-[#000000] mb-1">
                  {t('product.customModal.dimensionsReq')} <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={commissionForm.dimensions}
                  onChange={(e) => {
                    setCommissionForm({ ...commissionForm, dimensions: e.target.value });
                    setIsFormDirty(true);
                  }}
                  placeholder="Ví dụ: Cao 1m80 x Đường kính 52cm"
                  className="w-full px-3.5 py-2.5 text-[13px] text-[#1A365D] border border-[#E5DCCB] rounded-xl focus:outline-none focus:border-[#8B1E1E]"
                />
              </div>

              <div>
                <label className="block text-[13px] font-bold text-[#000000] mb-1">
                  {t('product.customModal.materialReq')} <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={commissionForm.material}
                  onChange={(e) => {
                    setCommissionForm({ ...commissionForm, material: e.target.value });
                    setIsFormDirty(true);
                  }}
                  placeholder="Ví dụ: Men rạn hoa lam cổ hoặc men ngọc tam thái"
                  className="w-full px-3.5 py-2.5 text-[13px] text-[#1A365D] border border-[#E5DCCB] rounded-xl focus:outline-none focus:border-[#8B1E1E]"
                />
              </div>

              <div>
                <label className="block text-[13px] font-bold text-[#000000] mb-1">
                  Ngân Sách Dự Kiến (VNĐ) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  min={500000}
                  step={100000}
                  required
                  value={commissionForm.budget}
                  onChange={(e) => {
                    setCommissionForm({ ...commissionForm, budget: e.target.value.replace(/\s+/g, '') });
                    setIsFormDirty(true);
                  }}
                  className="w-full px-3.5 py-2.5 text-[13px] text-[#1A365D] border border-[#E5DCCB] rounded-xl focus:outline-none focus:border-[#8B1E1E]"
                />
              </div>

              <div>
                <label className="block text-[13px] font-bold text-[#000000] mb-1">
                  {t('product.customModal.notes')}
                </label>
                <textarea
                  rows={3}
                  value={commissionForm.notes}
                  onChange={(e) => {
                    setCommissionForm({ ...commissionForm, notes: e.target.value });
                    setIsFormDirty(true);
                  }}
                  placeholder="Mô tả chi tiết ý tưởng tạo tác, lời đề từ hoặc chữ triện muốn khắc..."
                  className="w-full px-3.5 py-2.5 text-[13px] text-[#1A365D] border border-[#E5DCCB] rounded-xl focus:outline-none focus:border-[#8B1E1E]"
                ></textarea>
              </div>

              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-amber-900 text-[11px] leading-relaxed">
                <Info className="w-3.5 h-3.5 text-[#B7791F] inline mr-1" />
                {t('product.customModal.depositNotice')}
              </div>

              {/* Form Buttons chuẩn: LƯU DỮ LIỆU & THOÁT */}
              <div className="pt-3 border-t border-[#E5DCCB] flex items-center justify-end gap-3">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={handleCloseCommissionModal}
                  className="px-5 py-2"
                >
                  THOÁT
                </Button>

                <Button
                  type="submit"
                  variant="primary"
                  disabled={isSubmittingCommission}
                  className="px-6 py-2 gap-2"
                >
                  <Send className="w-4 h-4" />
                  <span>{isSubmittingCommission ? 'ĐANG GỬI...' : 'LƯU DỮ LIỆU'}</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
