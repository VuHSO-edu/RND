import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Segmented } from 'antd';
import {
  ShoppingBag,
  ShieldCheck,
  QrCode,
  MapPin,
  Award,
  CheckCircle2,
  ChevronRight,
  Eye,
  Star,
  Share2,
  Heart,
  Truck,
  Send,
  X,
  MessageSquare,
  Info,
  ZoomIn,
  PlayCircle,
  Hammer,
  Copy,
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
import { HeritageModal } from '../../../components/ui/HeritageModal';
import { sha256Hex } from '../../../utils/sha256';
import { VIETNAM_HERITAGE_VIDEOS, VIETNAM_PRODUCT_IMAGES } from '../../../constants/vietnamHeritageMedia';
import { toast } from 'sonner';

/** Địa chỉ ledger minh họa trên tab Hộ Chiếu. */
const DEMO_LEDGER_ADDRESS = '0x3B882194dCe5b11e2f3A81A5c81d89B20021C7aB';

type DetailTabKey = 'details' | 'process' | 'artisan' | 'reviews' | 'passport';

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
  onBuyNow,
}) => {
  const { t } = useTranslation(['translation', 'commerce']);
  const navigate = useNavigate();
  const { slug: routeSlug } = useParams<{ slug: string }>();
  const slug = propSlug || routeSlug;
  const addToCart = useCartStore((state) => state.addToCart);

  const [product, setProduct] = useState<Product | null>(initialProduct || null);
  const [loading, setLoading] = useState<boolean>(!initialProduct && !!slug);
  const [viewMode, setViewMode] = useState<'magnifier' | 'documentary'>('magnifier');
  const [selectedQuantity, setSelectedQuantity] = useState<number>(1);
  const [activeTab, setActiveTab] = useState<DetailTabKey>('details');
  const [isCommissionModalOpen, setIsCommissionModalOpen] = useState<boolean>(false);
  const [isLiked, setIsLiked] = useState<boolean>(false);
  const [isBuyConfirmOpen, setIsBuyConfirmOpen] = useState<boolean>(false);
  const [videoLoaded, setVideoLoaded] = useState<boolean>(false);
  const [isBuyBlockVisible, setIsBuyBlockVisible] = useState<boolean>(true);
  const buyBlockRef = useRef<HTMLDivElement | null>(null);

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
    notes: '',
  });
  const [isFormDirty, setIsFormDirty] = useState<boolean>(false);
  const [isSubmittingCommission, setIsSubmittingCommission] = useState<boolean>(false);
  const [commissionError, setCommissionError] = useState<string | null>(null);
  const [reviewError, setReviewError] = useState<string | null>(null);

  useEffect(() => {
    setSelectedQuantity(1);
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
    description:
      'Tuyệt tác lục bình men rạn tam hợp chế tác hoàn toàn thủ công tại làng gốm Bát Tràng. Sản phẩm được nung củi liên tục 36 giờ ở nhiệt độ 1.280°C, họa tích Cá Chép Vượt Vũ Môn bằng men chàm cổ với từng nếp rạn tự nhiên mang hồn cốt di sản trăm năm.',
    materialInfo: 'Đất sét cao lanh non lắng lọc 4 bể, men tro rạn tam hợp gia truyền, mực chàm tự nhiên',
    dimensions: 'Cao 1m68 x Đường kính thân 48cm',
    weightGram: 45000,
    price: 48500000,
    stockQuantity: 1,
    isUniqueArtwork: true,
    imageUrl: '/images/luc-binh-men-ran-bat-trang.jpg',
    creationProcessVideoUrl: VIETNAM_HERITAGE_VIDEOS.BAT_TRANG_POTTERY,
    passportCode: 'VN-BT882194',
    artisanStory:
      'Mỗi nếp rạn trên thân lục bình là một vết nứt thời gian, được nuôi dưỡng bởi hồn đất và tâm huyết của người thợ Bát Tràng qua nhiều thế hệ.',
    artisan: {
      id: 1,
      title: 'Nghệ Nhân Nhân Dân',
      bio: 'Nghệ nhân Bùi Hoài Nam có hơn 45 năm kinh nghiệm gìn giữ và phục dựng dòng men rạn cổ truyền triều Lê - Nguyễn tại làng gốm Bát Tràng.',
      user: {
        fullName: 'Bùi Hoài Nam',
      },
      craftVillage: {
        name: 'Làng Gốm Sứ Bát Tràng',
        province: 'Hà Nội',
      },
    },
  };

  const passportCode = currentProduct.passportCode || 'VN-BT882194';
  const maxStock = currentProduct.stockQuantity ?? 1;

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);

  // F7: Chuỗi băm SHA-256 trung thực — tính từ dữ liệu hồ sơ thực tế
  const [verificationHash, setVerificationHash] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const identitySeed = `${currentProduct.id}|${currentProduct.artisan?.id ?? 1}|${passportCode}|${currentProduct.name}`;
    sha256Hex(identitySeed).then((hash) => {
      if (!cancelled) setVerificationHash(hash);
    });
    return () => {
      cancelled = true;
    };
  }, [currentProduct.id, currentProduct.artisan?.id, currentProduct.name, passportCode]);

  const rawVideoUrl = currentProduct.creationProcessVideoUrl || '';
  const safeVideoUrl =
    !rawVideoUrl || rawVideoUrl.includes('dQw4w9WgXcQ')
      ? currentProduct.categoryId === 2
        ? VIETNAM_HERITAGE_VIDEOS.VAN_PHUC_SILK
        : VIETNAM_HERITAGE_VIDEOS.BAT_TRANG_POTTERY
      : rawVideoUrl;

  useEffect(() => {
    setSelectedQuantity(1);
    if (currentProduct?.id) {
      reviewApi
        .getProductReviews(currentProduct.id)
        .then((res) => {
          const normalized = Array.isArray(res?.content)
            ? res.content
            : Array.isArray(res)
            ? (res as ProductReviewDto[])
            : [];
          setReviews(normalized);
        })
        .catch(() => setReviews([]));

      reviewApi
        .getReviewSummary(currentProduct.id)
        .then((res) => setReviewSummary(res))
        .catch(() => {});

      setIsRecommendationsLoading(true);
      recommendationApi
        .getSimilarProducts(currentProduct.id, 4)
        .then((items) => setSimilarProducts(Array.isArray(items) ? items : []))
        .finally(() => setIsRecommendationsLoading(false));
    }
  }, [currentProduct?.id]);

  // F14: Đảm bảo averageRating điều khiển đúng sao & số đếm
  const totalReviewsCount = reviewSummary?.totalReviews ?? reviews.length;
  const computedAverageRating =
    reviewSummary && reviewSummary.totalReviews > 0
      ? reviewSummary.averageRating
      : reviews.length > 0
      ? reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length
      : 0;
  const roundedStars = Math.round(computedAverageRating);

  const openReviewModal = () => {
    setNewRating(5);
    setNewComment('');
    setReviewError(null);
    setIsReviewModalOpen(true);
  };

  const closeReviewModal = () => {
    setIsReviewModalOpen(false);
    setNewRating(5);
    setNewComment('');
    setReviewError(null);
  };

  const openCommissionModal = () => {
    setCommissionForm({ dimensions: '', material: '', budget: '15000000', notes: '' });
    setIsFormDirty(false);
    setCommissionError(null);
    setIsCommissionModalOpen(true);
  };

  const closeCommissionModal = () => {
    setIsCommissionModalOpen(false);
    setIsFormDirty(false);
    setCommissionError(null);
    setCommissionForm({ dimensions: '', material: '', budget: '15000000', notes: '' });
  };

  const handleSubmitReview = async () => {
    const cleanComment = newComment.trim();
    if (!cleanComment) {
      const msg = t('commerce:detail.commentRequired');
      setReviewError(msg);
      toast.error(msg);
      return;
    }
    setReviewError(null);
    setIsSubmittingReview(true);
    try {
      const res = await reviewApi.createReview({
        productId: currentProduct.id,
        rating: newRating,
        comment: cleanComment,
      });
      setReviews((prev) => [res, ...(Array.isArray(prev) ? prev : [])]);
      closeReviewModal();
      toast.success(t('commerce:detail.reviewSuccess'));
    } catch (err: unknown) {
      const message =
        err instanceof Error && err.message ? err.message : t('commerce:detail.reviewError');
      setReviewError(message);
      toast.error(message);
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const handleAddToCart = () => {
    if (maxStock <= 0) return;
    addToCart(currentProduct, selectedQuantity);
    toast.success(t('product.toast.addedToCart'));
  };

  const handleBuyNow = () => {
    if (maxStock <= 0) return;
    setIsBuyConfirmOpen(true);
  };

  const confirmPurchase = () => {
    addToCart(currentProduct, selectedQuantity);
    if (onBuyNow) {
      onBuyNow(currentProduct, selectedQuantity);
    } else {
      toast.success(t('product.toast.addedToCart'));
    }
    setIsBuyConfirmOpen(false);
  };

  const handleCopy = (text: string) => {
    navigator.clipboard
      .writeText(text)
      .then(() => toast.success(t('commerce:detail.copied')))
      .catch(() => toast.error(t('commerce:detail.copyError')));
  };

  const handleShare = () => {
    navigator.clipboard
      .writeText(window.location.href)
      .then(() => toast.info(t('commerce:detail.shareCopied')))
      .catch(() => toast.error(t('commerce:detail.copyError')));
  };

  const handleOpenPassportView = () => {
    if (onOpenPassport) {
      onOpenPassport(passportCode);
    } else {
      navigate(`/passport/${passportCode}`);
    }
  };

  // Sticky Buy Bar (mobile): hiện lại nút mua khi khối thương mại rời khỏi viewport
  useEffect(() => {
    const el = buyBlockRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => setIsBuyBlockVisible(entry.isIntersecting));
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handleSendCommission = async () => {
    const cleanDim = commissionForm.dimensions.trim();
    const cleanMat = commissionForm.material.trim();
    const cleanNotes = commissionForm.notes.trim();

    if (!cleanDim || !cleanMat) {
      const msg = t('commerce:detail.commissionMissingFields');
      setCommissionError(msg);
      toast.error(msg);
      return;
    }

    setCommissionError(null);
    setIsSubmittingCommission(true);
    try {
      await apiClient.post('/commissions', {
        artisanId: currentProduct.artisan?.id || 1,
        productId: currentProduct.id,
        title: `${t('commerce:detail.commissionModalTitle')}: ${currentProduct.name}`,
        craftCategory: currentProduct.artisan?.craftVillage?.name || 'Gốm sứ thủ công',
        description: `${t('product.customModal.dimensionsReq')}: ${cleanDim} | ${t('product.customModal.materialReq')}: ${cleanMat} | ${t('product.customModal.notes')}: ${cleanNotes}`,
        customDimensions: cleanDim,
        materialPreference: cleanMat,
        estimatedBudget: Number(commissionForm.budget) || currentProduct.price,
      });
    } catch {
      setIsSubmittingCommission(false);
      const errMsg = t('commerce:detail.commissionError');
      setCommissionError(errMsg);
      toast.error(errMsg);
      return;
    }
    setIsSubmittingCommission(false);

    toast.success(
      t('commerce:detail.commissionSuccess', {
        artisan: currentProduct.artisan?.user?.fullName || t('commerce:card.defaultArtisan'),
      })
    );
    closeCommissionModal();
  };

  if (loading) {
    return (
      <div role="status" className="max-w-7xl mx-auto px-4 py-20 text-center">
        <div className="motion-safe:animate-spin rounded-full h-12 w-12 border-b-2 border-heritage-red mx-auto" />
        <p className="mt-4 text-xs font-sans text-heritage-subtext">
          {t('commerce:detail.loading')}
        </p>
      </div>
    );
  }

  const tabs: { key: DetailTabKey; label: string }[] = [
    { key: 'details', label: t('product.tabs.details') },
    { key: 'process', label: t('product.tabs.process') },
    { key: 'artisan', label: t('product.tabs.artisan') },
    {
      key: 'reviews',
      label: `${t('product.tabs.reviews')} (${totalReviewsCount})`,
    },
    { key: 'passport', label: t('product.tabs.passport') },
  ];

  const numericBudget = Number(commissionForm.budget) || 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-24 lg:pb-10 space-y-8 font-sans bg-heritage-paper">
      {/* 1. Thanh Breadcrumb Tinh Gọn (F15: không lặp 2 nút cùng hành động) */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-heritage-border">
        <nav
          aria-label={t('commerce:detail.breadcrumbAria')}
          className="flex flex-wrap items-center gap-2 text-xs text-heritage-subtext min-w-0"
        >
          {onBack ? (
            <button
              type="button"
              onClick={onBack}
              className="hover:text-heritage-red text-heritage-indigo font-semibold cursor-pointer bg-transparent p-0 border-0 transition-colors"
            >
              {t('nav.catalog')}
            </button>
          ) : (
            <Link
              to="/shop"
              className="hover:text-heritage-red text-heritage-indigo font-semibold transition-colors"
            >
              {t('nav.catalog')}
            </Link>
          )}
          <ChevronRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="text-heritage-indigo font-medium">
            {currentProduct.artisan?.craftVillage?.name || t('product.craftVillage')}
          </span>
          <ChevronRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="text-heritage-red font-bold truncate max-w-[220px] sm:max-w-sm">
            {currentProduct.name}
          </span>
        </nav>

        {/* Nút hành động nhanh: Chia sẻ & Yêu thích */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsLiked(!isLiked)}
            aria-label={t('commerce:detail.favoriteAria')}
            aria-pressed={isLiked}
            title={t('commerce:detail.favoriteAria')}
            className={`p-2 rounded-lg border transition-colors cursor-pointer ${
              isLiked
                ? 'bg-heritage-red/10 border-heritage-red/30 text-heritage-red'
                : 'bg-heritage-surfaceElevated border-heritage-border text-heritage-subtext hover:text-heritage-red'
            }`}
          >
            <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={handleShare}
            aria-label={t('commerce:detail.shareAria')}
            title={t('commerce:detail.shareAria')}
            className="p-2 bg-heritage-surfaceElevated border border-heritage-border rounded-lg text-heritage-subtext hover:text-heritage-indigo transition-colors cursor-pointer"
          >
            <Share2 className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* 2. Khối Trực Quan Chính (Hai Cột) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* CỘT TRÁI: Kính Lúp Soi Chi Tiết 400% & Phim Tư Liệu Chế Tác Tại Xưởng (7 Cột) */}
        <div className="lg:col-span-7 space-y-4">
          {/* Thanh Chọn 2 Chế Độ Xem + Điểm Chạm Hộ Chiếu Chính (F10) */}
          <div className="bg-heritage-surfaceElevated p-2 rounded-xl border border-heritage-border flex items-center justify-between gap-2 flex-wrap">
            <Segmented
              value={viewMode}
              onChange={(val) => {
                setViewMode(val as 'magnifier' | 'documentary');
                setVideoLoaded(false);
              }}
              options={[
                {
                  value: 'magnifier',
                  label: (
                    <div className="flex items-center gap-1.5 px-2 py-1 text-xs font-bold">
                      <ZoomIn className="w-3.5 h-3.5 text-heritage-red" aria-hidden="true" />
                      <span>{t('commerce:detail.viewMagnifier')}</span>
                    </div>
                  ),
                },
                {
                  value: 'documentary',
                  label: (
                    <div className="flex items-center gap-1.5 px-2 py-1 text-xs font-bold">
                      <PlayCircle className="w-3.5 h-3.5 text-heritage-red" aria-hidden="true" />
                      <span>{t('commerce:detail.viewDocumentary')}</span>
                    </div>
                  ),
                },
              ]}
            />

            <button
              type="button"
              onClick={handleOpenPassportView}
              className="px-3 py-1.5 rounded-lg bg-heritage-celadon/10 text-heritage-celadon border border-heritage-celadon/30 text-xs font-bold flex items-center gap-1.5 hover:bg-heritage-celadon/20 transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t('commerce:detail.passportAttached', { code: passportCode })}</span>
            </button>
          </div>

          {/* Vùng Trình Chiếu Chính */}
          {viewMode === 'magnifier' ? (
            <ArtworkMagnifier
              mainImage={currentProduct.imageUrl || VIETNAM_PRODUCT_IMAGES.TC001}
              artworkName={currentProduct.name}
              category={String(currentProduct.categoryId || 1)}
            />
          ) : (
            <div className="bg-heritage-surfaceElevated rounded-2xl border border-heritage-border overflow-hidden">
              <div className="relative aspect-video w-full bg-heritage-inkDark">
                <iframe
                  src={safeVideoUrl}
                  title={t('commerce:detail.documentaryTitle', { name: currentProduct.name })}
                  className="absolute inset-0 w-full h-full border-0"
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  onLoad={() => setVideoLoaded(true)}
                />
                {!videoLoaded && (
                  <div
                    className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-heritage-paper bg-heritage-inkDark"
                    aria-hidden="true"
                  >
                    <div className="motion-safe:animate-spin rounded-full h-8 w-8 border-2 border-heritage-goldLight border-t-transparent" />
                    <span className="text-xs font-semibold">
                      {t('commerce:detail.documentaryLoading')}
                    </span>
                  </div>
                )}
              </div>
              <div className="p-4 bg-heritage-paperWarm border-t border-heritage-border flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-heritage-indigo">
                  {t('commerce:detail.documentaryCaption', {
                    village:
                      currentProduct.artisan?.craftVillage?.name ||
                      t('commerce:card.defaultVillage'),
                  })}
                </span>
                <span className="text-heritage-red font-bold">
                  {t('commerce:detail.documentaryBadge')}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* CỘT PHẢI: Thông Tin Thương Mại, Giá, Đặt Hàng & Ký Quỹ (5 Cột - F11 tinh giản) */}
        <div ref={buyBlockRef} className="lg:col-span-5 space-y-6">
          <div className="bg-heritage-surfaceElevated p-6 sm:p-7 rounded-2xl border border-heritage-border space-y-5">
            {/* 1. Header Làng Nghề & Tiêu Đề Tác Phẩm */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-heritage-red">
                  <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    {currentProduct.artisan?.craftVillage?.name} (
                    {currentProduct.artisan?.craftVillage?.province})
                  </span>
                </div>

                {currentProduct.isUniqueArtwork ? (
                  <span className="bg-heritage-bronze text-heritage-paper text-xs font-bold px-2.5 py-0.5 rounded">
                    {t('product.uniqueArtwork')}
                  </span>
                ) : (
                  <span className="bg-heritage-indigo text-heritage-paper text-xs font-bold px-2.5 py-0.5 rounded">
                    {t('product.standardArtwork')}
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl font-heading font-bold text-heritage-indigo leading-snug">
                {currentProduct.name}
              </h1>

              {/* Mã SKU & Định danh */}
              <div className="flex flex-wrap items-center gap-3 text-xs text-heritage-subtext">
                <span>
                  {t('product.skuCode')}:{' '}
                  <span className="font-mono font-semibold text-heritage-indigo">
                    {currentProduct.skuCode || 'VN-BT882194'}
                  </span>
                </span>
                <span className="border-l border-heritage-border pl-3">
                  {t('product.passportCode')}:{' '}
                  <span className="font-mono font-semibold text-heritage-bronze">
                    #{passportCode}
                  </span>
                </span>
              </div>

              {/* Đánh Giá Xác Thực (F14: averageRating điều khiển sao thực tế) */}
              <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-heritage-subtext">
                <div className="flex items-center gap-1.5">
                  <div className="flex items-center text-heritage-gold gap-0.5" aria-hidden="true">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`w-3.5 h-3.5 ${
                          totalReviewsCount > 0 && s <= roundedStars
                            ? 'fill-heritage-gold text-heritage-gold'
                            : 'text-heritage-border'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="font-bold text-heritage-indigo tabular-nums">
                    {totalReviewsCount > 0
                      ? computedAverageRating.toFixed(1)
                      : t('commerce:detail.noReviewsYet')}
                  </span>
                </div>
                <span className="border-l border-heritage-border pl-3 text-heritage-indigo font-medium tabular-nums">
                  {t('commerce:detail.verifiedReviewsCount', { count: totalReviewsCount })}
                </span>
                <span className="border-l border-heritage-border pl-3 text-heritage-celadon font-semibold">
                  {t('commerce:detail.blockchainVerified')}
                </span>
              </div>
            </div>

            {/* 2. Khối Giá Bán & Trạng Thái Kho Hàng */}
            <div className="p-4 bg-heritage-paperWarm rounded-xl flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-xs text-heritage-subtext font-semibold block">
                  {t('product.price')}:
                </span>
                <span className="text-2xl sm:text-3xl font-bold font-sans text-heritage-bronze tabular-nums">
                  {formatCurrency(currentProduct.price)}
                </span>
              </div>

              <div className="text-right">
                {maxStock > 0 ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded text-xs font-bold bg-heritage-success/10 text-heritage-success">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{t('product.inStock')}</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded text-xs font-bold bg-heritage-terracotta/10 text-heritage-terracotta">
                    <X className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{t('product.outOfStock')}</span>
                  </span>
                )}
              </div>
            </div>

            {/* 3. Khối Bảo Hộ Ký Quỹ Escrow (F10: gọn, không lồng card viền kép) */}
            <div className="p-4 rounded-xl bg-heritage-surface/70 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-heritage-indigo">
                <ShieldCheck className="w-4 h-4 text-heritage-bronze shrink-0" aria-hidden="true" />
                <span>{t('product.escrow.title')}</span>
              </div>
              <ol className="list-decimal list-inside space-y-1 text-xs text-heritage-subtext leading-relaxed font-sans">
                <li>{t('product.escrow.step1')}</li>
                <li>{t('product.escrow.step2')}</li>
                <li>{t('product.escrow.step3')}</li>
              </ol>
            </div>

            {/* 4. Thông Số Nhanh (Hairline grid thay cho card lồng card) */}
            <dl className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-heritage-paperWarm rounded-lg">
                <dt className="text-heritage-subtext text-xs">{t('product.dimensions')}</dt>
                <dd className="font-bold text-heritage-indigo mt-0.5 truncate">
                  {currentProduct.dimensions}
                </dd>
              </div>

              <div className="p-3 bg-heritage-paperWarm rounded-lg">
                <dt className="text-heritage-subtext text-xs">{t('product.material')}</dt>
                <dd className="font-bold text-heritage-indigo mt-0.5 truncate">
                  {currentProduct.materialInfo}
                </dd>
              </div>

              <div className="p-3 bg-heritage-paperWarm rounded-lg">
                <dt className="text-heritage-subtext text-xs">{t('product.weight')}</dt>
                <dd className="font-bold text-heritage-indigo mt-0.5 tabular-nums">
                  {currentProduct.weightGram
                    ? `${currentProduct.weightGram / 1000} kg`
                    : t('commerce:detail.weightFallback')}
                </dd>
              </div>

              <div className="p-3 bg-heritage-paperWarm rounded-lg">
                <dt className="text-heritage-subtext text-xs">{t('product.firingTemp')}</dt>
                <dd className="font-bold text-heritage-indigo mt-0.5">
                  {t('product.firingTempVal')}
                </dd>
              </div>
            </dl>

            {/* 5. Bộ Chọn Số Lượng & Nút Đặt Mua */}
            <div className="space-y-3 pt-1">
              <div className="flex items-center gap-4">
                <span className="text-xs font-bold text-heritage-inkDark">
                  {t('product.quantity')}:
                </span>
                <div className="flex items-center border border-heritage-border rounded-lg bg-heritage-surfaceElevated overflow-hidden">
                  <button
                    type="button"
                    aria-label={t('commerce:detail.decreaseQty')}
                    onClick={() => setSelectedQuantity(Math.max(1, selectedQuantity - 1))}
                    disabled={selectedQuantity <= 1}
                    className="px-3 py-1.5 text-sm font-bold text-heritage-indigo hover:bg-heritage-surface disabled:opacity-30 transition-colors cursor-pointer"
                  >
                    -
                  </button>
                  <span className="px-4 py-1.5 text-xs font-bold font-mono text-heritage-indigo border-x border-heritage-border tabular-nums">
                    {selectedQuantity}
                  </span>
                  <button
                    type="button"
                    aria-label={t('commerce:detail.increaseQty')}
                    onClick={() => setSelectedQuantity(Math.min(maxStock, selectedQuantity + 1))}
                    disabled={selectedQuantity >= maxStock}
                    className="px-3 py-1.5 text-sm font-bold text-heritage-indigo hover:bg-heritage-surface disabled:opacity-30 transition-colors cursor-pointer"
                  >
                    +
                  </button>
                </div>
                <span className="text-xs text-heritage-subtext tabular-nums">
                  ({t('commerce:detail.maxStock', { count: maxStock })})
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <Button
                  variant="secondary"
                  disabled={maxStock <= 0}
                  onClick={handleAddToCart}
                  className="w-full gap-2 py-3 rounded-lg"
                >
                  <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{t('product.addToCart')}</span>
                </Button>

                <Button
                  variant="primary"
                  disabled={maxStock <= 0}
                  onClick={handleBuyNow}
                  className="w-full gap-2 py-3 rounded-lg"
                >
                  <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{t('product.buyNow')}</span>
                </Button>
              </div>

              <Button
                variant="gold"
                onClick={openCommissionModal}
                className="w-full gap-2 py-2.5 rounded-lg"
              >
                <Hammer className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t('product.customCommission')}</span>
              </Button>
            </div>

            {/* 6. Cam Kết Dịch Vụ Vận Chuyển An Toàn */}
            <div className="pt-3 border-t border-heritage-border flex flex-wrap items-center justify-between gap-3 text-xs text-heritage-subtext">
              <span className="flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-heritage-red shrink-0" aria-hidden="true" />
                <span>{t('commerce:detail.shippingCrate')}</span>
              </span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck
                  className="w-3.5 h-3.5 text-heritage-celadon shrink-0"
                  aria-hidden="true"
                />
                <span>{t('commerce:detail.shippingInsurance')}</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Phân Hệ Tabs Chi Tiết Chuyên Sâu */}
      <section className="bg-heritage-surfaceElevated rounded-2xl border border-heritage-border overflow-hidden">
        <div
          role="tablist"
          className="flex border-b border-heritage-border bg-heritage-paperWarm overflow-x-auto"
        >
          {tabs.map((tabItem) => (
            <button
              key={tabItem.key}
              type="button"
              role="tab"
              aria-selected={activeTab === tabItem.key}
              onClick={() => setActiveTab(tabItem.key)}
              className={`px-6 py-4 text-xs font-bold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === tabItem.key
                  ? 'border-heritage-red text-heritage-red bg-heritage-surfaceElevated'
                  : 'border-transparent text-heritage-subtext hover:text-heritage-indigo'
              }`}
            >
              {tabItem.label}
            </button>
          ))}
        </div>

        <div className="p-6 sm:p-8">
          {activeTab === 'details' && (
            <div className="space-y-6 max-w-4xl leading-relaxed text-sm text-heritage-ink">
              <div className="space-y-3">
                <h3 className="text-lg font-heading font-bold text-heritage-indigo">
                  {t('commerce:detail.detailsHeading')}
                </h3>
                <p>{currentProduct.description}</p>
              </div>

              <div className="pt-4 border-t border-heritage-border">
                <h4 className="text-sm font-bold text-heritage-indigo mb-3">
                  {t('commerce:detail.materialsHeading')}
                </h4>
                <ul className="list-disc list-inside space-y-2 text-xs sm:text-sm text-heritage-subtext">
                  <li>
                    <strong>{t('commerce:detail.materialSelected')}</strong>{' '}
                    {currentProduct.materialInfo}.
                  </li>
                  <li>
                    <strong>{t('commerce:detail.craftingSpec')}</strong> {currentProduct.dimensions}.
                  </li>
                  <li>
                    <strong>{t('commerce:detail.qualityAudit')}</strong>{' '}
                    {t('commerce:detail.qualityAuditDesc', {
                      village:
                        currentProduct.artisan?.craftVillage?.name ||
                        t('commerce:card.defaultVillage'),
                      code: passportCode,
                    })}
                  </li>
                </ul>
              </div>
            </div>
          )}

          {activeTab === 'process' && (
            <div className="space-y-8 max-w-4xl">
              <h3 className="text-lg font-heading font-bold text-heritage-indigo">
                {t('commerce:detail.processHeading')}
              </h3>

              <div className="relative border-l-2 border-heritage-red/30 ml-4 space-y-8 pl-6">
                <div className="relative">
                  <div className="absolute -left-[33px] top-0 w-4 h-4 rounded-full bg-heritage-red border-4 border-heritage-surfaceElevated" />
                  <h4 className="text-sm font-bold text-heritage-indigo">
                    {t('commerce:detail.processSteps.s1Title')}
                  </h4>
                  <p className="text-xs text-heritage-subtext mt-1 leading-relaxed">
                    {t('commerce:detail.processSteps.s1Desc')}
                  </p>
                </div>

                <div className="relative">
                  <div className="absolute -left-[33px] top-0 w-4 h-4 rounded-full bg-heritage-red border-4 border-heritage-surfaceElevated" />
                  <h4 className="text-sm font-bold text-heritage-indigo">
                    {t('commerce:detail.processSteps.s2Title')}
                  </h4>
                  <p className="text-xs text-heritage-subtext mt-1 leading-relaxed">
                    {t('commerce:detail.processSteps.s2Desc')}
                  </p>
                </div>

                <div className="relative">
                  <div className="absolute -left-[33px] top-0 w-4 h-4 rounded-full bg-heritage-red border-4 border-heritage-surfaceElevated" />
                  <h4 className="text-sm font-bold text-heritage-indigo">
                    {t('commerce:detail.processSteps.s3Title')}
                  </h4>
                  <p className="text-xs text-heritage-subtext mt-1 leading-relaxed">
                    {t('commerce:detail.processSteps.s3Desc')}
                  </p>
                </div>

                <div className="relative">
                  <div className="absolute -left-[33px] top-0 w-4 h-4 rounded-full bg-heritage-red border-4 border-heritage-surfaceElevated" />
                  <h4 className="text-sm font-bold text-heritage-indigo">
                    {t('commerce:detail.processSteps.s4Title')}
                  </h4>
                  <p className="text-xs text-heritage-subtext mt-1 leading-relaxed">
                    {t('commerce:detail.processSteps.s4Desc')}
                  </p>
                </div>

                <div className="relative">
                  <div className="absolute -left-[33px] top-0 w-4 h-4 rounded-full bg-heritage-celadon border-4 border-heritage-surfaceElevated" />
                  <h4 className="text-sm font-bold text-heritage-celadon">
                    {t('commerce:detail.processSteps.s5Title')}
                  </h4>
                  <p className="text-xs text-heritage-subtext mt-1 leading-relaxed">
                    {t('commerce:detail.processSteps.s5Desc')}
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'artisan' && (
            <div className="max-w-4xl space-y-6">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 p-6 bg-heritage-paperWarm rounded-xl border border-heritage-border">
                <div className="w-24 h-24 rounded-full bg-heritage-red/10 border-2 border-heritage-bronze flex items-center justify-center font-heading font-bold text-3xl text-heritage-red overflow-hidden shrink-0">
                  {currentProduct.artisan?.user?.fullName?.charAt(0) || 'N'}
                </div>

                <div className="space-y-2 text-center sm:text-left flex-1">
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                    <h3 className="text-xl font-heading font-bold text-heritage-indigo">
                      {currentProduct.artisan?.user?.fullName}
                    </h3>
                    <Badge variant="verified">
                      <Award className="w-3 h-3 text-heritage-celadon" aria-hidden="true" />
                      <span>{currentProduct.artisan?.title}</span>
                    </Badge>
                  </div>

                  <p className="text-xs text-heritage-subtext">
                    {t('commerce:detail.artisanRep', {
                      village:
                        currentProduct.artisan?.craftVillage?.name ||
                        t('commerce:card.defaultVillage'),
                      province: currentProduct.artisan?.craftVillage?.province || 'Việt Nam',
                    })}
                  </p>

                  <p className="text-xs sm:text-sm text-heritage-ink leading-relaxed pt-1">
                    {currentProduct.artisan?.bio}
                  </p>

                  {currentProduct.artisanStory && (
                    <blockquote className="p-4 bg-heritage-surfaceElevated rounded-xl border border-heritage-border text-xs italic text-heritage-subtext mt-3 font-serif leading-relaxed">
                      “{currentProduct.artisanStory}”
                    </blockquote>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="max-w-4xl space-y-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-heritage-border">
                <div>
                  <h3 className="text-lg font-heading font-bold text-heritage-indigo">
                    {t('product.reviews.title')}
                  </h3>
                  <p className="text-xs text-heritage-subtext mt-0.5">
                    {t('product.reviews.subtitle')}
                  </p>
                </div>

                <Button
                  variant="secondary"
                  size="sm"
                  onClick={openReviewModal}
                  className="gap-2"
                >
                  <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t('product.reviews.writeReview')}</span>
                </Button>
              </div>

              {reviewSummary && (
                <div className="p-5 rounded-xl bg-heritage-paperWarm border border-heritage-border flex flex-col sm:flex-row items-center gap-6">
                  <div className="text-center sm:text-left space-y-1">
                    <div className="flex items-center justify-center sm:justify-start gap-2">
                      <span className="text-3xl font-heading font-bold text-heritage-indigo tabular-nums">
                        {computedAverageRating.toFixed(1)}
                      </span>
                      <span className="text-xs text-heritage-subtext font-bold tabular-nums">
                        / 5.0
                      </span>
                    </div>
                    <div className="flex items-center text-heritage-gold gap-0.5" aria-hidden="true">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`w-4 h-4 ${
                            s <= roundedStars ? 'fill-current' : 'text-heritage-border'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-xs text-heritage-subtext block tabular-nums">
                      {t('commerce:detail.reviewsSummary', { count: reviewSummary.totalReviews })}
                    </span>
                  </div>

                  <div className="flex-1 w-full max-w-xs space-y-1.5 text-xs">
                    {[5, 4, 3, 2, 1].map((star) => {
                      const count = reviewSummary.ratingDistribution?.[star] || 0;
                      const percent =
                        reviewSummary.totalReviews > 0
                          ? (count / reviewSummary.totalReviews) * 100
                          : 0;
                      return (
                        <div key={star} className="flex items-center gap-2 tabular-nums">
                          <span className="w-10 text-right font-bold text-heritage-subtext">
                            {t('commerce:detail.starLabel', { star })}
                          </span>
                          <div className="flex-1 h-2 bg-heritage-border rounded-full overflow-hidden">
                            <div
                              className="h-full bg-heritage-bronze rounded-full w-full origin-left"
                              style={{ transform: `scaleX(${percent / 100})` }}
                            />
                          </div>
                          <span className="w-6 text-heritage-subtext text-xs">{count}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="space-y-4">
                {reviews.length === 0 ? (
                  <div className="text-center py-8 text-heritage-subtext text-xs">
                    {t('commerce:detail.reviewEmpty')}
                  </div>
                ) : (
                  reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="p-5 rounded-xl border border-heritage-border bg-heritage-paperWarm space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-heritage-indigo text-heritage-paper font-bold flex items-center justify-center text-xs shrink-0">
                            {rev.reviewerName ? rev.reviewerName.substring(0, 2).toUpperCase() : 'KH'}
                          </div>
                          <div>
                            <span className="text-xs font-bold text-heritage-indigo block">
                              {rev.reviewerName}
                            </span>
                            <span className="text-xs text-heritage-subtext tabular-nums">
                              {rev.createdAt
                                ? new Date(rev.createdAt).toLocaleDateString('vi-VN')
                                : t('commerce:detail.verifiedDate')}
                            </span>
                          </div>
                        </div>

                        {rev.isVerifiedPurchase && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-xs font-bold bg-heritage-celadon/10 text-heritage-celadon border border-heritage-celadon/30">
                            <CheckCircle2 className="w-3 h-3 text-heritage-celadon" aria-hidden="true" />
                            <span>{t('product.reviews.verifiedBadge')}</span>
                          </span>
                        )}
                      </div>

                      <div className="flex items-center text-heritage-gold gap-0.5" aria-hidden="true">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`w-3.5 h-3.5 ${
                              s <= rev.rating ? 'fill-current' : 'text-heritage-border'
                            }`}
                          />
                        ))}
                      </div>

                      <p className="text-xs sm:text-sm text-heritage-ink leading-relaxed">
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
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg font-heading font-bold text-heritage-indigo">
                    {t('commerce:detail.ledgerHeading')}
                  </h3>
                  <p className="text-xs text-heritage-subtext mt-0.5">
                    {t('commerce:detail.ledgerDesc')}
                  </p>
                </div>

                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleOpenPassportView}
                  className="gap-2"
                >
                  <Eye className="w-4 h-4" aria-hidden="true" />
                  <span>{t('product.viewPassport')}</span>
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="p-4 bg-heritage-paperWarm rounded-xl border border-heritage-border space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-heritage-subtext font-bold">
                      {t('commerce:detail.publicPassportCode')}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(passportCode)}
                      className="flex items-center gap-1 text-heritage-celadon hover:text-heritage-indigo font-bold shrink-0 cursor-pointer"
                    >
                      <Copy className="w-3 h-3" aria-hidden="true" />
                      <span>{t('commerce:detail.copyBtn')}</span>
                    </button>
                  </div>
                  <p className="text-heritage-indigo font-mono font-bold text-sm tabular-nums">
                    #{passportCode}
                  </p>
                </div>

                <div className="p-4 bg-heritage-paperWarm rounded-xl border border-heritage-border space-y-1">
                  <span className="text-heritage-subtext font-bold">
                    {t('commerce:detail.serialCodeLabel')}
                  </span>
                  <p className="text-heritage-celadon font-mono font-bold text-sm">
                    {t('commerce:detail.serialAuthentic')}
                  </p>
                </div>

                <div className="p-4 bg-heritage-paperWarm rounded-xl border border-heritage-border space-y-1 md:col-span-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-heritage-subtext font-bold">
                      {t('commerce:detail.sha256Label')}
                    </span>
                    <button
                      type="button"
                      onClick={() => verificationHash && handleCopy(verificationHash)}
                      disabled={!verificationHash}
                      className="flex items-center gap-1 text-heritage-celadon hover:text-heritage-indigo font-bold shrink-0 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <Copy className="w-3 h-3" aria-hidden="true" />
                      <span>{t('commerce:detail.copyBtn')}</span>
                    </button>
                  </div>
                  {verificationHash ? (
                    <p className="text-heritage-ink font-mono break-all text-[11px]">
                      {verificationHash}
                    </p>
                  ) : (
                    <p className="text-heritage-subtext text-xs italic">
                      {t('commerce:detail.sha256Computing')}
                    </p>
                  )}
                </div>

                <div className="p-4 bg-heritage-paperWarm rounded-xl border border-heritage-border space-y-1 md:col-span-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-heritage-subtext font-bold">
                      {t('commerce:detail.smartContractLabel')}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(DEMO_LEDGER_ADDRESS)}
                      className="flex items-center gap-1 text-heritage-celadon hover:text-heritage-indigo font-bold shrink-0 cursor-pointer"
                    >
                      <Copy className="w-3 h-3" aria-hidden="true" />
                      <span>{t('commerce:detail.copyBtn')}</span>
                    </button>
                  </div>
                  <p className="text-heritage-indigo font-mono break-all text-[11px]">
                    {DEMO_LEDGER_ADDRESS} (Polygon POS Mainnet)
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 4. Tác Phẩm Cùng Làng Nghề & Chất Liệu Tương Đồng */}
      <section className="bg-heritage-surfaceElevated rounded-2xl border border-heritage-border p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-heritage-border pb-4">
          <div>
            <span className="text-xs font-bold text-heritage-red block">
              {t('commerce:detail.similarEyebrow')}
            </span>
            <h3 className="text-xl font-heading font-bold text-heritage-indigo mt-0.5">
              {t('commerce:detail.similarHeading')}
            </h3>
          </div>
          <span className="text-xs text-heritage-subtext">{t('commerce:detail.similarNote')}</span>
        </div>

        {isRecommendationsLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-heritage-surface rounded-xl p-4 space-y-3">
                <div className="aspect-square bg-heritage-border rounded-lg" />
                <div className="h-4 bg-heritage-border rounded w-3/4" />
                <div className="h-4 bg-heritage-border rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {similarProducts.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  navigate(`/products/${p.slug || p.skuCode || p.id}`);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                aria-label={t('commerce:card.viewProductAria', { name: p.name })}
                className="group bg-heritage-paperWarm hover:bg-heritage-surfaceElevated rounded-xl border border-heritage-border hover:border-heritage-bronze p-4 transition-colors cursor-pointer flex flex-col justify-between text-left"
              >
                <div className="space-y-3 w-full">
                  <div className="aspect-square rounded-lg overflow-hidden bg-heritage-surface relative">
                    <SmartImage
                      src={p.imageUrl || VIETNAM_PRODUCT_IMAGES.TC001}
                      alt={p.name}
                      category={String(p.categoryId || 1)}
                      className="w-full h-full object-cover"
                    />
                    {p.isUniqueArtwork && (
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded text-xs font-bold bg-heritage-surfaceElevated text-heritage-bronze border border-heritage-bronze/40">
                        {t('commerce:detail.similarUnique')}
                      </span>
                    )}
                  </div>
                  <div>
                    <span className="text-xs text-heritage-subtext font-semibold block">
                      {p.artisan?.craftVillage?.name || t('commerce:card.defaultVillage')}
                    </span>
                    <h4 className="text-xs font-bold text-heritage-indigo line-clamp-2 mt-0.5 group-hover:text-heritage-red transition-colors">
                      {p.name}
                    </h4>
                  </div>
                </div>
                <div className="pt-3 border-t border-heritage-border mt-3 w-full flex items-center justify-between">
                  <span className="text-sm font-bold text-heritage-bronze tabular-nums">
                    {formatCurrency(p.price)}
                  </span>
                  <span className="text-xs font-bold text-heritage-indigo flex items-center gap-0.5">
                    <span>{t('commerce:detail.similarDetails')}</span>
                    <ChevronRight className="w-3 h-3" aria-hidden="true" />
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* MODAL: VIẾT ĐÁNH GIÁ CÓ XÁC THỰC (HeritageModal) */}
      <HeritageModal
        isOpen={isReviewModalOpen}
        onClose={closeReviewModal}
        title={t('commerce:detail.reviewModalTitle')}
        subtitle={t('commerce:detail.reviewModalSubtitle')}
        isDirty={Boolean(newComment.trim())}
        maxWidth="md"
        showFooter
        onSave={() => void handleSubmitReview()}
        saveLabel={t('common.button.save')}
        cancelLabel={t('common.button.cancel')}
        saveLoading={isSubmittingReview}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleSubmitReview();
          }}
          className="space-y-4 text-xs font-sans"
        >
          {reviewError && (
            <div
              role="alert"
              className="p-3 rounded-lg bg-heritage-dangerTint border border-heritage-dangerBorder text-xs font-semibold text-heritage-danger"
            >
              {reviewError}
            </div>
          )}
          <div>
            <span className="block text-[13px] font-bold text-heritage-inkDark mb-1">
              {t('commerce:detail.ratingLabel')}{' '}
              <span className="text-heritage-danger" aria-hidden="true">*</span>
            </span>
            <div className="flex flex-wrap items-center gap-2 py-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  type="button"
                  key={star}
                  aria-label={t('commerce:detail.starLabel', { star })}
                  aria-pressed={newRating === star}
                  onClick={() => setNewRating(star)}
                  className="p-1 hover:scale-105 transition-transform motion-reduce:transition-none cursor-pointer rounded"
                >
                  <Star
                    className={`w-7 h-7 ${
                      star <= newRating
                        ? 'fill-heritage-gold text-heritage-gold'
                        : 'text-heritage-border'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              ))}
              <span className="text-xs font-bold text-heritage-indigo ml-2">
                {t(`commerce:detail.ratingLevels.${newRating}`)}
              </span>
            </div>
          </div>

          <div>
            <label
              htmlFor="pdp-review-comment"
              className="block text-[13px] font-bold text-heritage-inkDark mb-1"
            >
              {t('commerce:detail.commentLabel')}{' '}
              <span className="text-heritage-danger" aria-hidden="true">*</span>
            </label>
            <textarea
              id="pdp-review-comment"
              rows={4}
              required
              autoFocus
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder={t('product.reviews.commentPlaceholder')}
              className="w-full px-3.5 py-2.5 text-sm text-heritage-indigo bg-heritage-surfaceElevated border border-heritage-border rounded-lg focus:outline-none focus:border-heritage-indigo"
            />
          </div>
        </form>
      </HeritageModal>

      {/* MODAL: ĐẶT CHẾ TÁC THEO YÊU CẦU (HeritageModal) */}
      <HeritageModal
        isOpen={isCommissionModalOpen}
        onClose={closeCommissionModal}
        title={t('commerce:detail.commissionModalTitle')}
        subtitle={`${t('product.customModal.subtitle')}: ${currentProduct.artisan?.user?.fullName || ''}`}
        isDirty={isFormDirty}
        maxWidth="lg"
        showFooter
        onSave={() => void handleSendCommission()}
        saveLabel={t('common.button.save')}
        cancelLabel={t('common.button.cancel')}
        saveLoading={isSubmittingCommission}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleSendCommission();
          }}
          className="space-y-4 text-xs font-sans"
        >
          {commissionError && (
            <div
              role="alert"
              className="p-3 rounded-lg bg-heritage-dangerTint border border-heritage-dangerBorder text-xs font-semibold text-heritage-danger"
            >
              {commissionError}
            </div>
          )}
          <div>
            <label
              htmlFor="pdp-commission-dimensions"
              className="block text-[13px] font-bold text-heritage-inkDark mb-1"
            >
              {t('product.customModal.dimensionsReq')}{' '}
              <span className="text-heritage-danger" aria-hidden="true">*</span>
            </label>
            <input
              id="pdp-commission-dimensions"
              type="text"
              required
              autoFocus
              value={commissionForm.dimensions}
              onChange={(e) => {
                setCommissionForm({ ...commissionForm, dimensions: e.target.value });
                setIsFormDirty(true);
              }}
              placeholder={t('commerce:detail.commissionDimensionsPlaceholder')}
              className="w-full px-3.5 py-2.5 text-sm text-heritage-indigo bg-heritage-surfaceElevated border border-heritage-border rounded-lg focus:outline-none focus:border-heritage-indigo"
            />
          </div>

          <div>
            <label
              htmlFor="pdp-commission-material"
              className="block text-[13px] font-bold text-heritage-inkDark mb-1"
            >
              {t('product.customModal.materialReq')}{' '}
              <span className="text-heritage-danger" aria-hidden="true">*</span>
            </label>
            <input
              id="pdp-commission-material"
              type="text"
              required
              value={commissionForm.material}
              onChange={(e) => {
                setCommissionForm({ ...commissionForm, material: e.target.value });
                setIsFormDirty(true);
              }}
              placeholder={t('commerce:detail.commissionMaterialPlaceholder')}
              className="w-full px-3.5 py-2.5 text-sm text-heritage-indigo bg-heritage-surfaceElevated border border-heritage-border rounded-lg focus:outline-none focus:border-heritage-indigo"
            />
          </div>

          <div>
            <label
              htmlFor="pdp-commission-budget"
              className="block text-[13px] font-bold text-heritage-inkDark mb-1"
            >
              {t('commerce:detail.commissionBudgetLabel')}{' '}
              <span className="text-heritage-danger" aria-hidden="true">*</span>
            </label>
            <input
              id="pdp-commission-budget"
              type="text"
              inputMode="numeric"
              required
              value={commissionForm.budget}
              onChange={(e) => {
                setCommissionForm({
                  ...commissionForm,
                  budget: e.target.value.replace(/[^0-9]/g, ''),
                });
                setIsFormDirty(true);
              }}
              className="w-full px-3.5 py-2.5 text-sm font-semibold tabular-nums text-heritage-indigo bg-heritage-surfaceElevated border border-heritage-border rounded-lg focus:outline-none focus:border-heritage-indigo"
            />
            <span className="text-xs text-heritage-bronze font-semibold block mt-1 tabular-nums">
              {t('commerce:detail.commissionBudgetFormatted', {
                amount: formatCurrency(numericBudget),
              })}
            </span>
          </div>

          <div>
            <label
              htmlFor="pdp-commission-notes"
              className="block text-[13px] font-bold text-heritage-inkDark mb-1"
            >
              {t('product.customModal.notes')}
            </label>
            <textarea
              id="pdp-commission-notes"
              rows={3}
              value={commissionForm.notes}
              onChange={(e) => {
                setCommissionForm({ ...commissionForm, notes: e.target.value });
                setIsFormDirty(true);
              }}
              placeholder={t('commerce:detail.commissionNotesPlaceholder')}
              className="w-full px-3.5 py-2.5 text-sm text-heritage-indigo bg-heritage-surfaceElevated border border-heritage-border rounded-lg focus:outline-none focus:border-heritage-indigo"
            />
          </div>

          <div className="p-3 bg-heritage-gold/10 rounded-lg border border-heritage-bronze/30 text-heritage-bronze text-xs leading-relaxed flex items-start gap-2">
            <Info className="w-4 h-4 text-heritage-bronze shrink-0 mt-0.5" aria-hidden="true" />
            <span>{t('product.customModal.depositNotice')}</span>
          </div>
        </form>
      </HeritageModal>

      {/* MODAL: XÁC NHẬN MUA — Reassurance Ký Quỹ & Hộ Chiếu tại điểm quyết định (F8) */}
      <HeritageModal
        isOpen={isBuyConfirmOpen}
        onClose={() => setIsBuyConfirmOpen(false)}
        title={t('commerce:detail.buyConfirmTitle')}
        subtitle={t('commerce:detail.buyConfirmSubtitle')}
        maxWidth="md"
        showFooter
        onSave={confirmPurchase}
        saveLabel={t('commerce:detail.buyConfirmSubmit')}
        cancelLabel={t('common.button.cancel')}
      >
        <div className="space-y-4 text-xs font-sans">
          <div className="p-4 bg-heritage-surface rounded-xl border border-heritage-border flex items-center justify-between gap-3">
            <div className="min-w-0">
              <span className="text-heritage-subtext font-semibold block">
                {t('commerce:detail.buyConfirmItemLabel')}
              </span>
              <strong className="text-heritage-indigo block line-clamp-2">
                {currentProduct.name}
              </strong>
              <span className="text-heritage-subtext block mt-1 tabular-nums">
                #{passportCode} ({selectedQuantity} × {formatCurrency(currentProduct.price)})
              </span>
            </div>
            <span className="text-lg font-bold font-sans text-heritage-bronze shrink-0 tabular-nums">
              {formatCurrency(currentProduct.price * selectedQuantity)}
            </span>
          </div>

          <div className="space-y-2">
            <span className="font-bold text-heritage-indigo flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-heritage-bronze shrink-0" aria-hidden="true" />
              <span>{t('product.escrow.title')}</span>
            </span>
            <ol className="list-decimal list-inside space-y-1.5 text-heritage-subtext leading-relaxed">
              <li>{t('product.escrow.step1')}</li>
              <li>{t('product.escrow.step2')}</li>
              <li>{t('product.escrow.step3')}</li>
            </ol>
            <p className="text-heritage-celadon font-semibold flex items-center gap-1.5">
              <QrCode className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>
                #{passportCode}: {t('product.escrow.passportHint')}
              </span>
            </p>
          </div>
        </div>
      </HeritageModal>

      {/* STICKY BUY BAR (MOBILE): hiện lại khi khối thương mại rời viewport */}
      {!isBuyBlockVisible && (
        <div className="fixed bottom-16 md:bottom-0 inset-x-0 z-[950] lg:hidden bg-heritage-surfaceElevated border-t border-heritage-border px-4 py-3">
          <div className="flex items-center justify-between gap-3 max-w-7xl mx-auto">
            <div>
              <span className="block text-xs text-heritage-subtext font-semibold">
                {t('commerce:detail.stickyPriceLabel')}
              </span>
              <span className="block text-base font-bold font-sans text-heritage-bronze tabular-nums">
                {formatCurrency(currentProduct.price)}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={maxStock <= 0}
                onClick={handleAddToCart}
                className="gap-1.5 whitespace-nowrap"
              >
                <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                <span>{t('product.addToCart')}</span>
              </Button>
              <Button
                variant="primary"
                size="sm"
                disabled={maxStock <= 0}
                onClick={handleBuyNow}
                className="gap-1.5 whitespace-nowrap"
              >
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>{t('product.buyNow')}</span>
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
