import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Segmented, Modal } from 'antd';
import { 
  ArrowLeft, ShoppingBag, ShieldCheck, QrCode, 
  MapPin, Award, CheckCircle2, ChevronRight, Eye, Star, 
  Share2, Heart, Truck, Send, X, MessageSquare, Info, ZoomIn, PlayCircle, Hammer, Copy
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
import { sha256Hex } from '../../../utils/sha256';
import { VIETNAM_HERITAGE_VIDEOS, VIETNAM_PRODUCT_IMAGES } from '../../../constants/vietnamHeritageMedia';
import { toast } from 'sonner';

/** Các phần tử focus được trong vòng lặp trap của modal tự chế. */
const FOCUSABLE_SELECTOR = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

/**
 * Accessibility cho modal tự chế: Esc đóng modal, focus-vào-intro, trap Tab
 * trong modal, trả focus về phần tử mở modal khi đóng (đúng chuẩn AGENTS.md).
 */
function useModalAccessibility(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef(close);

  useEffect(() => {
    closeRef.current = close;
  });

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeRef.current();
    };
    window.addEventListener('keydown', onKeyDown);
    ref.current?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR)?.focus();
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      previouslyFocused?.focus?.();
    };
  }, [open]);

  const trapFocus = (e: React.KeyboardEvent) => {
    if (e.key !== 'Tab' || !ref.current) return;
    const elements = Array.from(ref.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
    if (elements.length === 0) return;
    const first = elements[0];
    const last = elements[elements.length - 1];
    const active = document.activeElement as HTMLElement | null;
    const inside = active && ref.current.contains(active);
    if (e.shiftKey && (!inside || active === first)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (!inside || active === last)) {
      e.preventDefault();
      first.focus();
    }
  };

  return { ref, trapFocus };
}

/** Địa chỉ ledger minh họa trên tab Hộ Chiếu. */
const DEMO_LEDGER_ADDRESS = '0x3B882194dCe5b11e2f3A81A5c81d89B20021C7aB';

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

  // F7: Chuỗi băm SHA-256 trung thực — tính từ dữ liệu hồ sơ thực tế (không phải hằng số chuỗi rỗng)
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
      .then(() => toast.success('Đã sao chép vào bộ nhớ tạm!'))
      .catch(() => toast.error('Không thể sao chép dữ liệu.'));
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

  const reviewModalA11y = useModalAccessibility(isReviewModalOpen, () => setIsReviewModalOpen(false));
  const commissionModalA11y = useModalAccessibility(isCommissionModalOpen, () => handleCloseCommissionModal());
  const buyConfirmA11y = useModalAccessibility(isBuyConfirmOpen, () => setIsBuyConfirmOpen(false));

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
      // Không giả lập thành công: báo lỗi trung thực, giữ form để khách thử lại
      setIsSubmittingCommission(false);
      Modal.error({
        title: 'BHTT',
        content: 'Không thể gửi hồ sơ đặt chế tác lúc này. Vui lòng kiểm tra kết nối mạng và thử lại.',
        okText: 'ĐÓNG'
      });
      return;
    }
    setIsSubmittingCommission(false);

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
        <div className="motion-safe:animate-spin rounded-full h-12 w-12 border-b-2 border-heritage-red mx-auto"></div>
        <p className="mt-4 text-xs font-sans text-heritage-subtext">Đang tải chi tiết tác phẩm di sản…</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-24 lg:pb-6 space-y-8 font-sans bg-heritage-paper">
      {/* 1. Thanh Breadcrumb & Nút Quay Lại */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-2 border-b border-heritage-border">
        <div className="flex items-center gap-2 text-xs text-heritage-subtext">
          <button
            onClick={handleBack}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-heritage-border rounded-xl text-heritage-indigo hover:text-heritage-red hover:bg-heritage-surface font-bold transition-colors shadow-2xs mr-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-heritage-red"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t('product.backToCatalog')}</span>
          </button>
          <button
            type="button"
            onClick={handleBack}
            className="hover:text-heritage-indigo cursor-pointer bg-transparent p-0 border-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-heritage-red"
          >
            {t('nav.catalog')}
          </button>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-heritage-indigo font-medium">
            {currentProduct.artisan?.craftVillage?.name || t('product.craftVillage')}
          </span>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-heritage-red font-bold truncate max-w-[200px] sm:max-w-xs">
            {currentProduct.name}
          </span>
        </div>

        {/* Nút hành động nhanh: Chia sẻ & Yêu thích */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsLiked(!isLiked)}
            className={`p-2 rounded-xl border transition-colors cursor-pointer ${
              isLiked 
                ? 'bg-heritage-red/10 border-heritage-red/30 text-heritage-red' 
                : 'bg-white border-heritage-border text-heritage-subtext hover:text-heritage-red'
            }`}
            title="Lưu tác phẩm yêu thích"
          >
            <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
          </button>
          <button
            onClick={handleShare}
            className="p-2 bg-white border border-heritage-border rounded-xl text-heritage-subtext hover:text-heritage-indigo transition-colors cursor-pointer"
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
          <div className="bg-white p-2 rounded-xl border border-heritage-border flex items-center justify-between gap-2 flex-wrap">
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
                      <ZoomIn className="w-3.5 h-3.5 text-heritage-red" />
                      <span>Soi Chi Tiết Hiện Vật 400%</span>
                    </div>
                  ),
                },
                {
                  value: 'documentary',
                  label: (
                    <div className="flex items-center gap-1.5 px-2 py-1 text-xs font-bold">
                      <PlayCircle className="w-3.5 h-3.5 text-heritage-red" />
                      <span>Phim Tư Liệu Chế Tác Tại Xưởng</span>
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
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Đã Cấp Hộ Chiếu Số #{passportCode}</span>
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
            <div className="bg-white rounded-2xl border border-heritage-border overflow-hidden shadow-xs">
              <div className="relative aspect-video w-full bg-heritage-inkDark">
                <iframe
                  src={safeVideoUrl}
                  title={`Phim tư liệu chế tác: ${currentProduct.name}`}
                  className="absolute inset-0 w-full h-full border-0"
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  onLoad={() => setVideoLoaded(true)}
                />
                {!videoLoaded && (
                  <div
                    className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-white bg-heritage-inkDark"
                    aria-hidden="true"
                  >
                    <div className="motion-safe:animate-spin rounded-full h-8 w-8 border-2 border-heritage-goldLight border-t-transparent" />
                    <span className="text-xs font-semibold">Đang tải phim tư liệu chế tác…</span>
                  </div>
                )}
              </div>
              <div className="p-4 bg-heritage-paperWarm border-t border-heritage-border flex items-center justify-between text-xs">
                <span className="font-semibold text-heritage-indigo">
                  Phim tư liệu thực tế ghi hình quy trình chế tác thủ công tại {currentProduct.artisan?.craftVillage?.name}
                </span>
                <span className="text-heritage-red font-bold">Tư liệu Di sản Việt Nam</span>
              </div>
            </div>
          )}
        </div>

        {/* CỘT PHẢI: Thông Tin Thương Mại, Giá, Đặt Hàng & Ký Quỹ (5 Cột) */}
        <div ref={buyBlockRef} className="lg:col-span-5 space-y-6">
          <div className="bg-white p-6 sm:p-7 rounded-2xl border border-heritage-border shadow-xs space-y-6">
            
            {/* 1. Header Làng Nghề & Tiêu Đề Tác Phẩm */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-heritage-red">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>
                    {currentProduct.artisan?.craftVillage?.name} ({currentProduct.artisan?.craftVillage?.province})
                  </span>
                </div>

                {currentProduct.isUniqueArtwork ? (
                  <span className="bg-heritage-bronze text-white text-xs font-bold px-2.5 py-0.5 rounded-md">
                    {t('product.uniqueArtwork')}
                  </span>
                ) : (
                  <span className="bg-heritage-indigo text-white text-xs font-bold px-2.5 py-0.5 rounded-md">
                    {t('product.standardArtwork')}
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl font-heading font-bold text-heritage-indigo leading-snug">
                {currentProduct.name}
              </h1>

              {/* Mã Hộ Chiếu & SKU */}
              <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
                <button
                  onClick={handleOpenPassportView}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-heritage-gold/10 text-heritage-bronze border border-heritage-bronze/40 rounded-lg font-mono font-bold hover:bg-heritage-gold/20 transition-colors cursor-pointer"
                >
                  <QrCode className="w-3.5 h-3.5 text-heritage-bronze" />
                  <span>#{passportCode}</span>
                </button>

                <span className="text-heritage-subtext text-xs">
                  SKU: <span className="font-mono">{currentProduct.skuCode || 'VN-BT882194'}</span>
                </span>
              </div>

              {/* Đánh Giá Xác Thực */}
              <div className="flex items-center gap-3 pt-2 text-xs text-heritage-subtext">
                <div className="flex items-center text-heritage-gold font-bold gap-1">
                  <Star className="w-4 h-4 fill-heritage-gold text-heritage-gold" />
                  <span>{reviewSummary?.averageRating ? reviewSummary.averageRating.toFixed(1) : '5.0'}</span>
                </div>
                <span>•</span>
                <span className="text-heritage-indigo font-medium">
                  {reviewSummary?.totalReviews ?? 12} đánh giá xác thực
                </span>
                <span>•</span>
                <span className="text-heritage-celadon font-semibold">Bảo chứng Blockchain</span>
              </div>
            </div>

            {/* 2. Khối Giá Bán & Trạng Thái Kho Hàng */}
            <div className="p-4 bg-heritage-paperWarm rounded-xl border border-heritage-border flex items-center justify-between">
              <div>
                <span className="text-xs text-heritage-subtext font-semibold block">
                  {t('product.price')}:
                </span>
                <span className="text-2xl sm:text-3xl font-bold font-sans text-heritage-bronze">
                  {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(currentProduct.price)}
                </span>
              </div>

              <div className="text-right">
                {maxStock > 0 ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold bg-heritage-success/10 text-heritage-success">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {t('product.inStock')}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold bg-heritage-terracotta/10 text-heritage-terracotta border border-heritage-terracotta/30">
                    <X className="w-3.5 h-3.5" />
                    {t('product.outOfStock')}
                  </span>
                )}
              </div>
            </div>

            {/* 3. Khối Huy Hiệu Bảo Hộ Ký Quỹ Escrow */}
            <div className="p-4 rounded-xl bg-heritage-paper border border-heritage-bronze/40 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-heritage-indigo">
                <ShieldCheck className="w-4 h-4 text-heritage-bronze" />
                <span>{t('product.escrow.title')}</span>
              </div>
              <ol className="list-decimal list-inside space-y-1 text-xs text-heritage-subtext leading-relaxed font-sans">
                <li>{t('product.escrow.step1')}</li>
                <li>{t('product.escrow.step2')}</li>
                <li>{t('product.escrow.step3')}</li>
              </ol>
              <p className="text-xs text-heritage-celadon font-semibold flex items-center gap-1">
                <QrCode className="w-3.5 h-3.5 shrink-0" />
                <span>#{passportCode} • {t('product.escrow.passportHint')}</span>
              </p>
            </div>

            {/* 4. Thông Số Nhanh */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-heritage-paperWarm rounded-xl border border-heritage-border">
                <span className="text-heritage-subtext block text-xs">{t('product.dimensions')}</span>
                <span className="font-bold text-heritage-indigo mt-0.5 block truncate">
                  {currentProduct.dimensions}
                </span>
              </div>

              <div className="p-3 bg-heritage-paperWarm rounded-xl border border-heritage-border">
                <span className="text-heritage-subtext block text-xs">{t('product.material')}</span>
                <span className="font-bold text-heritage-indigo mt-0.5 block truncate">
                  {currentProduct.materialInfo}
                </span>
              </div>

              <div className="p-3 bg-heritage-paperWarm rounded-xl border border-heritage-border">
                <span className="text-heritage-subtext block text-xs">{t('product.weight')}</span>
                <span className="font-bold text-heritage-indigo mt-0.5 block">
                  {currentProduct.weightGram ? `${currentProduct.weightGram / 1000} kg` : 'Theo phôi thực tế'}
                </span>
              </div>

              <div className="p-3 bg-heritage-paperWarm rounded-xl border border-heritage-border">
                <span className="text-heritage-subtext block text-xs">{t('product.firingTemp')}</span>
                <span className="font-bold text-heritage-indigo mt-0.5 block">
                  {t('product.firingTempVal')}
                </span>
              </div>
            </div>

            {/* 5. Bộ Chọn Số Lượng & Nút Đặt Mua */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-4">
                <span className="text-xs font-bold text-black">{t('product.quantity')}:</span>
                <div className="flex items-center border border-heritage-border rounded-xl bg-white overflow-hidden">
                  <button
                    onClick={() => setSelectedQuantity(Math.max(1, selectedQuantity - 1))}
                    disabled={selectedQuantity <= 1}
                    className="px-3 py-1.5 text-sm font-bold text-heritage-indigo hover:bg-heritage-surface disabled:opacity-30 transition-colors cursor-pointer"
                  >
                    -
                  </button>
                  <span className="px-4 py-1.5 text-xs font-bold font-mono text-heritage-indigo border-x border-heritage-border">
                    {selectedQuantity}
                  </span>
                  <button
                    onClick={() => setSelectedQuantity(Math.min(maxStock, selectedQuantity + 1))}
                    disabled={selectedQuantity >= maxStock}
                    className="px-3 py-1.5 text-sm font-bold text-heritage-indigo hover:bg-heritage-surface disabled:opacity-30 transition-colors cursor-pointer"
                  >
                    +
                  </button>
                </div>
                <span className="text-xs text-heritage-subtext">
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
                  className="w-full gap-2 py-3 rounded-xl shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-heritage-red"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>{t('product.buyNow')}</span>
                </Button>
              </div>

              <Button
                variant="gold"
                onClick={() => setIsCommissionModalOpen(true)}
                className="w-full gap-2 py-2.5 rounded-xl border border-heritage-bronze/50 shadow-2xs"
              >
                <Hammer className="w-4 h-4" />
                <span>{t('product.customCommission')}</span>
              </Button>
            </div>

            {/* 6. Cam Kết Dịch Vụ Vận Chuyển An Toàn */}
            <div className="pt-3 border-t border-heritage-border flex items-center justify-around text-xs text-heritage-subtext">
              <span className="flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-heritage-red" />
                Đóng thùng gỗ chuyên dụng
              </span>
              <span>•</span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-heritage-celadon" />
                Bảo hiểm vỡ hỏng 100%
              </span>
            </div>

          </div>
        </div>
      </div>

      {/* 3. Phân Hệ Tabs Chi Tiết Chuyên Sâu */}
      <div className="bg-white rounded-2xl border border-heritage-border shadow-xs overflow-hidden">
        <div className="flex border-b border-heritage-border bg-heritage-paperWarm overflow-x-auto scrollbar-none">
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
              className={`px-6 py-4 text-xs font-bold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === tabItem.key
                  ? 'border-heritage-red text-heritage-red bg-white'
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
                  Mô Tả Ý Nghĩa Biểu Tượng &amp; Nghệ Thuật Tạo Tác
                </h3>
                <p>{currentProduct.description}</p>
              </div>

              <div className="pt-4 border-t border-heritage-border">
                <h4 className="text-sm font-bold text-heritage-indigo mb-3">
                  Đặc tính Nguyên Liệu Bản Địa Việt Nam:
                </h4>
                <ul className="list-disc list-inside space-y-2 text-xs sm:text-sm text-heritage-subtext">
                  <li><strong>Nguyên liệu tuyển chọn:</strong> {currentProduct.materialInfo}.</li>
                  <li><strong>Quy cách chế tác:</strong> {currentProduct.dimensions}.</li>
                  <li><strong>Kiểm định chất lượng:</strong> Đã được Hội đồng Nghệ nhân {currentProduct.artisan?.craftVillage?.name} thẩm định và gắn mã Hộ chiếu số #{passportCode}.</li>
                </ul>
              </div>
            </div>
          )}

          {activeTab === 'process' && (
            <div className="space-y-8 max-w-4xl">
              <h3 className="text-lg font-heading font-bold text-heritage-indigo">
                Hành Trình 5 Công Đoạn Tạo Tác Thủ Công
              </h3>

              <div className="relative border-l-2 border-heritage-red/30 ml-4 space-y-8 pl-6">
                <div className="relative">
                  <div className="absolute -left-[33px] top-0 w-4 h-4 rounded-full bg-heritage-red border-4 border-white shadow-xs"></div>
                  <h4 className="text-sm font-bold text-heritage-indigo">Công đoạn 1: Tuyển chọn nguyên liệu tự nhiên &amp; Sơ chế</h4>
                  <p className="text-xs text-heritage-subtext mt-1 leading-relaxed">
                    Nguyên liệu bản địa được tuyển chọn kỹ lưỡng và xử lý thủ công theo bí quyết gia truyền của làng nghề.
                  </p>
                </div>

                <div className="relative">
                  <div className="absolute -left-[33px] top-0 w-4 h-4 rounded-full bg-heritage-red border-4 border-white shadow-xs"></div>
                  <h4 className="text-sm font-bold text-heritage-indigo">Công đoạn 2: Tạo hình thủ công bởi nghệ nhân</h4>
                  <p className="text-xs text-heritage-subtext mt-1 leading-relaxed">
                    Nghệ nhân trực tiếp tạo dáng và cân chỉnh tỷ lệ từng chi tiết không qua dây chuyền công nghiệp.
                  </p>
                </div>

                <div className="relative">
                  <div className="absolute -left-[33px] top-0 w-4 h-4 rounded-full bg-heritage-red border-4 border-white shadow-xs"></div>
                  <h4 className="text-sm font-bold text-heritage-indigo">Công đoạn 3: Chạm khắc hoa văn &amp; Phủ chất liệu truyền thống</h4>
                  <p className="text-xs text-heritage-subtext mt-1 leading-relaxed">
                    Thực hiện các họa tiết văn hóa Việt Nam tinh xảo trên bề mặt hiện vật.
                  </p>
                </div>

                <div className="relative">
                  <div className="absolute -left-[33px] top-0 w-4 h-4 rounded-full bg-heritage-red border-4 border-white shadow-xs"></div>
                  <h4 className="text-sm font-bold text-heritage-indigo">Công đoạn 4: Hoàn thiện nhiệt luyện / Ủ sơn / Chuốt bóng</h4>
                  <p className="text-xs text-heritage-subtext mt-1 leading-relaxed">
                    Đảm bảo độ bền vĩnh cửu qua thời gian và sắc thái thẩm mỹ đặc trưng của làng nghề.
                  </p>
                </div>

                <div className="relative">
                  <div className="absolute -left-[33px] top-0 w-4 h-4 rounded-full bg-heritage-celadon border-4 border-white shadow-xs"></div>
                  <h4 className="text-sm font-bold text-heritage-celadon">Công đoạn 5: Thẩm định chất lượng &amp; Cấp Hộ Chiếu Di Sản Số</h4>
                  <p className="text-xs text-heritage-subtext mt-1 leading-relaxed">
                    Hội đồng Làng nghề kiểm định, cấp phát tem QR chống giả mạo và ghi nhận mã băm SHA-256 bất biến lên sổ cái Blockchain.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'artisan' && (
            <div className="max-w-4xl space-y-6">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 p-6 bg-heritage-paperWarm rounded-2xl border border-heritage-border">
                <div className="w-24 h-24 rounded-full bg-heritage-red/10 border-2 border-heritage-bronze flex items-center justify-center font-heading font-bold text-3xl text-heritage-red overflow-hidden shrink-0">
                  {currentProduct.artisan?.user?.fullName?.charAt(0) || 'N'}
                </div>

                <div className="space-y-2 text-center sm:text-left flex-1">
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                    <h3 className="text-xl font-heading font-bold text-heritage-indigo">
                      {currentProduct.artisan?.user?.fullName}
                    </h3>
                    <Badge variant="verified">
                      <Award className="w-3 h-3 text-heritage-celadon" />
                      {currentProduct.artisan?.title}
                    </Badge>
                  </div>

                  <p className="text-xs text-heritage-subtext">
                    Nghệ nhân đại diện • {currentProduct.artisan?.craftVillage?.name} ({currentProduct.artisan?.craftVillage?.province})
                  </p>

                  <p className="text-xs sm:text-sm text-heritage-ink leading-relaxed pt-1">
                    {currentProduct.artisan?.bio}
                  </p>

                  {currentProduct.artisanStory && (
                    <blockquote className="p-3 bg-white rounded-xl border-l-4 border-heritage-red text-xs italic text-heritage-subtext mt-3 font-serif">
                      "{currentProduct.artisanStory}"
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
                  onClick={() => setIsReviewModalOpen(true)}
                  className="gap-2"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>{t('product.reviews.writeReview')}</span>
                </Button>
              </div>

              {reviewSummary && (
                <div className="p-5 rounded-2xl bg-heritage-paperWarm border border-heritage-border flex flex-col sm:flex-row items-center gap-6">
                  <div className="text-center sm:text-left space-y-1">
                    <div className="flex items-center justify-center sm:justify-start gap-2">
                      <span className="text-3xl font-heading font-bold text-heritage-indigo">
                        {reviewSummary.averageRating.toFixed(1)}
                      </span>
                      <span className="text-xs text-heritage-subtext font-bold">/ 5.0</span>
                    </div>
                    <div className="flex items-center text-heritage-gold gap-0.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`w-4 h-4 ${s <= Math.round(reviewSummary.averageRating) ? 'fill-current' : 'text-heritage-border'}`}
                        />
                      ))}
                    </div>
                    <span className="text-xs text-heritage-subtext block">
                      Dựa trên {reviewSummary.totalReviews} đánh giá đã được kiểm chứng
                    </span>
                  </div>

                  <div className="flex-1 w-full max-w-xs space-y-1.5 text-xs">
                    {[5, 4, 3, 2, 1].map((star) => {
                      const count = reviewSummary.ratingDistribution?.[star] || 0;
                      const percent = reviewSummary.totalReviews > 0 ? (count / reviewSummary.totalReviews) * 100 : 0;
                      return (
                        <div key={star} className="flex items-center gap-2">
                          <span className="w-5 text-right font-bold text-heritage-subtext">{star} sao</span>
                          <div className="flex-1 h-2 bg-heritage-border rounded-full overflow-hidden">
                            <div className="h-full bg-heritage-bronze rounded-full" style={{ width: `${percent}%` }}></div>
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
                    Chưa có đánh giá nào cho tác phẩm này. Hãy là người đầu tiên sưu tầm và đánh giá!
                  </div>
                ) : (
                  reviews.map((rev) => (
                    <div key={rev.id} className="p-5 rounded-2xl border border-heritage-border bg-heritage-paperWarm space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-heritage-indigo text-white font-bold flex items-center justify-center text-xs">
                            {rev.reviewerName ? rev.reviewerName.substring(0, 2).toUpperCase() : 'KH'}
                          </div>
                          <div>
                            <span className="text-xs font-bold text-heritage-indigo block">{rev.reviewerName}</span>
                            <span className="text-xs text-heritage-subtext">
                              {rev.createdAt ? new Date(rev.createdAt).toLocaleDateString('vi-VN') : 'Đã xác thực'}
                            </span>
                          </div>
                        </div>

                        {rev.isVerifiedPurchase && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-bold bg-heritage-celadon/10 text-heritage-celadon border border-heritage-celadon/30">
                            <CheckCircle2 className="w-3 h-3 text-heritage-celadon" />
                            {t('product.reviews.verifiedBadge')}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center text-heritage-gold gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star key={s} className={`w-3.5 h-3.5 ${s <= rev.rating ? 'fill-current' : 'text-heritage-border'}`} />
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
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-heading font-bold text-heritage-indigo">
                    Bảo Chứng Nguồn Gốc Bất Biến Trên Chuỗi Khối
                  </h3>
                  <p className="text-xs text-heritage-subtext mt-0.5">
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
                <div className="p-4 bg-heritage-paperWarm rounded-xl border border-heritage-border space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-heritage-subtext text-xs font-bold">Mã Hộ Chiếu Công Khai:</span>
                    <button
                      type="button"
                      onClick={() => handleCopy(passportCode)}
                      className="flex items-center gap-1 text-heritage-celadon hover:text-heritage-indigo text-xs font-bold shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-heritage-red rounded"
                    >
                      <Copy className="w-3 h-3" />
                      Sao chép
                    </button>
                  </div>
                  <p className="text-heritage-indigo font-bold text-sm">#{passportCode}</p>
                </div>

                <div className="p-4 bg-heritage-paperWarm rounded-xl border border-heritage-border space-y-1">
                  <span className="text-heritage-subtext text-xs font-bold">Mã Serial / Tem QR Định Danh:</span>
                  <p className="text-heritage-celadon font-bold text-sm">VN-BTG-2026-0899 • Chính bản</p>
                </div>

                <div className="p-4 bg-heritage-paperWarm rounded-xl border border-heritage-border space-y-1 md:col-span-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-heritage-subtext text-xs font-bold">Chuỗi Băm Xác Thực SHA-256:</span>
                    <button
                      type="button"
                      onClick={() => verificationHash && handleCopy(verificationHash)}
                      disabled={!verificationHash}
                      className="flex items-center gap-1 text-heritage-celadon hover:text-heritage-indigo text-xs font-bold shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-heritage-red rounded disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Copy className="w-3 h-3" />
                      Sao chép
                    </button>
                  </div>
                  {verificationHash ? (
                    <p className="text-heritage-ink break-all text-[11px]">{verificationHash}</p>
                  ) : (
                    <p className="text-heritage-subtext text-[11px] italic">Đang tính chuỗi băm từ dữ liệu hồ sơ…</p>
                  )}
                </div>

                <div className="p-4 bg-heritage-paperWarm rounded-xl border border-heritage-border space-y-1 md:col-span-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-heritage-subtext text-xs font-bold">Smart Contract Ledger:</span>
                    <button
                      type="button"
                      onClick={() => handleCopy(DEMO_LEDGER_ADDRESS)}
                      className="flex items-center gap-1 text-heritage-celadon hover:text-heritage-indigo text-xs font-bold shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-heritage-red rounded"
                    >
                      <Copy className="w-3 h-3" />
                      Sao chép
                    </button>
                  </div>
                  <p className="text-heritage-indigo break-all text-[11px]">
                    {DEMO_LEDGER_ADDRESS} (Polygon POS Mainnet)
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 4. Tác Phẩm Cùng Làng Nghề & Chất Liệu Tương Đồng */}
      <div className="bg-white rounded-2xl border border-heritage-border p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-heritage-border pb-4">
          <div>
            <span className="text-xs font-bold text-heritage-red block">
              Gợi Ý Tác Phẩm Di Sản Tương Đồng
            </span>
            <h3 className="text-xl font-heading font-bold text-heritage-indigo mt-0.5">
              Tác Phẩm Cùng Làng Nghề &amp; Phong Cách Chế Tác
            </h3>
          </div>
          <span className="text-xs text-heritage-subtext">
            Tuyển chọn theo chất liệu và nghệ nhân làng nghề
          </span>
        </div>

        {isRecommendationsLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-heritage-surface rounded-2xl p-4 space-y-3">
                <div className="aspect-square bg-heritage-border rounded-xl" />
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
                aria-label={`Xem chi tiết tác phẩm: ${p.name}`}
                className="group bg-heritage-paperWarm hover:bg-white rounded-2xl border border-heritage-border hover:border-heritage-bronze p-4 transition-colors cursor-pointer flex flex-col justify-between text-left"
              >
                <div className="space-y-3">
                  <div className="aspect-square rounded-xl overflow-hidden bg-heritage-surface relative">
                    <SmartImage
                      src={p.imageUrl || VIETNAM_PRODUCT_IMAGES.TC001}
                      alt={p.name}
                      category={String(p.categoryId || 1)}
                      className="w-full h-full object-cover"
                    />
                    {p.isUniqueArtwork && (
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md text-xs font-bold bg-white/95 text-heritage-bronze border border-heritage-bronze/40 shadow-xs">
                        Độc bản
                      </span>
                    )}
                  </div>
                  <div>
                    <span className="text-xs text-heritage-subtext font-semibold block">
                      {p.artisan?.craftVillage?.name || 'Làng Nghề Truyền Thống'}
                    </span>
                    <h4 className="text-xs font-bold text-heritage-indigo line-clamp-2 mt-0.5 group-hover:text-heritage-red transition-colors">
                      {p.name}
                    </h4>
                  </div>
                </div>
                <div className="pt-3 border-t border-heritage-border mt-3 flex items-center justify-between">
                  <span className="text-sm font-bold text-heritage-bronze">
                    {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(p.price)}
                  </span>
                  <span className="text-xs font-bold text-heritage-indigo flex items-center gap-0.5">
                    Chi tiết <ChevronRight className="w-3 h-3" />
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* MODAL: VIẾT ĐÁNH GIÁ CÓ XÁC THỰC */}
      {isReviewModalOpen && (
        <div className="fixed inset-0 z-[1200] flex items-center justify-center bg-black/60 p-4">
          <div
            ref={reviewModalA11y.ref}
            onKeyDown={reviewModalA11y.trapFocus}
            role="dialog"
            aria-modal="true"
            aria-label="BHTT • Đánh giá tác phẩm đã mua"
            className="bg-white rounded-lg shadow-xl w-full max-w-md overflow-hidden"
          >
            <div className="h-[56px] px-6 bg-heritage-paperWarm border-b border-heritage-border flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-heritage-bronze" />
                <h3 className="font-heading font-bold text-base text-heritage-indigo">
                  BHTT • Đánh Giá Tác Phẩm Đã Mua
                </h3>
              </div>
              <button
                onClick={() => setIsReviewModalOpen(false)}
                className="text-heritage-subtext hover:text-heritage-red p-1 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitReview} className="p-6 space-y-4 text-xs font-sans">
              <div>
                <label className="block text-[13px] font-bold text-black mb-1">
                  Mức Độ Hài Lòng <span className="text-heritage-red">*</span>
                </label>
                <div className="flex items-center gap-2 py-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setNewRating(star)}
                      className="p-1 hover:scale-105 motion-safe:transition-transform cursor-pointer"
                    >
                      <Star
                        className={`w-7 h-7 ${star <= newRating ? 'fill-heritage-gold text-heritage-gold' : 'text-heritage-border'}`}
                      />
                    </button>
                  ))}
                  <span className="text-xs font-bold text-heritage-indigo ml-2">
                    {newRating === 5 ? 'Tuyệt tác xuất sắc' : newRating === 4 ? 'Rất hài lòng' : newRating === 3 ? 'Bình thường' : 'Chưa ưng ý'}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-[13px] font-bold text-black mb-1">
                  Cảm Nhận Về Tác Phẩm <span className="text-heritage-red">*</span>
                </label>
                <textarea
                  rows={4}
                  required
                  autoFocus
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Chia sẻ cảm xúc khi cầm trên tay, vẻ đẹp nước men, độ hoàn thiện và câu chuyện của nghệ nhân..."
                  className="w-full px-3.5 py-2.5 text-[13px] text-heritage-indigo border border-heritage-border rounded-xl focus:outline-none focus:border-heritage-red"
                />
              </div>

              <div className="pt-3 border-t border-heritage-border flex items-center justify-end gap-3">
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
        <div className="fixed inset-0 z-[1200] flex items-center justify-center bg-black/60 p-4">
          <div
            ref={commissionModalA11y.ref}
            onKeyDown={commissionModalA11y.trapFocus}
            role="dialog"
            aria-modal="true"
            aria-label="BHTT • Đặt chế tác theo yêu cầu"
            className="bg-white rounded-lg shadow-xl w-full max-w-lg overflow-hidden"
          >
            {/* Modal Header Neo-Heritage chuẩn 56px */}
            <div className="h-[56px] px-6 bg-heritage-paperWarm border-b border-heritage-border flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Hammer className="w-5 h-5 text-heritage-red" />
                <h3 className="font-heading font-bold text-base text-heritage-indigo">
                  BHTT • {t('product.customModal.title')}
                </h3>
              </div>
              <button
                onClick={handleCloseCommissionModal}
                className="text-heritage-subtext hover:text-heritage-red p-1 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSendCommission} className="p-6 space-y-4 text-xs font-sans">
              <p className="text-heritage-subtext">
                {t('product.customModal.subtitle')}: <strong className="text-heritage-indigo">{currentProduct.artisan?.user?.fullName}</strong>
              </p>

              <div>
                <label className="block text-[13px] font-bold text-black mb-1">
                  {t('product.customModal.dimensionsReq')} <span className="text-heritage-red">*</span>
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
                  className="w-full px-3.5 py-2.5 text-[13px] text-heritage-indigo border border-heritage-border rounded-xl focus:outline-none focus:border-heritage-red"
                />
              </div>

              <div>
                <label className="block text-[13px] font-bold text-black mb-1">
                  {t('product.customModal.materialReq')} <span className="text-heritage-red">*</span>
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
                  className="w-full px-3.5 py-2.5 text-[13px] text-heritage-indigo border border-heritage-border rounded-xl focus:outline-none focus:border-heritage-red"
                />
              </div>

              <div>
                <label className="block text-[13px] font-bold text-black mb-1">
                  Ngân Sách Dự Kiến (VNĐ) <span className="text-heritage-red">*</span>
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
                  className="w-full px-3.5 py-2.5 text-[13px] text-heritage-indigo border border-heritage-border rounded-xl focus:outline-none focus:border-heritage-red"
                />
              </div>

              <div>
                <label className="block text-[13px] font-bold text-black mb-1">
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
                  className="w-full px-3.5 py-2.5 text-[13px] text-heritage-indigo border border-heritage-border rounded-xl focus:outline-none focus:border-heritage-red"
                ></textarea>
              </div>

              <div className="p-3 bg-heritage-gold/10 rounded-xl border border-heritage-bronze/30 text-heritage-bronze text-xs leading-relaxed">
                <Info className="w-3.5 h-3.5 text-heritage-bronze inline mr-1" />
                {t('product.customModal.depositNotice')}
              </div>

              {/* Form Buttons chuẩn: LƯU DỮ LIỆU & THOÁT */}
              <div className="pt-3 border-t border-heritage-border flex items-center justify-end gap-3">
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

      {/* MODAL: XÁC NHẬN MUA — Reassurance Ký Quỹ & Hộ Chiếu tại điểm quyết định (F8) */}
      {isBuyConfirmOpen && (
        <div className="fixed inset-0 z-[1200] flex items-center justify-center bg-black/60 p-4">
          <div
            ref={buyConfirmA11y.ref}
            onKeyDown={buyConfirmA11y.trapFocus}
            role="dialog"
            aria-modal="true"
            aria-label="BHTT • Xác nhận mua tác phẩm"
            className="bg-white rounded-lg shadow-xl w-full max-w-md overflow-hidden"
          >
            <div className="h-[56px] px-6 bg-heritage-paperWarm border-b border-heritage-border flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-heritage-bronze" />
                <h3 className="font-heading font-bold text-base text-heritage-indigo">
                  BHTT • Xác Nhận Mua Tác Phẩm
                </h3>
              </div>
              <button
                onClick={() => setIsBuyConfirmOpen(false)}
                className="text-heritage-subtext hover:text-heritage-red p-1 rounded-lg transition-colors cursor-pointer"
                aria-label="Đóng"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs font-sans">
              <div className="p-4 bg-heritage-paperWarm rounded-xl border border-heritage-border flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <span className="text-heritage-subtext font-semibold block">Tác phẩm</span>
                  <strong className="text-heritage-indigo block line-clamp-2">{currentProduct.name}</strong>
                  <span className="text-heritage-subtext block mt-0.5">
                    #{passportCode} • {selectedQuantity} ×{' '}
                    {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(currentProduct.price)}
                  </span>
                </div>
                <span className="text-lg font-bold font-sans text-heritage-bronze shrink-0">
                  {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(currentProduct.price * selectedQuantity)}
                </span>
              </div>

              <div className="space-y-2">
                <span className="font-bold text-heritage-indigo flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-heritage-bronze" />
                  {t('product.escrow.title')}
                </span>
                <ol className="list-decimal list-inside space-y-1.5 text-heritage-subtext leading-relaxed">
                  <li>{t('product.escrow.step1')}</li>
                  <li>{t('product.escrow.step2')}</li>
                  <li>{t('product.escrow.step3')}</li>
                </ol>
                <p className="text-heritage-celadon font-semibold flex items-center gap-1.5">
                  <QrCode className="w-3.5 h-3.5 shrink-0" />
                  #{passportCode} • {t('product.escrow.passportHint')}
                </p>
              </div>

              <div className="pt-3 border-t border-heritage-border flex items-center justify-end gap-3">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setIsBuyConfirmOpen(false)}
                  className="px-5 py-2"
                >
                  THOÁT
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  onClick={confirmPurchase}
                  className="px-6 py-2 gap-2"
                >
                  <ShoppingBag className="w-4 h-4" />
                  XÁC NHẬN MUA
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STICKY BUY BAR (MOBILE): hiện lại khi khối thương mại rời viewport */}
      {!isBuyBlockVisible && (
        <div className="fixed bottom-0 inset-x-0 z-[1100] lg:hidden bg-white/95 backdrop-blur border-t border-heritage-border px-4 py-3">
          <div className="flex items-center justify-between gap-3 max-w-7xl mx-auto">
            <div>
              <span className="block text-xs text-heritage-subtext font-semibold">Giá bảo chứng</span>
              <span className="block text-base font-bold font-sans text-heritage-bronze">
                {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(currentProduct.price)}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={handleAddToCart}
                className="gap-1.5 whitespace-nowrap"
              >
                <ShoppingBag className="w-4 h-4" />
                {t('product.addToCart')}
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => setIsBuyConfirmOpen(true)}
                className="gap-1.5 whitespace-nowrap"
              >
                <ShieldCheck className="w-4 h-4" />
                {t('product.buyNow')}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
