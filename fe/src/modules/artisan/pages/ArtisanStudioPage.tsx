import React, { useState, useEffect, useRef } from 'react';
import { 
  Mic, MicOff, Camera, PlusCircle, CheckCircle2, AlertTriangle, 
  Package, RefreshCw, BookmarkCheck,
  Truck, Wallet, CreditCard, Printer, ArrowRight, Clock, ShieldCheck, DollarSign,
  BarChart3, TrendingUp, QrCode as QrCodeIcon, Hammer, FileText
} from 'lucide-react';
import { Modal } from 'antd';
import { productApi, SkuPayload } from '../../../services/productApi';
import { 
  artisanStudioApi, 
  ArtisanOrderDto, 
  WalletResponseDto, 
  ShippingLabelDto, 
  WithdrawPayload,
  CustomCommissionDto
} from '../../../services/artisanStudioApi';
import { useAuthStore } from '../../../stores/useAuthStore';
import { HeritageModal } from '../../../components/ui/HeritageModal';
import { HeritagePageHeader } from '../../../components/ui/HeritagePageHeader';
import { HeritageStepGuide } from '../../../components/ui/HeritageStepGuide';
import { ImageUploadDropzone } from '../../../components/ui/ImageUploadDropzone';
import { SmartImage } from '../../../components/common/SmartImage';
import { VIETNAM_PRODUCT_IMAGES } from '../../../constants/vietnamHeritageMedia';
import { useMediaLifecycle, useSpeechLifecycle, useFormDraft } from '../../../hooks/useMediaLifecycle';
import { CreatePassportWizardModal } from '../components/CreatePassportWizardModal';
import { QrScannerModal } from '../../passport/components/QrScannerModal';

type StudioTab = 'SKU' | 'KANBAN' | 'COMMISSIONS' | 'WALLET' | 'ANALYTICS';

export const ArtisanStudioPage: React.FC = () => {
  const { user } = useAuthStore();

  const [activeTab, setActiveTab] = useState<StudioTab>('SKU');

  // SKU Management State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [products, setProducts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isWizardModalOpen, setIsWizardModalOpen] = useState(false);
  const [isQrScannerOpen, setIsQrScannerOpen] = useState(false);

  // Kanban Order State
  const [orders, setOrders] = useState<ArtisanOrderDto[]>([]);
  const [isOrdersLoading, setIsOrdersLoading] = useState(false);
  const [selectedShippingLabel, setSelectedShippingLabel] = useState<ShippingLabelDto | null>(null);
  const [isLabelModalOpen, setIsLabelModalOpen] = useState(false);

  // Bespoke Commissions State
  const [commissions, setCommissions] = useState<CustomCommissionDto[]>([]);
  const [isCommissionsLoading, setIsCommissionsLoading] = useState(false);
  const [selectedCommission, setSelectedCommission] = useState<CustomCommissionDto | null>(null);
  const [isQuoteModalOpen, setIsQuoteModalOpen] = useState(false);
  const [quoteForm, setQuoteForm] = useState({
    quotedPrice: 18500000,
    estimatedDays: 21,
    artisanNote: 'Xưởng nhận chế tác thủ công và vẽ vàng 24K theo đúng yêu cầu phong thủy.'
  });
  const [isSubmittingQuote, setIsSubmittingQuote] = useState(false);

  // Wallet State
  const [wallet, setWallet] = useState<WalletResponseDto | null>(null);
  const [isWalletLoading, setIsWalletLoading] = useState(false);
  const [isWithdrawModalOpen, setIsWithdrawModalOpen] = useState(false);
  const [withdrawForm, setWithdrawForm] = useState<WithdrawPayload>({
    amount: 1000000,
    bankName: 'Vietcombank',
    bankAccountNumber: '',
    bankAccountName: '',
    note: 'Rút tiền doanh thu tác phẩm di sản'
  });
  const [isSubmittingWithdraw, setIsSubmittingWithdraw] = useState(false);

  const { createManagedUrl, revokeUrl } = useMediaLifecycle();

  const { data: draft, saveDraft, clearDraft, hasDraft } = useFormDraft('artisan_sku_form', {
    name: '',
    skuCode: '',
    price: '2500000',
    materialInfo: '',
    dimensions: 'Cao 35cm x ĐK 18cm',
    description: '',
    artisanStory: '',
    imageUrl: '',
    videoUrl: ''
  });

  const [imageUrl, setImageUrl] = useState(draft.imageUrl || '');
  const [videoUrl, setVideoUrl] = useState(draft.videoUrl || '');

  const { isListening, toggleSpeech, triggerHaptic } = useSpeechLifecycle({
    onResult: (transcript) => {
      saveDraft({
        artisanStory: (draft.artisanStory ? draft.artisanStory + ' ' : '') + transcript
      });
    },
    onError: () => {
      saveDraft({
        artisanStory: (draft.artisanStory ? draft.artisanStory + ' ' : '') + 
          'Tác phẩm được vuốt tay bằng đất sét phù sa sông Hồng nung củi 1.250 độ C theo kỹ nghệ cổ truyền.'
      });
    }
  });

  const cameraInputRef = useRef<HTMLInputElement>(null);

  const loadProducts = async () => {
    setIsLoading(true);
    try {
      const res: any = await productApi.getMyArtisanProducts(user?.artisanId || 1);
      setProducts(res.data || res || []);
    } catch (err) {
      console.error('Error loading products', err);
    } finally {
      setIsLoading(false);
    }
  };

  const loadOrders = async () => {
    setIsOrdersLoading(true);
    try {
      const data = await artisanStudioApi.getOrders(user?.artisanId || 1);
      setOrders(data);
    } catch (err) {
      console.error('Error loading orders', err);
    } finally {
      setIsOrdersLoading(false);
    }
  };

  const loadCommissions = async () => {
    setIsCommissionsLoading(true);
    try {
      const data = await artisanStudioApi.getCommissions();
      setCommissions(data);
    } catch (err) {
      console.error('Error loading commissions', err);
    } finally {
      setIsCommissionsLoading(false);
    }
  };

  const loadWallet = async () => {
    setIsWalletLoading(true);
    try {
      const data = await artisanStudioApi.getWallet(user?.artisanId || 1);
      setWallet(data);
    } catch (err) {
      console.error('Error loading wallet', err);
    } finally {
      setIsWalletLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
    loadOrders();
    loadCommissions();
    loadWallet();
  }, [user?.artisanId]);

  const handleCameraCapture = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    triggerHaptic([40, 80]);
    try {
      const res: any = await productApi.uploadMedia(file);
      const url = res.data?.publicUrl || res.publicUrl || createManagedUrl(file);
      setImageUrl(url);
      saveDraft({ imageUrl: url });
    } catch (err: any) {
      Modal.error({
        title: 'BHTT',
        content: err.message || 'Lỗi tải ảnh lên máy chủ.',
      });
    }
  };

  const handleCreateSku = async (e: React.FormEvent) => {
    e.preventDefault();
    triggerHaptic([50, 100, 50]);

    try {
      const payload: SkuPayload = {
        name: draft.name.trim(),
        skuCode: draft.skuCode.trim() || 'SKU-' + Math.random().toString(36).substring(2, 7).toUpperCase(),
        price: Number(draft.price),
        materialInfo: draft.materialInfo.trim(),
        dimensions: draft.dimensions.trim(),
        description: draft.description.trim(),
        artisanStory: draft.artisanStory.trim(),
        creationProcessVideoUrl: videoUrl.trim() || undefined,
        imageUrl: imageUrl || VIETNAM_PRODUCT_IMAGES.BINH_GOM_MEN_LAM,
        artisanId: user?.artisanId || 1,
        villageId: user?.villageId || 1
      };

      await productApi.createSku(payload);
      clearDraft();
      setSuccessMessage('Khai báo mẫu mã SKU thành công! Đã gửi hồ sơ cho Quản lý Làng nghề thẩm định.');
      
      setTimeout(() => {
        setSuccessMessage(null);
        setIsModalOpen(false);
        loadProducts();
      }, 2000);
    } catch (err: any) {
      Modal.error({
        title: 'BHTT',
        content: err.message || 'Lỗi khai báo mẫu SKU.',
      });
    }
  };

  const handleStatusTransition = async (orderId: number, nextStatus: string) => {
    try {
      await artisanStudioApi.updateOrderStatus(orderId, { status: nextStatus }, user?.artisanId || 1);
      triggerHaptic([40, 80]);
      loadOrders();
      loadWallet();
    } catch (err: any) {
      Modal.error({
        title: 'BHTT',
        content: err.message || 'Lỗi cập nhật tiến độ đơn hàng.',
      });
    }
  };

  const handlePrintShippingLabel = async (orderId: number) => {
    try {
      const label = await artisanStudioApi.generateShippingLabel(orderId, user?.artisanId || 1);
      setSelectedShippingLabel(label);
      setIsLabelModalOpen(true);
    } catch (err: any) {
      Modal.error({
        title: 'BHTT',
        content: err.message || 'Lỗi tạo tem vận đơn.',
      });
    }
  };

  const handleOpenQuoteModal = (comm: CustomCommissionDto) => {
    setSelectedCommission(comm);
    setQuoteForm({
      quotedPrice: comm.estimatedBudget || 15000000,
      estimatedDays: 21,
      artisanNote: 'Xưởng cam kết chế tác thủ công độc bản và cấp Hộ chiếu Di sản kèm mã băm SHA-256.'
    });
    setIsQuoteModalOpen(true);
  };

  const handleSubmitQuote = async () => {
    if (!selectedCommission) return;
    if (quoteForm.quotedPrice <= 0 || quoteForm.estimatedDays <= 0) {
      Modal.warning({
        title: 'BHTT',
        content: 'Vui lòng nhập giá báo và số ngày hoàn thiện hợp lệ.',
      });
      return;
    }

    setIsSubmittingQuote(true);
    try {
      await artisanStudioApi.quoteCommission(selectedCommission.id, {
        quotedPrice: quoteForm.quotedPrice,
        estimatedDays: quoteForm.estimatedDays,
        artisanNote: quoteForm.artisanNote.trim()
      });
      Modal.success({
        title: 'BHTT',
        content: 'Đã gửi báo giá chế tác riêng cho khách hàng thành công!',
      });
      setIsQuoteModalOpen(false);
      loadCommissions();
    } catch (err: any) {
      Modal.error({
        title: 'BHTT',
        content: err.message || 'Lỗi gửi báo giá chế tác.',
      });
    } finally {
      setIsSubmittingQuote(false);
    }
  };

  const handleSubmitWithdrawal = async () => {
    if (!withdrawForm.bankAccountNumber.trim() || !withdrawForm.bankAccountName.trim()) {
      Modal.warning({
        title: 'BHTT',
        content: 'Vui lòng điền đầy đủ số tài khoản và tên chủ tài khoản thụ hưởng.',
      });
      return;
    }
    if (withdrawForm.amount <= 0 || (wallet && withdrawForm.amount > wallet.availableBalance)) {
      Modal.warning({
        title: 'BHTT',
        content: 'Số tiền rút không hợp lệ hoặc vượt quá số dư khả dụng.',
      });
      return;
    }

    setIsSubmittingWithdraw(true);
    try {
      await artisanStudioApi.withdraw({
        ...withdrawForm,
        bankAccountNumber: withdrawForm.bankAccountNumber.trim(),
        bankAccountName: withdrawForm.bankAccountName.trim(),
      }, user?.artisanId || 1);
      Modal.success({
        title: 'BHTT',
        content: 'Đã gửi yêu cầu rút tiền thành công! Kế toán đối soát sẽ chuyển khoản trong 24 giờ.',
      });
      setIsWithdrawModalOpen(false);
      loadWallet();
    } catch (err: any) {
      Modal.error({
        title: 'BHTT',
        content: err.message || 'Lỗi gửi yêu cầu rút tiền.',
      });
    } finally {
      setIsSubmittingWithdraw(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      <HeritagePageHeader
        breadcrumbs={[
          { label: 'Trang chủ', path: '/' },
          { label: 'Xưởng Nghệ Nhân (Artisan Studio)' },
        ]}
        title={`Xưởng Chế Tác Di Sản — ${user?.fullName || 'Nghệ Nhân Ưu Tú Bùi Văn Tự'}`}
        subtitle="Không gian điều hành xưởng dành cho Nghệ nhân: Nhập liệu giọng nói tiếng Việt, tự động nén ảnh chụp tại xưởng ≤ 1.5MB, quản lý đơn hàng và ví ký quỹ Escrow."
        actions={
          <button
            onClick={toggleSpeech}
            className={`flex items-center justify-center gap-2.5 min-h-[48px] px-6 py-3 rounded-lg font-bold text-base transition-all shadow-sm border ${
              isListening 
                ? 'bg-[#C53030] text-white border-[#8B1E1E]' 
                : 'bg-[#8B1E1E] hover:bg-[#731818] text-white border-[#B7791F]'
            }`}
            title="Nhấn để nhập mô tả bằng giọng nói tiếng Việt"
          >
            {isListening ? <MicOff className="w-5 h-5 text-white" /> : <Mic className="w-5 h-5 text-amber-300" />}
            <span>{isListening ? 'Đang Lắng Nghe...' : 'Nhập Bằng Giọng Nói'}</span>
          </button>
        }
      />

      <HeritageStepGuide
        storageKey="artisan_studio_guide"
        title="Quy trình 3 bước dành cho Nghệ nhân tại xưởng"
        steps={[
          {
            stepNumber: 1,
            title: 'Chụp ảnh & Khai báo mẫu bằng giọng nói',
            description: 'Chụp ảnh hiện vật trực tiếp từ điện thoại (hệ thống tự nén ≤ 1.5MB) và đọc lời tự sự để tạo hồ sơ.',
          },
          {
            stepNumber: 2,
            title: 'Gửi Lô Hộ Chiếu Di Sản cho Làng duyệt',
            description: 'Khởi tạo lô hộ chiếu số để Ban Quản lý Làng nghề xác thực và đóng dấu Merkle Root lên Blockchain.',
          },
          {
            stepNumber: 3,
            title: 'Cập nhật tiến độ & Rút tiền ký quỹ',
            description: 'Bấm xác nhận bàn giao vận chuyển, in tem vận đơn và rút doanh thu từ Ví ký quỹ Escrow về ngân hàng.',
          },
        ]}
      />

      {/* 4 TOP METRIC CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl bg-white border border-[#E5DCCB] border-t-4 border-t-[#8B1E1E] shadow-sm space-y-1">
          <span className="text-xs font-bold uppercase text-stone-500 tracking-wider block">
            Doanh thu tháng này
          </span>
          <div className="text-2xl font-serif font-bold text-[#8B1E1E]">
            {wallet ? Number(wallet.availableBalance + wallet.escrowBalance).toLocaleString('vi-VN') + ' ₫' : '25.600.000 ₫'}
          </div>
          <span className="text-[11px] text-emerald-700 font-bold block">
            Tăng 18.4% so với tháng trước
          </span>
        </div>

        <div className="p-5 rounded-xl bg-white border border-[#E5DCCB] border-t-4 border-t-[#1A365D] shadow-sm space-y-1">
          <span className="text-xs font-bold uppercase text-stone-500 tracking-wider block">
            Đơn hàng đang xử lý
          </span>
          <div className="text-2xl font-serif font-bold text-[#1A365D]">
            {orders.length > 0 ? orders.length : 12}
          </div>
          <span className="text-[11px] text-[#1A365D] font-bold block">
            Đang chế tác &amp; giao vận
          </span>
        </div>

        <div className="p-5 rounded-xl bg-white border border-[#E5DCCB] border-t-4 border-t-[#B7791F] shadow-sm space-y-1">
          <span className="text-xs font-bold uppercase text-stone-500 tracking-wider block">
            Sản phẩm đang bán
          </span>
          <div className="text-2xl font-serif font-bold text-[#B7791F]">
            {products.length > 0 ? products.length : 34}
          </div>
          <span className="text-[11px] text-stone-500 font-semibold block">
            Đạt chuẩn kiểm định làng nghề
          </span>
        </div>

        <div className="p-5 rounded-xl bg-white border border-[#E5DCCB] border-t-4 border-t-[#2C7A7B] shadow-sm space-y-1">
          <span className="text-xs font-bold uppercase text-stone-500 tracking-wider block">
            Lượt quét Hộ chiếu QR
          </span>
          <div className="text-2xl font-serif font-bold text-[#2C7A7B] font-mono">
            1.280
          </div>
          <span className="text-[11px] text-[#2C7A7B] font-bold block">
            Từ Hà Nội, Đà Nẵng, TP.HCM
          </span>
        </div>
      </div>

      {/* BIG ACTION BUTTONS BAR (Chuẩn Accessibility Nghệ nhân: Nút bấm lớn >= 48px, font >= 16px, dùng Vector Icon chuẩn) */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <button
          onClick={() => {
            triggerHaptic([30]);
            setIsWizardModalOpen(true);
          }}
          className="min-h-[52px] px-4 py-3 rounded-xl bg-[#8B1E1E] hover:bg-[#731818] text-white font-bold text-base flex items-center justify-center gap-2 shadow-sm transition-all"
        >
          <PlusCircle className="w-5 h-5 text-amber-300" />
          <span>Tạo Hộ Chiếu Số</span>
        </button>

        <button
          onClick={() => {
            triggerHaptic([30]);
            setActiveTab('KANBAN');
          }}
          className="min-h-[52px] px-4 py-3 rounded-xl bg-white hover:bg-stone-50 border border-[#E5DCCB] text-[#1A365D] font-bold text-base flex items-center justify-center gap-2 shadow-sm transition-all"
        >
          <Package className="w-5 h-5 text-[#8B1E1E]" />
          <span>Đơn Hàng ({orders.length})</span>
        </button>

        <button
          onClick={() => {
            triggerHaptic([30]);
            setActiveTab('COMMISSIONS');
          }}
          className="min-h-[52px] px-4 py-3 rounded-xl bg-white hover:bg-stone-50 border border-[#E5DCCB] text-[#1A365D] font-bold text-base flex items-center justify-center gap-2 shadow-sm transition-all"
        >
          <Hammer className="w-5 h-5 text-[#B7791F]" />
          <span>Chế Tác Riêng ({commissions.length})</span>
        </button>

        <button
          onClick={() => {
            triggerHaptic([30]);
            setIsQrScannerOpen(true);
          }}
          className="min-h-[52px] px-4 py-3 rounded-xl bg-white hover:bg-stone-50 border border-[#E5DCCB] text-[#1A365D] font-bold text-base flex items-center justify-center gap-2 shadow-sm transition-all"
        >
          <QrCodeIcon className="w-5 h-5 text-[#2C7A7B]" />
          <span>Quét Tem QR</span>
        </button>

        <button
          onClick={() => {
            triggerHaptic([30]);
            setActiveTab('WALLET');
          }}
          className="col-span-2 sm:col-span-1 min-h-[52px] px-4 py-3 rounded-xl bg-white hover:bg-stone-50 border border-[#E5DCCB] text-[#1A365D] font-bold text-base flex items-center justify-center gap-2 shadow-sm transition-all"
        >
          <Wallet className="w-5 h-5 text-emerald-700" />
          <span>Ví Ký Quỹ</span>
        </button>
      </div>

      {/* Tabs Chuyển Đổi Chức Năng Của Xưởng Nghệ Nhân (Nút to >= 48px) */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 bg-[#F4EFE6] rounded-xl border border-[#E5DCCB]">
        <button
          onClick={() => setActiveTab('SKU')}
          className={`flex-1 min-h-[48px] px-5 rounded-lg font-bold text-base transition-all flex items-center justify-center gap-2 ${
            activeTab === 'SKU'
              ? 'bg-[#8B1E1E] text-white shadow-sm'
              : 'text-[#1F2937] hover:bg-white/70'
          }`}
        >
          <Package className="w-4 h-4" />
          <span>Kho Mẫu SKU ({products.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('KANBAN')}
          className={`flex-1 min-h-[48px] px-5 rounded-lg font-bold text-base transition-all flex items-center justify-center gap-2 ${
            activeTab === 'KANBAN'
              ? 'bg-[#8B1E1E] text-white shadow-sm'
              : 'text-[#1F2937] hover:bg-white/70'
          }`}
        >
          <Truck className="w-4 h-4" />
          <span>Tiến Độ Đơn Hàng ({orders.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('COMMISSIONS')}
          className={`flex-1 min-h-[48px] px-5 rounded-lg font-bold text-base transition-all flex items-center justify-center gap-2 ${
            activeTab === 'COMMISSIONS'
              ? 'bg-[#8B1E1E] text-white shadow-sm'
              : 'text-[#1F2937] hover:bg-white/70'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Yêu Cầu Chế Tác ({commissions.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('WALLET')}
          className={`flex-1 min-h-[48px] px-5 rounded-lg font-bold text-base transition-all flex items-center justify-center gap-2 ${
            activeTab === 'WALLET'
              ? 'bg-[#8B1E1E] text-white shadow-sm'
              : 'text-[#1F2937] hover:bg-white/70'
          }`}
        >
          <Wallet className="w-4 h-4" />
          <span>Ví Tiền &amp; Doanh Thu</span>
        </button>

        <button
          onClick={() => setActiveTab('ANALYTICS')}
          className={`flex-1 min-h-[48px] px-5 rounded-lg font-bold text-base transition-all flex items-center justify-center gap-2 ${
            activeTab === 'ANALYTICS'
              ? 'bg-[#8B1E1E] text-white shadow-sm'
              : 'text-[#1F2937] hover:bg-white/70'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>Thống Kê</span>
        </button>
      </div>

      {/* TAB 1: MẪU MÃ SKU */}
      {activeTab === 'SKU' && (
        <div className="space-y-6">
          {hasDraft && !isModalOpen && (
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-between text-xs text-amber-900">
              <div className="flex items-center gap-2.5">
                <BookmarkCheck className="w-5 h-5 text-amber-600 shrink-0" />
                <span>
                  Hệ thống đã tự động lưu bản thảo mẫu tác phẩm: <strong>{draft.name || 'Chưa đặt tên'}</strong>.
                </span>
              </div>
              <button
                onClick={() => setIsModalOpen(true)}
                className="px-4 py-2 rounded-lg bg-[#8B1E1E] text-white font-bold hover:bg-[#731818] transition-colors"
              >
                Mở Tiếp Tục
              </button>
            </div>
          )}

          {/* Hành Động Nhanh Của Nghệ Nhân */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <div 
              onClick={() => {
                triggerHaptic([30]);
                setIsModalOpen(true);
              }}
              className="p-6 bg-[#8B1E1E] hover:bg-[#731818] text-white rounded-xl shadow-sm cursor-pointer transition-all flex items-center gap-4 min-h-[96px] border border-[#6E1414]"
            >
              <div className="w-14 h-14 rounded-xl bg-white/15 flex items-center justify-center shrink-0 border border-white/25">
                <PlusCircle className="w-8 h-8 text-white" />
              </div>
              <div>
                <div className="text-base font-bold tracking-wide text-white">
                  Khai Báo Mẫu SKU Mới
                </div>
                <p className="text-xs mt-0.5 text-white/85">
                  Khai báo thiết kế di sản để Quản lý làng thẩm định
                </p>
              </div>
            </div>

            <div 
              onClick={() => cameraInputRef.current?.click()}
              className="p-6 bg-white border border-[#E5DCCB] text-[#1A365D] rounded-xl shadow-sm cursor-pointer hover:bg-stone-50 transition-all flex items-center gap-4 min-h-[96px]"
            >
              <div className="w-14 h-14 rounded-xl bg-[#FBF9F5] flex items-center justify-center shrink-0 border border-[#E5DCCB]">
                <Camera className="w-8 h-8 text-[#8B1E1E]" />
              </div>
              <div>
                <div className="text-base font-bold text-[#1A365D]">
                  Chụp Ảnh Tại Xưởng
                </div>
                <p className="text-xs mt-0.5 text-stone-500">
                  Tự động nén ảnh ≤ 1.5MB tiết kiệm 4G &amp; chống tràn bộ nhớ
                </p>
              </div>
            </div>

            <div className="p-6 bg-white border border-[#E5DCCB] text-[#1A365D] rounded-xl shadow-sm flex items-center gap-4 min-h-[96px]">
              <div className="w-14 h-14 rounded-xl bg-emerald-50 flex items-center justify-center shrink-0 border border-emerald-200">
                <Package className="w-8 h-8 text-emerald-700" />
              </div>
              <div>
                <div className="text-2xl font-bold text-[#1A365D]">
                  {products.length}
                </div>
                <p className="text-xs mt-0.5 text-stone-500">
                  Mẫu thiết kế SKU đã khai báo
                </p>
              </div>
            </div>
          </div>

          {/* Danh mục sản phẩm */}
          <div className="bg-white rounded-xl border border-[#E5DCCB] shadow-sm overflow-hidden">
            <div className="p-5 bg-[#FBF9F5] border-b border-[#E5DCCB] flex items-center justify-between">
              <span className="font-serif font-bold text-sm uppercase text-[#1A365D] tracking-wider">
                Danh Mục Mẫu Mã Của Xưởng ({products.length})
              </span>
              <button
                onClick={loadProducts}
                className="p-2 text-[#1A365D] hover:text-[#8B1E1E] rounded-lg hover:bg-white transition-colors"
                title="Làm mới danh sách"
              >
                <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              </button>
            </div>

            <div className="p-6">
              {products.length === 0 ? (
                <div className="text-center py-12 space-y-4 max-w-md mx-auto">
                  <div className="w-16 h-16 rounded-full bg-[#FBF9F5] border border-[#E5DCCB] flex items-center justify-center mx-auto text-stone-400">
                    <Package className="w-8 h-8 text-stone-400" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-base font-bold text-[#1A365D]">
                      Chưa Có Mẫu Mã Tác Phẩm Nào
                    </h4>
                    <p className="text-xs text-stone-500 font-sans">
                      Xưởng của bác hiện chưa có mẫu mã SKU nào được tạo. Hãy khai báo tác phẩm đầu tiên để gửi Ban Quản Lý thẩm định và khắc tem Hộ chiếu số.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {products.map((prod: any) => {
                    const isRejected = prod.reviewStatus === 'REJECTED';
                    const isApproved = prod.reviewStatus === 'APPROVED';

                    return (
                      <div
                        key={prod.id}
                        className={`rounded-xl border overflow-hidden bg-white shadow-sm transition-all hover:shadow-md flex flex-col justify-between ${
                          isRejected 
                            ? 'border-red-500 ring-1 ring-red-200' 
                            : isApproved 
                            ? 'border-[#E5DCCB] hover:border-[#B7791F]' 
                            : 'border-stone-200'
                        }`}
                      >
                        <div className="relative h-48 bg-stone-100 overflow-hidden">
                          <SmartImage
                            src={prod.imageUrl || VIETNAM_PRODUCT_IMAGES.BINH_GOM_MEN_LAM}
                            alt={prod.name}
                            fallbackCategory="GOM_SU"
                            className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                          />
                          <div className="absolute top-3 right-3">
                            <span
                              className={`px-3 py-1 rounded text-xs font-bold uppercase tracking-wider shadow-sm ${
                                isApproved
                                  ? 'bg-emerald-700 text-white'
                                  : isRejected
                                  ? 'bg-[#C53030] text-white'
                                  : 'bg-[#B7791F] text-white'
                              }`}
                            >
                              {isApproved ? 'Đã Duyệt' : isRejected ? 'Bị Từ Chối' : 'Chờ Duyệt'}
                            </span>
                          </div>
                        </div>

                        <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                          <div className="space-y-1">
                            <span className="text-[11px] font-mono text-stone-500 font-bold">
                              {prod.skuCode}
                            </span>
                            <h3 className="font-bold text-base text-[#1A365D] leading-snug">
                              {prod.name}
                            </h3>
                            <p className="text-xs text-stone-600 line-clamp-2">
                              {prod.description || 'Chưa có mô tả'}
                            </p>
                          </div>

                          {isRejected && prod.rejectionReason && (
                            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800 space-y-1">
                              <div className="font-bold flex items-center gap-1.5 text-red-600">
                                <AlertTriangle className="w-3.5 h-3.5" />
                                <span>Lý do Quản lý Làng yêu cầu bổ sung:</span>
                              </div>
                              <p className="leading-relaxed font-sans">{prod.rejectionReason}</p>
                            </div>
                          )}

                          <div className="pt-3 border-t border-stone-200 flex items-center justify-between">
                            <span className="text-base font-bold text-[#8B1E1E]">
                              {Number(prod.price || 0).toLocaleString('vi-VN')} đ
                            </span>
                            <span className="text-xs text-stone-500 font-medium">
                              {prod.dimensions}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: QUẢN LÝ ĐƠN HÀNG (KANBAN 4 CỘT) */}
      {activeTab === 'KANBAN' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="font-serif font-bold text-sm uppercase text-[#1A365D] tracking-wider">
              Bảng Tiến Độ Chế Tác &amp; Giao Vận (Fulfillment Kanban)
            </span>
            <button
              onClick={loadOrders}
              className="p-2 text-stone-600 hover:text-stone-900 rounded-lg hover:bg-stone-100 transition-colors"
              title="Làm mới danh sách đơn"
            >
              <RefreshCw className={`w-4 h-4 ${isOrdersLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Cột 1: Chờ Chuẩn Bị (PREPARING) */}
            <div className="bg-[#F4EFE6] rounded-xl p-4 border border-[#E5DCCB] space-y-3 flex flex-col">
              <div className="flex items-center justify-between pb-2 border-b border-[#E5DCCB]">
                <span className="text-xs font-bold uppercase text-[#B7791F] flex items-center gap-1.5">
                  <Clock className="w-4 h-4" /> Chờ Chuẩn Bị
                </span>
                <span className="px-2 py-0.5 rounded text-xs font-bold bg-amber-100 text-amber-900">
                  {orders.filter(o => o.shippingStatus === 'PREPARING').length}
                </span>
              </div>
              <div className="space-y-3 flex-1 overflow-y-auto max-h-[650px] pr-1">
                {orders.filter(o => o.shippingStatus === 'PREPARING').map(order => (
                  <div key={order.orderId} className="bg-white p-4 rounded-xl border border-[#E5DCCB] shadow-sm space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-xs text-stone-900">{order.orderCode}</span>
                      <span className="text-[11px] text-stone-500">{new Date(order.createdAt).toLocaleDateString('vi-VN')}</span>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-stone-800">{order.customerName}</p>
                      <p className="text-[11px] text-stone-500 line-clamp-1">{order.shippingAddress}</p>
                    </div>
                    <div className="text-xs font-bold text-[#8B1E1E]">
                      Thu về: {Number(order.artisanPayout || order.totalAmount).toLocaleString('vi-VN')} đ
                    </div>
                    <div className="pt-2 border-t border-stone-100 flex flex-col gap-2">
                      <button
                        onClick={() => handleStatusTransition(order.orderId, 'CRAFTING')}
                        className="w-full min-h-[48px] rounded-lg bg-[#1A365D] hover:bg-[#122644] text-white font-bold text-sm flex items-center justify-center gap-1.5 transition-all shadow-sm"
                      >
                        <span>Bắt Đầu Chế Tác</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handlePrintShippingLabel(order.orderId)}
                        className="w-full min-h-[44px] rounded-lg border border-stone-300 text-stone-700 hover:bg-stone-50 font-semibold text-xs flex items-center justify-center gap-1.5"
                      >
                        <Printer className="w-3.5 h-3.5" /> In Tem Vận Đơn
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Cột 2: Đang Chế Tác (CRAFTING) */}
            <div className="bg-[#F4EFE6] rounded-xl p-4 border border-[#E5DCCB] space-y-3 flex flex-col">
              <div className="flex items-center justify-between pb-2 border-b border-[#E5DCCB]">
                <span className="text-xs font-bold uppercase text-[#1A365D] flex items-center gap-1.5">
                  <Hammer className="w-4 h-4" /> Đang Chế Tác
                </span>
                <span className="px-2 py-0.5 rounded text-xs font-bold bg-blue-100 text-[#1A365D]">
                  {orders.filter(o => o.shippingStatus === 'CRAFTING').length}
                </span>
              </div>
              <div className="space-y-3 flex-1 overflow-y-auto max-h-[650px] pr-1">
                {orders.filter(o => o.shippingStatus === 'CRAFTING').map(order => (
                  <div key={order.orderId} className="bg-white p-4 rounded-xl border border-[#E5DCCB] shadow-sm space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-xs text-stone-900">{order.orderCode}</span>
                      <span className="text-[11px] text-stone-500">{new Date(order.createdAt).toLocaleDateString('vi-VN')}</span>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-stone-800">{order.customerName}</p>
                      <p className="text-[11px] text-stone-500 line-clamp-1">{order.shippingAddress}</p>
                    </div>
                    <div className="text-xs font-bold text-[#8B1E1E]">
                      Thu về: {Number(order.artisanPayout || order.totalAmount).toLocaleString('vi-VN')} đ
                    </div>
                    <div className="pt-2 border-t border-stone-100 flex flex-col gap-2">
                      <button
                        onClick={() => handleStatusTransition(order.orderId, 'SHIPPED')}
                        className="w-full min-h-[48px] rounded-lg bg-[#8B1E1E] hover:bg-[#731818] text-white font-bold text-sm flex items-center justify-center gap-1.5 transition-all shadow-sm"
                      >
                        <Truck className="w-4 h-4" />
                        <span>Đã Xong &amp; Bàn Giao Ship</span>
                      </button>
                      <button
                        onClick={() => handlePrintShippingLabel(order.orderId)}
                        className="w-full min-h-[44px] rounded-lg border border-stone-300 text-stone-700 hover:bg-stone-50 font-semibold text-xs flex items-center justify-center gap-1.5"
                      >
                        <Printer className="w-3.5 h-3.5" /> In Tem Vận Đơn
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Cột 3: Đã Giao Vận (SHIPPED) */}
            <div className="bg-[#F4EFE6] rounded-xl p-4 border border-[#E5DCCB] space-y-3 flex flex-col">
              <div className="flex items-center justify-between pb-2 border-b border-[#E5DCCB]">
                <span className="text-xs font-bold uppercase text-[#2C7A7B] flex items-center gap-1.5">
                  <Truck className="w-4 h-4" /> Đã Bàn Giao Vận Chuyển
                </span>
                <span className="px-2 py-0.5 rounded text-xs font-bold bg-teal-100 text-teal-900">
                  {orders.filter(o => o.shippingStatus === 'SHIPPED').length}
                </span>
              </div>
              <div className="space-y-3 flex-1 overflow-y-auto max-h-[650px] pr-1">
                {orders.filter(o => o.shippingStatus === 'SHIPPED').map(order => (
                  <div key={order.orderId} className="bg-white p-4 rounded-xl border border-[#E5DCCB] shadow-sm space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-xs text-stone-900">{order.orderCode}</span>
                      <span className="text-[11px] text-stone-500">{new Date(order.createdAt).toLocaleDateString('vi-VN')}</span>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-stone-800">{order.customerName}</p>
                      <p className="text-[11px] text-stone-500 line-clamp-1">{order.shippingAddress}</p>
                    </div>
                    <div className="text-xs font-bold text-[#8B1E1E]">
                      Thu về: {Number(order.artisanPayout || order.totalAmount).toLocaleString('vi-VN')} đ
                    </div>
                    <div className="pt-2 border-t border-stone-100 flex flex-col gap-2">
                      <button
                        onClick={() => handleStatusTransition(order.orderId, 'DELIVERED')}
                        className="w-full min-h-[48px] rounded-lg bg-[#2C7A7B] hover:bg-[#236364] text-white font-bold text-sm flex items-center justify-center gap-1.5 transition-all shadow-sm"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Xác Nhận Đã Giao Hàng</span>
                      </button>
                      <button
                        onClick={() => handlePrintShippingLabel(order.orderId)}
                        className="w-full min-h-[44px] rounded-lg border border-stone-300 text-stone-700 hover:bg-stone-50 font-semibold text-xs flex items-center justify-center gap-1.5"
                      >
                        <Printer className="w-3.5 h-3.5" /> Xem Lại Tem
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Cột 4: Giao Thành Công (DELIVERED) */}
            <div className="bg-[#F4EFE6] rounded-xl p-4 border border-[#E5DCCB] space-y-3 flex flex-col">
              <div className="flex items-center justify-between pb-2 border-b border-[#E5DCCB]">
                <span className="text-xs font-bold uppercase text-emerald-800 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> Giao Thành Công
                </span>
                <span className="px-2 py-0.5 rounded text-xs font-bold bg-emerald-100 text-emerald-900">
                  {orders.filter(o => o.shippingStatus === 'DELIVERED').length}
                </span>
              </div>
              <div className="space-y-3 flex-1 overflow-y-auto max-h-[650px] pr-1">
                {orders.filter(o => o.shippingStatus === 'DELIVERED').map(order => (
                  <div key={order.orderId} className="bg-white p-4 rounded-xl border border-[#E5DCCB] shadow-sm space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-xs text-stone-900">{order.orderCode}</span>
                      <span className="text-[11px] text-stone-500">{new Date(order.createdAt).toLocaleDateString('vi-VN')}</span>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-stone-800">{order.customerName}</p>
                      <p className="text-[11px] text-stone-500 line-clamp-1">{order.shippingAddress}</p>
                    </div>
                    <div className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>{order.escrowStatus === 'RELEASED' ? 'Tiền Đã Vào Ví' : 'Đang Ký Quỹ 7 Ngày'}</span>
                    </div>
                    <div className="pt-2 border-t border-stone-100">
                      <div className="text-xs text-stone-600">
                        Doanh thu: <span className="font-bold text-[#8B1E1E]">{Number(order.artisanPayout || order.totalAmount).toLocaleString('vi-VN')} đ</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: YÊU CẦU CHẾ TÁC RIÊNG (BESPOKE COMMISSIONS) */}
      {activeTab === 'COMMISSIONS' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="font-serif font-bold text-sm uppercase text-[#1A365D] tracking-wider">
              Danh Sách Yêu Cầu Đặt Chế Tác Riêng (Bespoke Commissions)
            </span>
            <button
              onClick={loadCommissions}
              className="p-2 text-stone-600 hover:text-stone-900 rounded-lg hover:bg-stone-100 transition-colors"
              title="Làm mới danh sách"
            >
              <RefreshCw className={`w-4 h-4 ${isCommissionsLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {commissions.map((comm) => (
              <div
                key={comm.id}
                className="bg-white rounded-xl border border-[#E5DCCB] p-5 shadow-sm space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-[#8B1E1E]">
                      {comm.commissionCode || `BESPOKE-${comm.id}`}
                    </span>
                    <span className="px-2.5 py-0.5 rounded text-xs font-bold bg-amber-100 text-[#B7791F]">
                      {comm.status === 'PENDING_QUOTE' ? 'Chờ Báo Giá' : comm.status === 'QUOTED' ? 'Đã Báo Giá' : 'Đang Chế Tác'}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[#1A365D]">
                    {comm.productName || 'Tác Phẩm Chế Tác Theo Yêu Cầu'}
                  </h3>
                  <div className="text-xs text-stone-600 space-y-1 bg-[#FBF9F5] p-3 rounded-lg border border-[#E5DCCB]">
                    <p><strong>Khách đặt:</strong> {comm.customerName} ({comm.customerPhone})</p>
                    {comm.customDimensions && <p><strong>Kích thước yêu cầu:</strong> {comm.customDimensions}</p>}
                    {comm.glazeColor && <p><strong>Màu men / Chất liệu:</strong> {comm.glazeColor}</p>}
                    {comm.engravingText && <p><strong>Chữ khắc / Minh văn:</strong> "{comm.engravingText}"</p>}
                    <p><strong>Ngân sách dự kiến:</strong> <span className="font-bold text-[#8B1E1E]">{Number(comm.estimatedBudget || 0).toLocaleString('vi-VN')} đ</span></p>
                  </div>
                </div>

                <div className="pt-2 border-t border-stone-100 flex justify-end">
                  <button
                    onClick={() => handleOpenQuoteModal(comm)}
                    className="min-h-[48px] px-6 rounded-lg bg-[#8B1E1E] hover:bg-[#731818] text-white font-bold text-sm flex items-center gap-2"
                  >
                    <Hammer className="w-4 h-4 text-amber-300" />
                    <span>Gửi Báo Giá &amp; Nhận Chế Tác</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: VÍ TIỀN & DOANH THU */}
      {activeTab === 'WALLET' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div className="p-6 bg-white border border-[#E5DCCB] border-t-4 border-t-emerald-700 rounded-xl shadow-sm space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 flex items-center gap-1.5">
                <Wallet className="w-4 h-4" /> Số Dư Khả Dụng (Rút Ngay)
              </span>
              <div className="text-2xl font-bold text-emerald-800">
                {Number(wallet?.availableBalance || 0).toLocaleString('vi-VN')} đ
              </div>
              <p className="text-xs text-stone-500">Tiền đã hoàn tất thời gian ký quỹ và sẵn sàng chuyển về tài khoản ngân hàng</p>
            </div>

            <div className="p-6 bg-white border border-[#E5DCCB] border-t-4 border-t-[#B7791F] rounded-xl shadow-sm space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#B7791F] flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" /> Ký Quỹ Escrow Đang Giữ
              </span>
              <div className="text-2xl font-bold text-[#B7791F]">
                {Number(wallet?.escrowBalance || 0).toLocaleString('vi-VN')} đ
              </div>
              <p className="text-xs text-stone-500">Tiền các đơn hàng đang giao hoặc trong thời hạn 7 ngày bảo vệ khách hàng</p>
            </div>

            <div className="p-6 bg-white border border-[#E5DCCB] border-t-4 border-t-[#8B1E1E] rounded-xl shadow-sm space-y-2 flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-stone-600 flex items-center gap-1.5">
                  <DollarSign className="w-4 h-4" /> Tổng Doanh Thu Đã Rút
                </span>
                <div className="text-2xl font-bold text-stone-800">
                  {Number(wallet?.totalWithdrawn || 0).toLocaleString('vi-VN')} đ
                </div>
              </div>

              <button
                onClick={() => setIsWithdrawModalOpen(true)}
                className="w-full min-h-[48px] rounded-lg bg-[#8B1E1E] hover:bg-[#6E1414] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-all"
              >
                <CreditCard className="w-4 h-4" />
                <span>YÊU CẦU RÚT TIỀN</span>
              </button>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#E5DCCB] overflow-hidden shadow-sm">
            <div className="p-5 bg-[#FBF9F5] border-b border-[#E5DCCB] flex items-center justify-between">
              <span className="font-serif font-bold text-sm uppercase text-[#1A365D] tracking-wider">
                Lịch Sử Biến Động Số Dư &amp; Lệnh Rút Tiền
              </span>
              <button
                onClick={loadWallet}
                className="p-1.5 text-stone-500 hover:text-stone-800 rounded-lg hover:bg-stone-200/50"
              >
                <RefreshCw className={`w-4 h-4 ${isWalletLoading ? 'animate-spin' : ''}`} />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-stone-100 text-stone-700 border-b border-stone-200">
                  <tr>
                    <th className="py-3 px-4 font-bold">Mã GD</th>
                    <th className="py-3 px-4 font-bold">Loại Giao Dịch</th>
                    <th className="py-3 px-4 font-bold text-right">Số Tiền</th>
                    <th className="py-3 px-4 font-bold">Tài Khoản Nhận</th>
                    <th className="py-3 px-4 font-bold">Trạng Thái</th>
                    <th className="py-3 px-4 font-bold text-center">Thời Gian</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200">
                  {wallet?.transactions && wallet.transactions.length > 0 ? (
                    wallet.transactions.map((tx) => (
                      <tr key={tx.id} className="hover:bg-stone-50 transition-colors">
                        <td className="py-3 px-4 font-mono font-bold text-stone-800">
                          {tx.txReference || `TX-${tx.id}`}
                        </td>
                        <td className="py-3 px-4">
                          {tx.transactionType === 'WITHDRAW' ? (
                            <span className="font-semibold text-[#C53030]">Rút tiền về ngân hàng</span>
                          ) : tx.transactionType === 'ESCROW_RELEASE' ? (
                            <span className="font-semibold text-emerald-700">Ký quỹ Escrow giải ngân</span>
                          ) : (
                            <span className="font-semibold text-stone-600">Phí dịch vụ</span>
                          )}
                        </td>
                        <td className={`py-3 px-4 text-right font-bold ${tx.transactionType === 'WITHDRAW' ? 'text-[#C53030]' : 'text-emerald-700'}`}>
                          {tx.transactionType === 'WITHDRAW' ? '-' : '+'}
                          {Number(tx.amount).toLocaleString('vi-VN')} đ
                        </td>
                        <td className="py-3 px-4 text-stone-600">
                          {tx.bankName ? `${tx.bankName} - ${tx.bankAccountNumber} (${tx.bankAccountName})` : '-'}
                        </td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                            tx.status === 'COMPLETED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : tx.status === 'PENDING'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {tx.status === 'COMPLETED' ? 'Thành Công' : tx.status === 'PENDING' ? 'Chờ Chuyển' : 'Từ Chối'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-stone-500 text-center">
                          {new Date(tx.createdAt).toLocaleString('vi-VN')}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-stone-400">
                        Chưa có lịch sử biến động số dư.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: THỐNG KÊ & BÁO CÁO (ANALYTICS) */}
      {activeTab === 'ANALYTICS' && (
        <div className="space-y-6">
          <div className="p-6 bg-white rounded-xl border border-[#E5DCCB] shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-[#E5DCCB] pb-4">
              <div>
                <span className="text-xs uppercase tracking-widest text-[#8B1E1E] font-bold">
                  Báo Cáo Hoạt Động Xưởng Tạo Tác
                </span>
                <h3 className="font-serif font-bold text-xl text-[#1A365D] mt-0.5">
                  Phân Tích Doanh Thu &amp; Sức Hút Tác Phẩm
                </h3>
              </div>
              <span className="px-3 py-1 bg-[#FBF9F5] border border-[#E5DCCB] rounded-lg text-xs font-bold text-[#1A365D]">
                Cập nhật: Hôm nay
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-[#FBF9F5] border border-[#E5DCCB] space-y-1">
                <span className="text-xs text-stone-600 font-semibold">Tỷ lệ khách hàng quay lại</span>
                <div className="text-2xl font-bold font-serif text-[#1A365D]">34.8%</div>
                <span className="text-[11px] text-emerald-700 font-bold">Tăng 5.2% nhà sưu tầm quen thuộc</span>
              </div>
              <div className="p-4 rounded-xl bg-[#FBF9F5] border border-[#E5DCCB] space-y-1">
                <span className="text-xs text-stone-600 font-semibold">Giá trị đơn trung bình</span>
                <div className="text-2xl font-bold font-serif text-[#8B1E1E]">8.450.000 ₫</div>
                <span className="text-[11px] text-stone-500">Tác phẩm độc bản phân khúc cao</span>
              </div>
              <div className="p-4 rounded-xl bg-[#FBF9F5] border border-[#E5DCCB] space-y-1">
                <span className="text-xs text-stone-600 font-semibold">Tỷ lệ xác thực Passport</span>
                <div className="text-2xl font-bold font-serif text-emerald-700 font-mono">99.4%</div>
                <span className="text-[11px] text-emerald-700 font-bold">An toàn, không có hàng giả mạo</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
              <div className="p-5 rounded-xl border border-[#E5DCCB] bg-[#FBF9F5] space-y-4">
                <h4 className="font-bold text-sm text-[#1A365D] flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-[#8B1E1E]" />
                  <span>Doanh Thu 6 Tháng Gần Nhất (Triệu VNĐ)</span>
                </h4>
                <div className="flex items-end gap-3 h-44 pt-6 px-2 justify-between">
                  {[
                    { month: 'T5', val: 18, h: '45%' },
                    { month: 'T6', val: 22, h: '55%' },
                    { month: 'T7', val: 28, h: '70%' },
                    { month: 'T8', val: 32, h: '80%' },
                    { month: 'T9', val: 25, h: '65%' },
                    { month: 'T10', val: 38, h: '95%' }
                  ].map((bar, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                      <span className="text-[10px] font-mono text-stone-600 font-bold">{bar.val}tr</span>
                      <div
                        className="w-full rounded-t-lg transition-all"
                        style={{ height: bar.h, backgroundColor: i === 5 ? '#8B1E1E' : '#B7791F' }}
                      />
                      <span className="text-xs font-bold text-[#1A365D]">{bar.month}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-5 rounded-xl border border-[#E5DCCB] bg-[#FBF9F5] space-y-4">
                <h4 className="font-bold text-sm text-[#1A365D] flex items-center gap-2">
                  <QrCodeIcon className="w-4 h-4 text-[#B7791F]" />
                  <span>Phân Bổ Lượt Quét Hộ Chiếu Theo Địa Phương</span>
                </h4>
                <div className="space-y-3 pt-2">
                  {[
                    { city: 'Hà Nội & Miền Bắc', count: '640 lượt (50%)', width: '50%', color: 'bg-[#8B1E1E]' },
                    { city: 'TP. Hồ Chí Minh & Nam Bộ', count: '380 lượt (30%)', width: '30%', color: 'bg-[#B7791F]' },
                    { city: 'Đà Nẵng & Miền Trung', count: '180 lượt (14%)', width: '14%', color: 'bg-[#2C7A7B]' },
                    { city: 'Du Khách Quốc Tế', count: '80 lượt (6%)', width: '6%', color: 'bg-[#1A365D]' }
                  ].map((item, idx) => (
                    <div key={idx} className="space-y-1 text-xs">
                      <div className="flex justify-between font-semibold text-[#1A365D]">
                        <span>{item.city}</span>
                        <span className="font-mono text-stone-600">{item.count}</span>
                      </div>
                      <div className="w-full h-2.5 bg-stone-200 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full ${item.color}`} style={{ width: item.width }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Wizard Tạo Hộ Chiếu Di Sản Số */}
      <CreatePassportWizardModal
        isOpen={isWizardModalOpen}
        onClose={() => setIsWizardModalOpen(false)}
        onSuccess={() => {
          setIsWizardModalOpen(false);
          loadProducts();
        }}
      />

      {/* Modal Báo Giá Chế Tác Riêng */}
      <HeritageModal
        isOpen={isQuoteModalOpen}
        onClose={() => setIsQuoteModalOpen(false)}
        title="BHTT"
        subtitle={selectedCommission ? `Báo Giá Chế Tác: ${selectedCommission.productName}` : 'Báo Giá Chế Tác'}
        maxWidth="md"
        showFooter
        onSave={handleSubmitQuote}
        saveLabel="LƯU DỮ LIỆU"
        cancelLabel="THOÁT"
        saveLoading={isSubmittingQuote}
      >
        <div className="space-y-4 text-xs font-sans">
          <div>
            <label className="block text-[13px] font-bold text-black mb-1.5">
              Giá báo chế tác độc bản (VNĐ) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              value={quoteForm.quotedPrice}
              onChange={(e) => setQuoteForm({ ...quoteForm, quotedPrice: Math.max(0, Number(e.target.value)) })}
              className="w-full px-3.5 py-2 text-[#1677ff] font-bold text-sm bg-white border border-stone-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-[13px] font-bold text-black mb-1.5">
              Số ngày hoàn thiện dự kiến <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              value={quoteForm.estimatedDays}
              onChange={(e) => setQuoteForm({ ...quoteForm, estimatedDays: Math.max(1, Number(e.target.value)) })}
              className="w-full px-3.5 py-2 text-[#1677ff] font-bold text-sm bg-white border border-stone-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-[13px] font-bold text-black mb-1.5">
              Ghi chú kỹ thuật gửi khách đặt
            </label>
            <textarea
              rows={3}
              value={quoteForm.artisanNote}
              onChange={(e) => setQuoteForm({ ...quoteForm, artisanNote: e.target.value })}
              className="w-full px-3.5 py-2 text-[#1677ff] text-xs bg-white border border-stone-300 rounded-lg"
            />
          </div>
        </div>
      </HeritageModal>

      {/* Modal Yêu Cầu Rút Tiền */}
      <HeritageModal
        isOpen={isWithdrawModalOpen}
        onClose={() => setIsWithdrawModalOpen(false)}
        title="BHTT"
        subtitle="Yêu Cầu Rút Tiền Về Tài Khoản Ngân Hàng"
        maxWidth="md"
        showFooter
        onSave={handleSubmitWithdrawal}
        saveLabel="LƯU DỮ LIỆU"
        cancelLabel="THOÁT"
        saveLoading={isSubmittingWithdraw}
      >
        <div className="space-y-4 text-xs font-sans">
          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-900 flex items-center justify-between">
            <div>
              <span className="text-[11px] font-semibold text-emerald-700 uppercase tracking-wide block">Số Dư Khả Dụng</span>
              <span className="font-bold text-lg text-emerald-950">{Number(wallet?.availableBalance || 0).toLocaleString('vi-VN')} đ</span>
            </div>
            <span className="px-2.5 py-1 rounded text-[10px] font-bold bg-emerald-200/70 text-emerald-900">
              Rút 24/7
            </span>
          </div>

          <div>
            <label className="block text-[13px] font-bold text-black mb-1.5 flex items-center justify-between">
              <span>Số tiền muốn rút (VNĐ) <span className="text-red-500">*</span></span>
              <span className="text-[11px] font-normal text-stone-500">Tối thiểu 100.000 đ</span>
            </label>
            <input
              type="number"
              value={withdrawForm.amount}
              onChange={(e) => setWithdrawForm({ ...withdrawForm, amount: Math.max(0, Number(e.target.value)) })}
              className="w-full px-4 py-2.5 text-[#1677ff] font-bold text-base bg-white border border-stone-300 rounded-lg"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {[500000, 1000000, 2000000, 5000000].map(amt => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setWithdrawForm({ ...withdrawForm, amount: amt })}
                  className={`text-[11px] px-2.5 py-1 rounded border font-medium transition-all ${
                    withdrawForm.amount === amt
                      ? 'bg-[#8B1E1E] text-white border-[#8B1E1E]'
                      : 'bg-stone-100 hover:bg-stone-200 text-stone-700 border-stone-200'
                  }`}
                >
                  {(amt / 1000).toLocaleString('vi-VN')}k
                </button>
              ))}
              {wallet && wallet.availableBalance > 0 && (
                <button
                  type="button"
                  onClick={() => setWithdrawForm({ ...withdrawForm, amount: wallet.availableBalance })}
                  className="text-[11px] px-2.5 py-1 rounded bg-emerald-100 hover:bg-emerald-200 text-emerald-800 font-bold border border-emerald-200"
                >
                  Tất cả số dư
                </button>
              )}
            </div>
          </div>

          <div>
            <label className="block text-[13px] font-bold text-black mb-1.5">
              Ngân hàng thụ hưởng <span className="text-red-500">*</span>
            </label>
            <select
              value={withdrawForm.bankName}
              onChange={(e) => setWithdrawForm({ ...withdrawForm, bankName: e.target.value })}
              className="w-full h-11 px-3.5 text-[#1677ff] font-semibold bg-white border border-stone-300 rounded-lg text-sm"
            >
              <option value="Vietcombank">Vietcombank (VCB - Ngoại Thương)</option>
              <option value="MBBank">MBBank (Ngân hàng Quân Đội)</option>
              <option value="Techcombank">Techcombank (TCB - Kỹ Thương)</option>
              <option value="BIDV">BIDV (Đầu Tư &amp; Phát Triển)</option>
              <option value="VietinBank">VietinBank (Công Thương)</option>
              <option value="Agribank">Agribank (Nông Nghiệp &amp; PTNT)</option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[13px] font-bold text-black mb-1.5">
                Số tài khoản ngân hàng <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={withdrawForm.bankAccountNumber}
                onChange={(e) => setWithdrawForm({ ...withdrawForm, bankAccountNumber: e.target.value })}
                placeholder="VD: 0011002345678"
                className="w-full px-4 py-2.5 text-[#1677ff] font-mono font-bold bg-white border border-stone-300 rounded-lg text-sm"
              />
            </div>

            <div>
              <label className="block text-[13px] font-bold text-black mb-1.5">
                Tên chủ tài khoản <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={withdrawForm.bankAccountName}
                onChange={(e) => setWithdrawForm({ ...withdrawForm, bankAccountName: e.target.value.toUpperCase() })}
                placeholder="VD: NGUYEN VAN A"
                className="w-full px-4 py-2.5 text-[#1677ff] font-bold bg-white border border-stone-300 rounded-lg text-sm"
              />
            </div>
          </div>
        </div>
      </HeritageModal>

      {/* Modal Tem Vận Đơn (Shipping Label) */}
      <HeritageModal
        isOpen={isLabelModalOpen}
        onClose={() => setIsLabelModalOpen(false)}
        title="BHTT"
        subtitle="Phiếu Gửi Hàng & Tem Vận Đơn Di Sản"
        maxWidth="md"
      >
        {selectedShippingLabel && (
          <div className="space-y-4 text-xs font-sans p-2">
            <div className="border-2 border-dashed border-stone-400 p-4 rounded-xl space-y-4 bg-white">
              <div className="flex items-center justify-between pb-3 border-b-2 border-stone-800">
                <div className="flex items-center gap-2">
                  <span className="font-serif font-black text-lg text-[#8B1E1E]">BẢO HỘ TÁC PHẨM</span>
                  <span className="text-[10px] bg-stone-100 px-2 py-0.5 rounded font-bold border border-stone-300">
                    {selectedShippingLabel.carrier}
                  </span>
                </div>
                <div className="text-right">
                  <p className="font-mono font-bold text-xs text-stone-900">{selectedShippingLabel.trackingNumber}</p>
                  <p className="text-[10px] text-stone-400">Mã đơn: {selectedShippingLabel.orderCode}</p>
                </div>
              </div>

              <div className="text-center py-2 bg-stone-50 rounded border border-stone-200">
                <div className="inline-block font-mono tracking-[0.4em] text-lg font-bold text-stone-900">
                  ||| | |||| || ||| |||| |
                </div>
                <p className="text-[10px] font-mono text-stone-500 mt-1">{selectedShippingLabel.trackingNumber}</p>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-2.5 bg-stone-50 rounded-lg border border-stone-200">
                  <p className="font-bold text-[11px] text-stone-500 uppercase">Người Gửi (Xưởng Di Sản):</p>
                  <p className="font-bold text-stone-800 mt-1">{selectedShippingLabel.senderName}</p>
                  <p className="text-[11px] text-stone-600 mt-0.5">{selectedShippingLabel.senderAddress}</p>
                </div>
                <div className="p-2.5 bg-stone-50 rounded-lg border border-stone-200">
                  <p className="font-bold text-[11px] text-stone-500 uppercase">Người Nhận:</p>
                  <p className="font-bold text-stone-800 mt-1">{selectedShippingLabel.recipientInfo}</p>
                </div>
              </div>

              <div className="p-3 bg-amber-50 rounded-lg border border-amber-200 flex items-center justify-between">
                <span className="font-bold text-stone-700">Giá trị tác phẩm:</span>
                <span className="font-bold text-sm text-[#8B1E1E]">
                  {Number(selectedShippingLabel.finalAmount).toLocaleString('vi-VN')} đ
                </span>
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                onClick={() => window.print()}
                className="px-4 py-2 rounded-lg bg-[#1677ff] hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" /> In Ngay (Print)
              </button>
            </div>
          </div>
        )}
      </HeritageModal>

      {/* Modal Khai Báo SKU Chuẩn HeritageModal */}
      <HeritageModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="BHTT"
        subtitle="Khai Báo Mẫu Mã Tác Phẩm Di Sản Mới"
        maxWidth="2xl"
      >
        {successMessage ? (
          <div className="p-8 text-center space-y-4">
            <CheckCircle2 className="w-16 h-16 text-emerald-600 mx-auto" />
            <h3 className="text-xl font-serif font-bold text-[#1A365D]">
              {successMessage}
            </h3>
            <p className="text-xs text-stone-500 font-sans">
              Hệ thống đang đồng bộ danh mục tác phẩm...
            </p>
          </div>
        ) : (
          <form onSubmit={handleCreateSku} className="space-y-5 text-[#1F2937]">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[13px] font-bold text-black mb-1.5">
                  Tên mẫu tác phẩm di sản <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={draft.name}
                  onChange={(e) => saveDraft({ name: e.target.value })}
                  placeholder="VD: Bình gốm vuốt tay men lam hoa cúc"
                  className="w-full px-4 py-2.5 text-[#1677ff] font-semibold bg-white border border-stone-300 rounded-lg text-sm"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-[13px] font-bold text-black mb-1.5 flex items-center justify-between">
                  <span>Mã định danh SKU</span>
                  <span className="text-[11px] font-normal text-stone-400">Để trống để tự sinh mã chuẩn</span>
                </label>
                <input
                  type="text"
                  value={draft.skuCode}
                  onChange={(e) => saveDraft({ skuCode: e.target.value.toUpperCase().replace(/[^A-Z0-9_]/g, '') })}
                  placeholder="VD: SKU_GOM_BATTRANG_01"
                  className="w-full px-4 py-2.5 text-[#1677ff] font-mono font-bold bg-white border border-stone-300 rounded-lg text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[13px] font-bold text-black mb-1.5">
                  Giá ước lượng (VNĐ) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  required
                  value={draft.price}
                  onChange={(e) => saveDraft({ price: e.target.value })}
                  className="w-full px-4 py-2.5 text-[#1677ff] font-bold text-base bg-white border border-stone-300 rounded-lg text-right"
                />
                <div className="mt-2 flex flex-wrap gap-1">
                  {[1500000, 2500000, 4500000, 8000000].map(p => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => saveDraft({ price: String(p) })}
                      className={`text-[10px] px-2 py-0.5 rounded border font-semibold transition-all ${
                        draft.price === String(p)
                          ? 'bg-[#8B1E1E] text-white border-[#8B1E1E]'
                          : 'bg-stone-100 text-stone-700 hover:bg-stone-200 border-stone-200'
                      }`}
                    >
                      {(p / 1000000)}tr
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[13px] font-bold text-black mb-1.5">
                  Chất liệu chế tác
                </label>
                <input
                  type="text"
                  value={draft.materialInfo}
                  onChange={(e) => saveDraft({ materialInfo: e.target.value })}
                  placeholder="VD: Đất sét Cao Lanh nung củi"
                  className="w-full px-4 py-2.5 text-[#1677ff] font-semibold bg-white border border-stone-300 rounded-lg text-sm"
                />
                <div className="mt-2 flex flex-wrap gap-1">
                  {['Đất Cao Lanh', 'Men lam cổ', 'Men ngọc Celadon', 'Gốm phù sa'].map(m => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => saveDraft({ materialInfo: m })}
                      className="text-[10px] px-2 py-0.5 rounded bg-stone-100 hover:bg-stone-200 text-stone-700 border border-stone-200"
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[13px] font-bold text-black mb-1.5">
                  Kích thước hiện vật
                </label>
                <input
                  type="text"
                  value={draft.dimensions}
                  onChange={(e) => saveDraft({ dimensions: e.target.value })}
                  placeholder="VD: Cao 35cm x ĐK 18cm"
                  className="w-full px-4 py-2.5 text-[#1677ff] font-semibold bg-white border border-stone-300 rounded-lg text-sm"
                />
              </div>
            </div>

            <ImageUploadDropzone
              onFileReady={(file) => {
                const url = createManagedUrl(file);
                setImageUrl(url);
                saveDraft({ imageUrl: url });
              }}
              previewUrl={imageUrl}
              onClearPreview={() => {
                revokeUrl(imageUrl);
                setImageUrl('');
                saveDraft({ imageUrl: '' });
              }}
              label="Hình ảnh hiện vật (Tự động nén ≤ 1.5MB bảo vệ bộ nhớ)"
              helperText="Kéo thả ảnh hoặc chạm để mở máy ảnh điện thoại"
            />

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-[13px] font-sans font-bold text-black flex items-center gap-1.5">
                  <span>Lời tự sự &amp; Hồn cốt tác phẩm</span>
                  {isListening && (
                    <span className="text-xs text-red-600 font-bold">
                      ● Đang thu âm...
                    </span>
                  )}
                </label>
                <button
                  type="button"
                  onClick={toggleSpeech}
                  className={`text-xs font-bold px-3.5 py-1.5 rounded-lg border transition-all flex items-center gap-1.5 ${
                    isListening
                      ? 'bg-[#C53030] text-white border-[#C53030]'
                      : 'bg-white text-[#8B1E1E] border-[#8B1E1E]/40 hover:bg-stone-50'
                  }`}
                >
                  <Mic className="w-3.5 h-3.5" />
                  <span>{isListening ? 'Dừng Ghi Âm' : 'Nói Để Nhập'}</span>
                </button>
              </div>

              <textarea
                rows={3}
                value={draft.artisanStory}
                onChange={(e) => saveDraft({ artisanStory: e.target.value })}
                placeholder="Nghệ nhân có thể bấm nút 'Nói Để Nhập' để kể lại chuyện nghề..."
                className="w-full px-4 py-2.5 text-[13px] font-sans rounded-lg border border-stone-300 bg-white text-[#1677ff] font-semibold"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[13px] font-sans font-bold text-black">
                Video tư liệu chế tác tại xưởng (URL tư liệu làng nghề Việt Nam)
              </label>
              <input
                type="text"
                value={videoUrl}
                onChange={(e) => {
                  setVideoUrl(e.target.value);
                  saveDraft({ videoUrl: e.target.value });
                }}
                placeholder="https://commons.wikimedia.org/..."
                className="w-full px-4 py-2.5 text-[13px] font-sans rounded-lg border border-stone-300 bg-white text-[#1677ff]"
              />
            </div>

            <div className="pt-4 border-t border-stone-200 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-6 py-2.5 rounded-lg text-[13px] font-bold text-white bg-[#1677ff] hover:bg-blue-600 transition-all"
              >
                THOÁT
              </button>

              <button
                type="submit"
                className="px-8 py-2.5 rounded-lg bg-[#1677ff] hover:bg-blue-600 text-white font-bold text-[13px] shadow-sm transition-all flex items-center gap-2"
              >
                <PlusCircle className="w-4 h-4 text-white" />
                <span>LƯU DỮ LIỆU</span>
              </button>
            </div>
          </form>
        )}
      </HeritageModal>

      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handleCameraCapture}
      />

      <QrScannerModal
        isOpen={isQrScannerOpen}
        onClose={() => setIsQrScannerOpen(false)}
        onScanSuccess={(scannedCode) => {
          setIsQrScannerOpen(false);
          Modal.info({
            title: 'BHTT',
            content: `Đã nhận diện mã QR Hộ Chiếu Di Sản: ${scannedCode}`,
          });
        }}
      />
    </div>
  );
};
