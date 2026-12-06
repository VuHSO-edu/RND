import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Mic,
  MicOff,
  Camera,
  PlusCircle,
  CheckCircle2,
  AlertTriangle,
  Package,
  RefreshCw,
  BookmarkCheck,
  Truck,
  Wallet,
  CreditCard,
  Printer,
  ArrowRight,
  Clock,
  ShieldCheck,
  DollarSign,
  BarChart3,
  TrendingUp,
  QrCode as QrCodeIcon,
  Hammer,
  FileText,
  AlertCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';
import { productApi, SkuPayload } from '../../../services/productApi';
import {
  artisanStudioApi,
  ArtisanOrderDto,
  WalletResponseDto,
  ShippingLabelDto,
  WithdrawPayload,
  CustomCommissionDto,
} from '../../../services/artisanStudioApi';
import { useAuthStore } from '../../../stores/useAuthStore';
import { HeritageModal } from '../../../components/ui/HeritageModal';
import { HeritagePageHeader } from '../../../components/ui/HeritagePageHeader';
import { HeritageStepGuide } from '../../../components/ui/HeritageStepGuide';
import { ImageUploadDropzone } from '../../../components/ui/ImageUploadDropzone';
import { SmartImage } from '../../../components/common/SmartImage';
import { VIETNAM_PRODUCT_IMAGES } from '../../../constants/vietnamHeritageMedia';
import { useMediaLifecycle, useSpeechLifecycle, useFormDraft } from '../../../hooks/useMediaLifecycle';
import { compressImageClientSide } from '../../../utils/imageCompressor';
import { CreatePassportWizardModal } from '../components/CreatePassportWizardModal';
import { QrScannerModal } from '../../passport/components/QrScannerModal';

type StudioTab = 'SKU' | 'KANBAN' | 'COMMISSIONS' | 'WALLET' | 'ANALYTICS';

interface ArtisanProductDto {
  id: number;
  name: string;
  skuCode?: string;
  description?: string;
  price?: number;
  dimensions?: string;
  imageUrl?: string;
  reviewStatus?: 'APPROVED' | 'REJECTED' | 'PENDING' | string;
  rejectionReason?: string;
}

interface MediaUploadResponse {
  publicUrl?: string;
  data?: {
    publicUrl?: string;
  };
}

function unwrapArray<T>(res: unknown): T[] {
  if (Array.isArray(res)) return res as T[];
  if (typeof res === 'object' && res !== null && 'data' in res) {
    const inner = (res as { data?: unknown }).data;
    if (Array.isArray(inner)) return inner as T[];
  }
  return [];
}

function getErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof Error && err.message) return err.message;
  if (typeof err === 'object' && err !== null && 'message' in err) {
    const msg = (err as { message?: unknown }).message;
    if (typeof msg === 'string' && msg) return msg;
  }
  return fallback;
}

export const ArtisanStudioPage: React.FC = () => {
  const { t } = useTranslation('portals');
  const { user } = useAuthStore();

  const [activeTab, setActiveTab] = useState<StudioTab>('SKU');

  // SKU Management State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [products, setProducts] = useState<ArtisanProductDto[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmittingSku, setIsSubmittingSku] = useState(false);
  const [skuModalError, setSkuModalError] = useState<string | null>(null);
  const [isCameraUploading, setIsCameraUploading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isWizardModalOpen, setIsWizardModalOpen] = useState(false);
  const [isQrScannerOpen, setIsQrScannerOpen] = useState(false);
  const [studioError, setStudioError] = useState<string | null>(null);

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
  const [quoteModalError, setQuoteModalError] = useState<string | null>(null);
  const [quoteForm, setQuoteForm] = useState({
    quotedPrice: 18500000,
    estimatedDays: 21,
    artisanNote: '',
  });
  const [isSubmittingQuote, setIsSubmittingQuote] = useState(false);

  // Wallet State
  const [wallet, setWallet] = useState<WalletResponseDto | null>(null);
  const [isWalletLoading, setIsWalletLoading] = useState(false);
  const [isWithdrawModalOpen, setIsWithdrawModalOpen] = useState(false);
  const [withdrawModalError, setWithdrawModalError] = useState<string | null>(null);
  const [withdrawForm, setWithdrawForm] = useState<WithdrawPayload>({
    amount: 1000000,
    bankName: 'Vietcombank',
    bankAccountNumber: '',
    bankAccountName: '',
    note: '',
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
    videoUrl: '',
  });

  const [imageUrl, setImageUrl] = useState(draft.imageUrl || '');
  const [videoUrl, setVideoUrl] = useState(draft.videoUrl || '');

  const {
    isSupported: isSpeechSupported,
    isListening,
    error: speechError,
    clearError: clearSpeechError,
    toggleSpeech,
    triggerHaptic,
  } = useSpeechLifecycle({
    onResult: (transcript) => {
      saveDraft({
        artisanStory: (draft.artisanStory ? `${draft.artisanStory} ` : '') + transcript,
      });
    },
  });

  const cameraInputRef = useRef<HTMLInputElement>(null);

  const loadProducts = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await productApi.getMyArtisanProducts(user?.artisanId || 1);
      setProducts(unwrapArray<ArtisanProductDto>(res));
    } catch (err: unknown) {
      setStudioError(getErrorMessage(err, t('common.offlineAlertTitle')));
    } finally {
      setIsLoading(false);
    }
  }, [user?.artisanId, t]);

  const loadOrders = useCallback(async () => {
    setIsOrdersLoading(true);
    try {
      const data = await artisanStudioApi.getOrders(user?.artisanId || 1);
      setOrders(Array.isArray(data) ? data : []);
    } catch (err: unknown) {
      setStudioError(getErrorMessage(err, t('common.offlineAlertTitle')));
    } finally {
      setIsOrdersLoading(false);
    }
  }, [user?.artisanId, t]);

  const loadCommissions = useCallback(async () => {
    setIsCommissionsLoading(true);
    try {
      const data = await artisanStudioApi.getCommissions();
      setCommissions(Array.isArray(data) ? data : []);
    } catch (err: unknown) {
      setStudioError(getErrorMessage(err, t('common.offlineAlertTitle')));
    } finally {
      setIsCommissionsLoading(false);
    }
  }, [t]);

  const loadWallet = useCallback(async () => {
    setIsWalletLoading(true);
    try {
      const data = await artisanStudioApi.getWallet(user?.artisanId || 1);
      setWallet(data);
    } catch (err: unknown) {
      setStudioError(getErrorMessage(err, t('common.offlineAlertTitle')));
    } finally {
      setIsWalletLoading(false);
    }
  }, [user?.artisanId, t]);

  const refreshAllStudioData = useCallback(() => {
    setStudioError(null);
    void loadProducts();
    void loadOrders();
    void loadCommissions();
    void loadWallet();
  }, [loadProducts, loadOrders, loadCommissions, loadWallet]);

  useEffect(() => {
    refreshAllStudioData();
  }, [refreshAllStudioData]);

  const handleCameraCapture = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    triggerHaptic([40, 80]);
    setIsCameraUploading(true);
    try {
      const compressed = await compressImageClientSide(file, 1.5, 1920);
      const res = (await productApi.uploadMedia(compressed)) as MediaUploadResponse;
      const url = res.data?.publicUrl || res.publicUrl || createManagedUrl(compressed);
      setImageUrl(url);
      saveDraft({ imageUrl: url });
      setSkuModalError(null);
      setIsModalOpen(true);
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, t('artisanStudio.sku.cameraError')));
    } finally {
      setIsCameraUploading(false);
    }
  };

  const handleCreateSku = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmittingSku) return;
    triggerHaptic([50, 100, 50]);
    setSkuModalError(null);
    setIsSubmittingSku(true);

    try {
      const generatedCode = `SKU-${Date.now().toString(36).toUpperCase()}`;
      const payload: SkuPayload = {
        name: draft.name.trim(),
        skuCode: draft.skuCode.trim() || generatedCode,
        price: Number(draft.price),
        materialInfo: draft.materialInfo.trim(),
        dimensions: draft.dimensions.trim(),
        description: draft.description.trim(),
        artisanStory: draft.artisanStory.trim(),
        creationProcessVideoUrl: videoUrl.trim() || undefined,
        imageUrl: imageUrl || VIETNAM_PRODUCT_IMAGES.BINH_GOM_MEN_LAM,
        artisanId: user?.artisanId || 1,
        villageId: user?.villageId || 1,
      };

      await productApi.createSku(payload);
      clearDraft();
      setSuccessMessage(t('artisanStudio.sku.createSuccess'));

      window.setTimeout(() => {
        setSuccessMessage(null);
        setIsModalOpen(false);
        void loadProducts();
      }, 1500);
    } catch (err: unknown) {
      setSkuModalError(getErrorMessage(err, t('artisanStudio.sku.createError')));
    } finally {
      setIsSubmittingSku(false);
    }
  };

  const handleStatusTransition = async (orderId: number, nextStatus: string) => {
    try {
      await artisanStudioApi.updateOrderStatus(orderId, { status: nextStatus }, user?.artisanId || 1);
      triggerHaptic([40, 80]);
      void loadOrders();
      void loadWallet();
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, t('artisanStudio.kanban.orderUpdateError')));
    }
  };

  const handlePrintShippingLabel = async (orderId: number) => {
    try {
      const label = await artisanStudioApi.generateShippingLabel(orderId, user?.artisanId || 1);
      setSelectedShippingLabel(label);
      setIsLabelModalOpen(true);
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, t('artisanStudio.kanban.labelError')));
    }
  };

  const handleOpenQuoteModal = (comm: CustomCommissionDto) => {
    setSelectedCommission(comm);
    setQuoteModalError(null);
    setQuoteForm({
      quotedPrice: comm.estimatedBudget || 15000000,
      estimatedDays: 21,
      artisanNote: '',
    });
    setIsQuoteModalOpen(true);
  };

  const handleSubmitQuote = async () => {
    if (!selectedCommission) return;
    setQuoteModalError(null);
    if (quoteForm.quotedPrice <= 0 || quoteForm.estimatedDays <= 0) {
      setQuoteModalError(t('artisanStudio.commissions.quoteValidation'));
      return;
    }

    setIsSubmittingQuote(true);
    try {
      await artisanStudioApi.quoteCommission(selectedCommission.id, {
        quotedPrice: quoteForm.quotedPrice,
        estimatedDays: quoteForm.estimatedDays,
        artisanNote: quoteForm.artisanNote.trim(),
      });
      toast.success(t('artisanStudio.commissions.quoteSuccess'));
      setIsQuoteModalOpen(false);
      void loadCommissions();
    } catch (err: unknown) {
      setQuoteModalError(getErrorMessage(err, t('artisanStudio.commissions.quoteError')));
    } finally {
      setIsSubmittingQuote(false);
    }
  };

  const handleSubmitWithdrawal = async () => {
    setWithdrawModalError(null);
    if (!withdrawForm.bankAccountNumber.trim() || !withdrawForm.bankAccountName.trim()) {
      setWithdrawModalError(t('artisanStudio.wallet.withdrawMissing'));
      return;
    }
    if (withdrawForm.amount <= 0 || (wallet && withdrawForm.amount > wallet.availableBalance)) {
      setWithdrawModalError(t('artisanStudio.wallet.withdrawInvalidAmount'));
      return;
    }

    setIsSubmittingWithdraw(true);
    try {
      await artisanStudioApi.withdraw(
        {
          ...withdrawForm,
          bankAccountNumber: withdrawForm.bankAccountNumber.trim(),
          bankAccountName: withdrawForm.bankAccountName.trim(),
        },
        user?.artisanId || 1
      );
      toast.success(t('artisanStudio.wallet.withdrawSuccess'));
      setIsWithdrawModalOpen(false);
      void loadWallet();
    } catch (err: unknown) {
      setWithdrawModalError(getErrorMessage(err, t('artisanStudio.wallet.withdrawError')));
    } finally {
      setIsSubmittingWithdraw(false);
    }
  };

  const inputClass =
    'w-full px-4 py-2.5 text-base font-sans rounded-lg border border-heritage-border bg-heritage-surfaceElevated text-heritage-indigo font-semibold focus:outline-none focus:border-heritage-indigo';

  const totalRevenue = wallet
    ? Number(wallet.availableBalance || 0) + Number(wallet.escrowBalance || 0)
    : 0;

  const materialPresetsRaw = t('artisanStudio.sku.form.materialPresets', { returnObjects: true });
  const materialPresets = Array.isArray(materialPresetsRaw) ? (materialPresetsRaw as string[]) : [];

  const analyticsRegionsRaw = t('artisanStudio.analytics.regions', { returnObjects: true });
  const analyticsRegions = Array.isArray(analyticsRegionsRaw)
    ? (analyticsRegionsRaw as Array<{ city: string; count: string }>)
    : [];

  const isSkuDirty =
    !successMessage &&
    Boolean(draft.name.trim() || draft.skuCode.trim() || draft.materialInfo.trim() || draft.artisanStory.trim());
  const isQuoteDirty = Boolean(quoteForm.artisanNote.trim());
  const isWithdrawDirty = Boolean(
    withdrawForm.bankAccountNumber.trim() || withdrawForm.bankAccountName.trim()
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6 font-sans text-base">
      <HeritagePageHeader
        breadcrumbs={[{ label: t('artisanStudio.breadcrumb') }]}
        title={`${t('artisanStudio.titlePrefix')}: ${user?.fullName || t('artisanStudio.defaultArtisanName')}`}
        subtitle={t('artisanStudio.subtitle')}
        actions={
          <button
            type="button"
            onClick={toggleSpeech}
            className={`flex items-center justify-center gap-2.5 min-h-[48px] px-6 py-3 rounded-lg font-bold text-base transition-colors border cursor-pointer ${
              isListening
                ? 'bg-heritage-danger text-heritage-paper border-heritage-red'
                : 'bg-heritage-red hover:bg-heritage-hoverRed text-heritage-paper border-heritage-bronze'
            }`}
            title={t('artisanStudio.voiceButtonTitle')}
          >
            {isListening ? (
              <MicOff className="w-5 h-5 text-heritage-paper" aria-hidden="true" />
            ) : (
              <Mic className="w-5 h-5 text-heritage-goldLight" aria-hidden="true" />
            )}
            <span>{isListening ? t('artisanStudio.voiceListen') : t('artisanStudio.voiceInput')}</span>
          </button>
        }
      />

      {speechError && !isModalOpen && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-heritage-danger/10 border border-heritage-danger/30 text-sm text-heritage-danger flex flex-col sm:flex-row sm:items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>{t(speechError.messageKey)}</span>
          </div>
          <button
            type="button"
            onClick={clearSpeechError}
            className="px-3 py-1 rounded-lg bg-heritage-surfaceElevated border border-heritage-border text-heritage-indigo text-xs font-bold cursor-pointer self-start sm:self-center"
          >
            {t('artisanStudio.dismiss')}
          </button>
        </div>
      )}

      {studioError && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-heritage-danger/10 border border-heritage-danger/30 text-sm text-heritage-danger flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-bold m-0">{studioError}</p>
              <p className="text-xs text-heritage-subtext m-0 mt-0.5">{t('common.offlineAlertDesc')}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={refreshAllStudioData}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-heritage-surfaceElevated border border-heritage-border text-heritage-indigo font-semibold text-xs hover:bg-heritage-surface transition-colors cursor-pointer shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t('common.retry')}</span>
          </button>
        </div>
      )}

      <HeritageStepGuide
        storageKey="artisan_studio_guide"
        title={t('artisanStudio.guideTitle')}
        steps={[
          {
            stepNumber: 1,
            title: t('artisanStudio.steps.step1Title'),
            description: t('artisanStudio.steps.step1Desc'),
          },
          {
            stepNumber: 2,
            title: t('artisanStudio.steps.step2Title'),
            description: t('artisanStudio.steps.step2Desc'),
          },
          {
            stepNumber: 3,
            title: t('artisanStudio.steps.step3Title'),
            description: t('artisanStudio.steps.step3Desc'),
          },
        ]}
      />

      {/* 4 TOP METRIC CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl bg-heritage-surfaceElevated border border-heritage-border shadow-heritage-card space-y-1.5">
          <span className="text-xs font-bold text-heritage-subtext block">
            {t('artisanStudio.kpis.revenueTitle')}
          </span>
          <div className="text-2xl font-heading font-bold text-heritage-red tabular-nums">
            {totalRevenue.toLocaleString('vi-VN')} ₫
          </div>
          <span className="text-xs text-heritage-success font-semibold block">
            {wallet ? t('artisanStudio.kpis.revenueSynced') : t('artisanStudio.kpis.revenuePending')}
          </span>
        </div>

        <div className="p-5 rounded-xl bg-heritage-surfaceElevated border border-heritage-border shadow-heritage-card space-y-1.5">
          <span className="text-xs font-bold text-heritage-subtext block">
            {t('artisanStudio.kpis.ordersTitle')}
          </span>
          <div className="text-2xl font-heading font-bold text-heritage-indigo tabular-nums">
            {orders.length}
          </div>
          <span className="text-xs text-heritage-indigo font-semibold block">
            {t('artisanStudio.kpis.ordersSub')}
          </span>
        </div>

        <div className="p-5 rounded-xl bg-heritage-surfaceElevated border border-heritage-border shadow-heritage-card space-y-1.5">
          <span className="text-xs font-bold text-heritage-subtext block">
            {t('artisanStudio.kpis.productsTitle')}
          </span>
          <div className="text-2xl font-heading font-bold text-heritage-bronze tabular-nums">
            {products.length}
          </div>
          <span className="text-xs text-heritage-subtext font-semibold block">
            {t('artisanStudio.kpis.productsSub')}
          </span>
        </div>

        <div className="p-5 rounded-xl bg-heritage-surfaceElevated border border-heritage-border shadow-heritage-card space-y-1.5">
          <span className="text-xs font-bold text-heritage-subtext block">
            {t('artisanStudio.kpis.commissionsTitle')}
          </span>
          <div className="text-2xl font-heading font-bold text-heritage-celadon tabular-nums">
            {commissions.length}
          </div>
          <span className="text-xs text-heritage-celadon font-semibold block">
            {t('artisanStudio.kpis.commissionsSub')}
          </span>
        </div>
      </div>

      {/* BIG ACTION BUTTONS BAR */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <button
          type="button"
          onClick={() => {
            triggerHaptic([30]);
            setIsWizardModalOpen(true);
          }}
          className="min-h-[52px] px-4 py-3 rounded-xl bg-heritage-red hover:bg-heritage-hoverRed text-heritage-paper font-bold text-base flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <PlusCircle className="w-5 h-5 text-heritage-goldLight shrink-0" aria-hidden="true" />
          <span>{t('artisanStudio.actions.createPassport')}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            triggerHaptic([30]);
            setActiveTab('KANBAN');
          }}
          className="min-h-[52px] px-4 py-3 rounded-xl bg-heritage-surfaceElevated hover:bg-heritage-surface border border-heritage-border text-heritage-indigo font-bold text-base flex items-center justify-center gap-2 transition-colors cursor-pointer tabular-nums"
        >
          <Package className="w-5 h-5 text-heritage-red shrink-0" aria-hidden="true" />
          <span>{t('artisanStudio.actions.orders', { count: orders.length })}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            triggerHaptic([30]);
            setActiveTab('COMMISSIONS');
          }}
          className="min-h-[52px] px-4 py-3 rounded-xl bg-heritage-surfaceElevated hover:bg-heritage-surface border border-heritage-border text-heritage-indigo font-bold text-base flex items-center justify-center gap-2 transition-colors cursor-pointer tabular-nums"
        >
          <Hammer className="w-5 h-5 text-heritage-bronze shrink-0" aria-hidden="true" />
          <span>{t('artisanStudio.actions.commissions', { count: commissions.length })}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            triggerHaptic([30]);
            setIsQrScannerOpen(true);
          }}
          className="min-h-[52px] px-4 py-3 rounded-xl bg-heritage-surfaceElevated hover:bg-heritage-surface border border-heritage-border text-heritage-indigo font-bold text-base flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <QrCodeIcon className="w-5 h-5 text-heritage-celadon shrink-0" aria-hidden="true" />
          <span>{t('artisanStudio.actions.scanQr')}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            triggerHaptic([30]);
            setActiveTab('WALLET');
          }}
          className="min-h-[52px] px-4 py-3 rounded-xl bg-heritage-surfaceElevated hover:bg-heritage-surface border border-heritage-border text-heritage-indigo font-bold text-base flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <Wallet className="w-5 h-5 text-heritage-success shrink-0" aria-hidden="true" />
          <span>{t('artisanStudio.actions.wallet')}</span>
        </button>
      </div>

      {/* Tabs Chức năng */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 bg-heritage-surface rounded-xl border border-heritage-border">
        {(
          [
            { key: 'SKU', label: t('artisanStudio.tabs.sku', { count: products.length }), icon: Package },
            { key: 'KANBAN', label: t('artisanStudio.tabs.kanban', { count: orders.length }), icon: Truck },
            {
              key: 'COMMISSIONS',
              label: t('artisanStudio.tabs.commissions', { count: commissions.length }),
              icon: FileText,
            },
            { key: 'WALLET', label: t('artisanStudio.tabs.wallet'), icon: Wallet },
            { key: 'ANALYTICS', label: t('artisanStudio.tabs.analytics'), icon: BarChart3 },
          ] as Array<{ key: StudioTab; label: string; icon: React.ElementType }>
        ).map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`flex-1 min-h-[48px] px-4 rounded-lg font-bold text-base transition-colors flex items-center justify-center gap-2 cursor-pointer tabular-nums ${
                isActive
                  ? 'bg-heritage-red text-heritage-paper'
                  : 'text-heritage-ink hover:bg-heritage-surfaceElevated'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: MẪU MÃ SKU */}
      {activeTab === 'SKU' && (
        <div className="space-y-6">
          {hasDraft && !isModalOpen && (
            <div className="p-4 bg-heritage-bronze/10 border border-heritage-bronze/40 rounded-xl flex flex-wrap items-center justify-between gap-3 text-sm text-heritage-ink">
              <div className="flex items-center gap-2.5">
                <BookmarkCheck className="w-5 h-5 text-heritage-bronze shrink-0" aria-hidden="true" />
                <span>
                  {t('artisanStudio.sku.draftBanner')}{' '}
                  <strong>{draft.name || t('artisanStudio.sku.unnamedDraft')}</strong>.
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSkuModalError(null);
                  setIsModalOpen(true);
                }}
                className="min-h-[44px] px-4 py-2 rounded-lg bg-heritage-red text-heritage-paper font-bold text-sm hover:bg-heritage-hoverRed transition-colors cursor-pointer"
              >
                {t('artisanStudio.sku.openDraft')}
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <button
              type="button"
              onClick={() => {
                triggerHaptic([30]);
                setSkuModalError(null);
                setIsModalOpen(true);
              }}
              className="text-left p-6 bg-heritage-red hover:bg-heritage-hoverRed text-heritage-paper rounded-xl transition-colors flex items-center gap-4 min-h-[96px] border border-heritage-redDeep cursor-pointer"
            >
              <div className="w-14 h-14 rounded-xl bg-heritage-paper/15 flex items-center justify-center shrink-0 border border-heritage-paper/25">
                <PlusCircle className="w-8 h-8 text-heritage-paper" aria-hidden="true" />
              </div>
              <div>
                <div className="text-base font-bold text-heritage-paper whitespace-nowrap">
                  {t('artisanStudio.sku.quickCreateTitle')}
                </div>
                <p className="text-xs mt-1 text-heritage-paper/85">
                  {t('artisanStudio.sku.quickCreateDesc')}
                </p>
              </div>
            </button>

            <button
              type="button"
              disabled={isCameraUploading}
              onClick={() => cameraInputRef.current?.click()}
              className="text-left p-6 bg-heritage-surfaceElevated border border-heritage-border text-heritage-indigo rounded-xl hover:bg-heritage-paperWarm transition-colors flex items-center gap-4 min-h-[96px] cursor-pointer disabled:opacity-50"
            >
              <div className="w-14 h-14 rounded-xl bg-heritage-paperWarm flex items-center justify-center shrink-0 border border-heritage-border">
                <Camera className="w-8 h-8 text-heritage-red" aria-hidden="true" />
              </div>
              <div>
                <div className="text-base font-bold text-heritage-indigo whitespace-nowrap">
                  {isCameraUploading
                    ? t('artisanStudio.sku.cameraUploading')
                    : t('artisanStudio.sku.cameraTitle')}
                </div>
                <p className="text-xs mt-1 text-heritage-subtext whitespace-nowrap">
                  {t('artisanStudio.sku.cameraDesc')}
                </p>
              </div>
            </button>

            <div className="p-6 bg-heritage-surfaceElevated border border-heritage-border text-heritage-indigo rounded-xl flex items-center gap-4 min-h-[96px]">
              <div className="w-14 h-14 rounded-xl bg-heritage-success/10 flex items-center justify-center shrink-0 border border-heritage-success/30">
                <Package className="w-8 h-8 text-heritage-success" aria-hidden="true" />
              </div>
              <div>
                <div className="text-2xl font-bold text-heritage-indigo tabular-nums">
                  {products.length}
                </div>
                <p className="text-xs mt-1 text-heritage-subtext">
                  {t('artisanStudio.sku.declaredCountDesc')}
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="px-4 py-3 bg-heritage-paperWarm rounded-xl border border-heritage-border flex items-center justify-between">
              <h2 className="font-heading font-bold text-base text-heritage-indigo">
                {t('artisanStudio.sku.catalogHeading', { count: products.length })}
              </h2>
              <button
                type="button"
                onClick={loadProducts}
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-heritage-indigo hover:text-heritage-red rounded-lg hover:bg-heritage-surface transition-colors cursor-pointer"
                title={t('common.refresh')}
                aria-label={t('common.refresh')}
              >
                <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              </button>
            </div>

            {isLoading ? (
              <div
                role="status"
                aria-live="polite"
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                <span className="sr-only">{t('common.refresh')}</span>
                {[1, 2, 3].map((idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-heritage-border bg-heritage-surfaceElevated h-72 overflow-hidden"
                  >
                    <div className="h-44 bg-heritage-surface" />
                    <div className="p-5 space-y-2">
                      <div className="h-4 w-24 bg-heritage-surface rounded" />
                      <div className="h-5 w-3/4 bg-heritage-surface rounded" />
                    </div>
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="bg-heritage-surfaceElevated rounded-xl border border-heritage-border text-center py-12 px-6 space-y-4">
                <div className="w-16 h-16 rounded-full bg-heritage-paperWarm border border-heritage-border flex items-center justify-center mx-auto text-heritage-subtext">
                  <Package className="w-8 h-8" aria-hidden="true" />
                </div>
                <div className="space-y-1.5 max-w-md mx-auto">
                  <h4 className="text-base font-bold text-heritage-indigo">
                    {t('artisanStudio.sku.emptyTitle')}
                  </h4>
                  <p className="text-sm text-heritage-subtext">{t('artisanStudio.sku.emptyDesc')}</p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((prod) => {
                  const isRejected = prod.reviewStatus === 'REJECTED';
                  const isApproved = prod.reviewStatus === 'APPROVED';

                  return (
                    <div
                      key={prod.id}
                      className={`rounded-xl border overflow-hidden bg-heritage-surfaceElevated shadow-heritage-card flex flex-col justify-between ${
                        isRejected
                          ? 'border-heritage-danger'
                          : isApproved
                          ? 'border-heritage-border'
                          : 'border-heritage-borderStrong'
                      }`}
                    >
                      <div className="relative h-48 bg-heritage-surface overflow-hidden">
                        <SmartImage
                          src={prod.imageUrl || VIETNAM_PRODUCT_IMAGES.BINH_GOM_MEN_LAM}
                          alt={t('artisanStudio.sku.imageAlt', { name: prod.name })}
                          fallbackCategory="GOM_SU"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-3 right-3">
                          <span
                            className={`inline-flex items-center gap-1 px-3 py-1 rounded text-xs font-bold ${
                              isApproved
                                ? 'bg-heritage-success text-heritage-paper'
                                : isRejected
                                ? 'bg-heritage-danger text-heritage-paper'
                                : 'bg-heritage-bronze text-heritage-paper'
                            }`}
                          >
                            {isApproved ? (
                              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            ) : isRejected ? (
                              <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                            ) : (
                              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                            )}
                            <span>
                              {isApproved
                                ? t('artisanStudio.sku.approved')
                                : isRejected
                                ? t('artisanStudio.sku.rejected')
                                : t('artisanStudio.sku.pending')}
                            </span>
                          </span>
                        </div>
                      </div>

                      <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                        <div className="space-y-1">
                          {prod.skuCode && (
                            <span className="text-xs font-mono text-heritage-subtext font-bold block">
                              {prod.skuCode}
                            </span>
                          )}
                          <h3 className="font-bold text-base text-heritage-indigo leading-snug">
                            {prod.name}
                          </h3>
                          <p className="text-sm text-heritage-subtext line-clamp-2">
                            {prod.description || t('artisanStudio.sku.noDesc')}
                          </p>
                        </div>

                        {isRejected && prod.rejectionReason && (
                          <div className="p-3 bg-heritage-danger/10 border border-heritage-danger/30 rounded-lg text-xs text-heritage-danger space-y-1">
                            <div className="font-bold flex items-center gap-1.5">
                              <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              <span>{t('artisanStudio.sku.rejectionLabel')}</span>
                            </div>
                            <p className="leading-relaxed text-heritage-ink">{prod.rejectionReason}</p>
                          </div>
                        )}

                        <div className="pt-3 border-t border-heritage-border flex items-center justify-between gap-2">
                          <span className="text-base font-bold text-heritage-red tabular-nums">
                            {Number(prod.price || 0).toLocaleString('vi-VN')} đ
                          </span>
                          <span className="text-xs text-heritage-subtext font-medium">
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
      )}

      {/* TAB 2: KANBAN 4 CỘT */}
      {activeTab === 'KANBAN' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading font-bold text-base text-heritage-indigo">
              {t('artisanStudio.kanban.title')}
            </h2>
            <button
              type="button"
              onClick={loadOrders}
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-heritage-subtext hover:text-heritage-indigo rounded-lg hover:bg-heritage-surface transition-colors cursor-pointer"
              title={t('common.refresh')}
              aria-label={t('common.refresh')}
            >
              <RefreshCw className={`w-4 h-4 ${isOrdersLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>

          {isOrdersLoading ? (
            <div role="status" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <span className="sr-only">{t('common.refresh')}</span>
              {[1, 2, 3, 4].map((idx) => (
                <div
                  key={idx}
                  className="bg-heritage-surface rounded-xl p-4 border border-heritage-border h-64"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {(
                [
                  {
                    status: 'PREPARING',
                    title: t('artisanStudio.kanban.preparing'),
                    icon: Clock,
                    badgeClass: 'bg-heritage-bronze/15 text-heritage-bronze border-heritage-bronze/35',
                    nextStatus: 'CRAFTING',
                    actionLabel: t('artisanStudio.kanban.actionStartCrafting'),
                    actionBtnClass: 'bg-heritage-indigo hover:bg-heritage-indigoInk',
                  },
                  {
                    status: 'CRAFTING',
                    title: t('artisanStudio.kanban.crafting'),
                    icon: Hammer,
                    badgeClass: 'bg-heritage-indigo/10 text-heritage-indigo border-heritage-indigo/25',
                    nextStatus: 'SHIPPED',
                    actionLabel: t('artisanStudio.kanban.actionShip'),
                    actionBtnClass: 'bg-heritage-red hover:bg-heritage-hoverRed',
                  },
                  {
                    status: 'SHIPPED',
                    title: t('artisanStudio.kanban.shipped'),
                    icon: Truck,
                    badgeClass: 'bg-heritage-celadon/10 text-heritage-celadon border-heritage-celadon/30',
                    nextStatus: 'DELIVERED',
                    actionLabel: t('artisanStudio.kanban.actionDeliver'),
                    actionBtnClass: 'bg-heritage-celadon hover:bg-heritage-celadonHover',
                  },
                  {
                    status: 'DELIVERED',
                    title: t('artisanStudio.kanban.delivered'),
                    icon: CheckCircle2,
                    badgeClass: 'bg-heritage-success/10 text-heritage-success border-heritage-success/30',
                    nextStatus: null,
                    actionLabel: null,
                    actionBtnClass: '',
                  },
                ] as const
              ).map((col) => {
                const ColIcon = col.icon;
                const colOrders = orders.filter((o) => o.shippingStatus === col.status);

                return (
                  <div
                    key={col.status}
                    className="bg-heritage-surface rounded-xl p-4 border border-heritage-border space-y-3 flex flex-col"
                  >
                    <div className="flex items-center justify-between pb-2 border-b border-heritage-border gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-bold ${col.badgeClass}`}
                      >
                        <ColIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{col.title}</span>
                      </span>
                      <span className="px-2 py-0.5 rounded text-xs font-bold bg-heritage-surfaceElevated text-heritage-indigo border border-heritage-border tabular-nums">
                        {colOrders.length}
                      </span>
                    </div>

                    <div className="space-y-3 flex-1 overflow-y-auto max-h-[650px] pr-1">
                      {colOrders.length === 0 ? (
                        <div className="py-8 text-center text-xs text-heritage-subtext">
                          {t('artisanStudio.kanban.emptyColumn')}
                        </div>
                      ) : (
                        colOrders.map((order) => (
                          <div
                            key={order.orderId}
                            className="bg-heritage-surfaceElevated p-4 rounded-xl border border-heritage-border space-y-3"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono font-bold text-xs text-heritage-indigo">
                                {order.orderCode}
                              </span>
                              <span className="text-xs text-heritage-subtext tabular-nums">
                                {new Date(order.createdAt).toLocaleDateString('vi-VN')}
                              </span>
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-heritage-indigo m-0">
                                {order.customerName}
                              </p>
                              <p className="text-xs text-heritage-subtext line-clamp-1 m-0 mt-0.5">
                                {order.shippingAddress}
                              </p>
                            </div>
                            <div className="text-sm font-bold text-heritage-red tabular-nums">
                              {t('artisanStudio.kanban.payoutLabel')}{' '}
                              {Number(order.artisanPayout || order.totalAmount).toLocaleString('vi-VN')} đ
                            </div>

                            {col.nextStatus ? (
                              <div className="pt-2 border-t border-heritage-border flex flex-col gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleStatusTransition(order.orderId, col.nextStatus)}
                                  className={`w-full min-h-[48px] rounded-lg text-heritage-paper font-bold text-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${col.actionBtnClass}`}
                                >
                                  <span>{col.actionLabel}</span>
                                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handlePrintShippingLabel(order.orderId)}
                                  className="w-full min-h-[44px] rounded-lg border border-heritage-border text-heritage-indigo hover:bg-heritage-surface font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                                >
                                  <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>{t('artisanStudio.kanban.printLabel')}</span>
                                </button>
                              </div>
                            ) : (
                              <div className="pt-2 border-t border-heritage-border space-y-1.5">
                                <div className="text-xs font-bold text-heritage-success flex items-center gap-1">
                                  <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                                  <span>
                                    {order.escrowStatus === 'RELEASED'
                                      ? t('artisanStudio.kanban.escrowReleased')
                                      : t('artisanStudio.kanban.escrowHolding')}
                                  </span>
                                </div>
                              </div>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: BESPOKE COMMISSIONS */}
      {activeTab === 'COMMISSIONS' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading font-bold text-base text-heritage-indigo">
              {t('artisanStudio.commissions.heading')}
            </h2>
            <button
              type="button"
              onClick={loadCommissions}
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-heritage-subtext hover:text-heritage-indigo rounded-lg hover:bg-heritage-surface transition-colors cursor-pointer"
              title={t('common.refresh')}
              aria-label={t('common.refresh')}
            >
              <RefreshCw className={`w-4 h-4 ${isCommissionsLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>

          {isCommissionsLoading ? (
            <div role="status" className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <span className="sr-only">{t('common.refresh')}</span>
              {[1, 2].map((idx) => (
                <div
                  key={idx}
                  className="bg-heritage-surfaceElevated rounded-xl border border-heritage-border p-5 h-52"
                />
              ))}
            </div>
          ) : commissions.length === 0 ? (
            <div className="bg-heritage-surfaceElevated rounded-xl border border-heritage-border p-12 text-center text-sm text-heritage-subtext">
              {t('artisanStudio.commissions.empty')}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {commissions.map((comm) => (
                <div
                  key={comm.id}
                  className="bg-heritage-surfaceElevated rounded-xl border border-heritage-border p-5 shadow-heritage-card space-y-4 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-heritage-red">
                        {comm.commissionCode || `BESPOKE-${comm.id}`}
                      </span>
                      <span className="px-2.5 py-0.5 rounded text-xs font-bold bg-heritage-bronze/15 text-heritage-bronze">
                        {comm.status === 'PENDING_QUOTE'
                          ? t('artisanStudio.commissions.statusPending')
                          : comm.status === 'QUOTED'
                          ? t('artisanStudio.commissions.statusQuoted')
                          : t('artisanStudio.commissions.statusCrafting')}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-heritage-indigo">
                      {comm.productName || t('artisanStudio.commissions.defaultTitle')}
                    </h3>
                    <div className="text-sm text-heritage-subtext space-y-1 bg-heritage-paperWarm p-3 rounded-lg border border-heritage-border">
                      <p className="m-0">
                        <strong className="text-heritage-indigo">
                          {t('artisanStudio.commissions.customerLabel')}
                        </strong>{' '}
                        {comm.customerName} ({comm.customerPhone})
                      </p>
                      {comm.customDimensions && (
                        <p className="m-0">
                          <strong className="text-heritage-indigo">
                            {t('artisanStudio.commissions.dimensionsLabel')}
                          </strong>{' '}
                          {comm.customDimensions}
                        </p>
                      )}
                      {comm.glazeColor && (
                        <p className="m-0">
                          <strong className="text-heritage-indigo">
                            {t('artisanStudio.commissions.glazeLabel')}
                          </strong>{' '}
                          {comm.glazeColor}
                        </p>
                      )}
                      {comm.engravingText && (
                        <p className="m-0">
                          <strong className="text-heritage-indigo">
                            {t('artisanStudio.commissions.engravingLabel')}
                          </strong>{' '}
                          “{comm.engravingText}”
                        </p>
                      )}
                      <p className="m-0 tabular-nums">
                        <strong className="text-heritage-indigo">
                          {t('artisanStudio.commissions.budgetLabel')}
                        </strong>{' '}
                        <span className="font-bold text-heritage-red">
                          {Number(comm.estimatedBudget || 0).toLocaleString('vi-VN')} đ
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-heritage-border flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleOpenQuoteModal(comm)}
                      className="min-h-[48px] px-6 rounded-lg bg-heritage-red hover:bg-heritage-hoverRed text-heritage-paper font-bold text-base flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Hammer className="w-4 h-4 text-heritage-goldLight" aria-hidden="true" />
                      <span>{t('artisanStudio.commissions.quoteButton')}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: VÍ TIỀN & DOANH THU */}
      {activeTab === 'WALLET' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div className="p-6 bg-heritage-surfaceElevated border border-heritage-border rounded-xl shadow-heritage-card space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-heritage-success">
                <Wallet className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t('artisanStudio.wallet.availableTitle')}</span>
              </div>
              <div className="text-2xl font-bold text-heritage-success tabular-nums">
                {Number(wallet?.availableBalance || 0).toLocaleString('vi-VN')} đ
              </div>
              <p className="text-xs text-heritage-subtext leading-relaxed">
                {t('artisanStudio.wallet.availableDesc')}
              </p>
            </div>

            <div className="p-6 bg-heritage-surfaceElevated border border-heritage-border rounded-xl shadow-heritage-card space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-heritage-bronze">
                <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t('artisanStudio.wallet.escrowTitle')}</span>
              </div>
              <div className="text-2xl font-bold text-heritage-bronze tabular-nums">
                {Number(wallet?.escrowBalance || 0).toLocaleString('vi-VN')} đ
              </div>
              <p className="text-xs text-heritage-subtext leading-relaxed">
                {t('artisanStudio.wallet.escrowDesc')}
              </p>
            </div>

            <div className="p-6 bg-heritage-surfaceElevated border border-heritage-border rounded-xl shadow-heritage-card space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-heritage-indigo">
                  <DollarSign className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{t('artisanStudio.wallet.withdrawnTitle')}</span>
                </div>
                <div className="text-2xl font-bold text-heritage-indigo tabular-nums">
                  {Number(wallet?.totalWithdrawn || 0).toLocaleString('vi-VN')} đ
                </div>
                <p className="text-xs text-heritage-subtext leading-relaxed">
                  {t('artisanStudio.wallet.withdrawnDesc')}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setWithdrawModalError(null);
                  setIsWithdrawModalOpen(true);
                }}
                className="w-full min-h-[48px] rounded-lg bg-heritage-red hover:bg-heritage-hoverRed text-heritage-paper font-bold text-base flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <CreditCard className="w-4 h-4" aria-hidden="true" />
                <span>{t('artisanStudio.wallet.requestWithdraw')}</span>
              </button>
            </div>
          </div>

          <div className="bg-heritage-surfaceElevated rounded-xl border border-heritage-border overflow-hidden shadow-heritage-card">
            <div className="p-5 bg-heritage-paperWarm border-b border-heritage-border flex items-center justify-between">
              <h3 className="font-heading font-bold text-base text-heritage-indigo">
                {t('artisanStudio.wallet.historyTitle')}
              </h3>
              <button
                type="button"
                onClick={loadWallet}
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-heritage-subtext hover:text-heritage-indigo rounded-lg hover:bg-heritage-surface cursor-pointer"
                title={t('common.refresh')}
                aria-label={t('common.refresh')}
              >
                <RefreshCw className={`w-4 h-4 ${isWalletLoading ? 'animate-spin' : ''}`} />
              </button>
            </div>

            {isWalletLoading ? (
              <div role="status" className="p-8 text-center text-sm text-heritage-subtext">
                {t('common.refresh')}
              </div>
            ) : (
              <>
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-heritage-surface text-heritage-indigo border-b border-heritage-border text-[13px] font-semibold">
                      <tr>
                        <th className="py-3 px-4 w-[60px] text-center">{t('common.stt')}</th>
                        <th className="py-3 px-4">{t('artisanStudio.wallet.txCode')}</th>
                        <th className="py-3 px-4">{t('artisanStudio.wallet.txType')}</th>
                        <th className="py-3 px-4 text-right">{t('artisanStudio.wallet.txAmount')}</th>
                        <th className="py-3 px-4">{t('artisanStudio.wallet.txBank')}</th>
                        <th className="py-3 px-4 text-center">{t('common.status')}</th>
                        <th className="py-3 px-4 text-center">{t('artisanStudio.wallet.txTime')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-heritage-border">
                      {wallet?.transactions && wallet.transactions.length > 0 ? (
                        wallet.transactions.map((tx, idx) => (
                          <tr key={tx.id} className="hover:bg-heritage-paperWarm transition-colors">
                            <td className="py-3 px-4 text-center font-bold text-heritage-subtext w-[60px] tabular-nums">
                              {idx + 1}
                            </td>
                            <td className="py-3 px-4 font-mono font-bold text-heritage-indigo text-xs">
                              {tx.txReference || `TX-${tx.id}`}
                            </td>
                            <td className="py-3 px-4 text-xs">
                              {tx.transactionType === 'WITHDRAW' ? (
                                <span className="font-semibold text-heritage-danger">
                                  {t('artisanStudio.wallet.typeWithdraw')}
                                </span>
                              ) : tx.transactionType === 'ESCROW_RELEASE' ? (
                                <span className="font-semibold text-heritage-success">
                                  {t('artisanStudio.wallet.typeEscrowRelease')}
                                </span>
                              ) : (
                                <span className="font-semibold text-heritage-subtext">
                                  {t('artisanStudio.wallet.typeFee')}
                                </span>
                              )}
                            </td>
                            <td
                              className={`py-3 px-4 text-right font-bold tabular-nums ${
                                tx.transactionType === 'WITHDRAW'
                                  ? 'text-heritage-danger'
                                  : 'text-heritage-success'
                              }`}
                            >
                              {tx.transactionType === 'WITHDRAW' ? '-' : '+'}
                              {Number(tx.amount).toLocaleString('vi-VN')} đ
                            </td>
                            <td className="py-3 px-4 text-xs text-heritage-subtext">
                              {tx.bankName
                                ? `${tx.bankName} - ${tx.bankAccountNumber} (${tx.bankAccountName})`
                                : t('common.none')}
                            </td>
                            <td className="py-3 px-4 text-center">
                              <span
                                className={`px-2.5 py-0.5 rounded text-xs font-bold ${
                                  tx.status === 'COMPLETED'
                                    ? 'bg-heritage-success/10 text-heritage-success'
                                    : tx.status === 'PENDING'
                                    ? 'bg-heritage-bronze/15 text-heritage-bronze'
                                    : 'bg-heritage-danger/10 text-heritage-danger'
                                }`}
                              >
                                {tx.status === 'COMPLETED'
                                  ? t('artisanStudio.wallet.statusCompleted')
                                  : tx.status === 'PENDING'
                                  ? t('artisanStudio.wallet.statusPending')
                                  : t('artisanStudio.wallet.statusRejected')}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-heritage-subtext text-center text-xs tabular-nums">
                              {new Date(tx.createdAt).toLocaleString('vi-VN')}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={7} className="py-8 text-center text-heritage-subtext text-sm">
                            {t('artisanStudio.wallet.emptyHistory')}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="md:hidden divide-y divide-heritage-border">
                  {wallet?.transactions && wallet.transactions.length > 0 ? (
                    wallet.transactions.map((tx) => (
                      <div key={tx.id} className="p-4 space-y-1.5 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-mono font-bold text-heritage-indigo">
                            {tx.txReference || `TX-${tx.id}`}
                          </span>
                          <span
                            className={`font-bold tabular-nums ${
                              tx.transactionType === 'WITHDRAW'
                                ? 'text-heritage-danger'
                                : 'text-heritage-success'
                            }`}
                          >
                            {tx.transactionType === 'WITHDRAW' ? '-' : '+'}
                            {Number(tx.amount).toLocaleString('vi-VN')} đ
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-heritage-subtext">
                          <span>
                            {tx.transactionType === 'WITHDRAW'
                              ? t('artisanStudio.wallet.typeWithdraw')
                              : t('artisanStudio.wallet.typeEscrowRelease')}
                          </span>
                          <span className="tabular-nums">
                            {new Date(tx.createdAt).toLocaleDateString('vi-VN')}
                          </span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="py-8 text-center text-heritage-subtext text-sm">
                      {t('artisanStudio.wallet.emptyHistory')}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* TAB 5: ANALYTICS */}
      {activeTab === 'ANALYTICS' && (
        <div className="space-y-6">
          <div className="p-6 bg-heritage-surfaceElevated rounded-xl border border-heritage-border shadow-heritage-card space-y-5">
            <div className="p-3.5 rounded-xl bg-heritage-bronze/10 border border-heritage-bronze/35 text-xs text-heritage-indigo flex items-center justify-between gap-2 flex-wrap">
              <span className="font-semibold">{t('artisanStudio.analytics.sampleBanner')}</span>
              <span className="px-2.5 py-0.5 rounded bg-heritage-surfaceElevated border border-heritage-border text-heritage-bronze font-bold">
                {t('common.demoBadge')}
              </span>
            </div>

            <div className="flex items-center justify-between border-b border-heritage-border pb-4 flex-wrap gap-2">
              <div>
                <span className="text-xs text-heritage-red font-bold block">
                  {t('artisanStudio.analytics.eyebrow')}
                </span>
                <h3 className="font-heading font-bold text-xl text-heritage-indigo mt-0.5">
                  {t('artisanStudio.analytics.heading')}
                </h3>
              </div>
              <span className="px-3 py-1 bg-heritage-paperWarm border border-heritage-border rounded-lg text-xs font-bold text-heritage-indigo">
                {t('artisanStudio.analytics.updatedToday')}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-heritage-paperWarm border border-heritage-border space-y-1">
                <span className="text-xs text-heritage-subtext font-semibold">
                  {t('artisanStudio.analytics.repeatRateLabel')}
                </span>
                <div className="text-2xl font-bold font-heading text-heritage-indigo tabular-nums">
                  34.8%
                </div>
                <span className="text-xs text-heritage-success font-semibold block">
                  {t('artisanStudio.analytics.repeatRateDesc')}
                </span>
              </div>
              <div className="p-4 rounded-xl bg-heritage-paperWarm border border-heritage-border space-y-1">
                <span className="text-xs text-heritage-subtext font-semibold">
                  {t('artisanStudio.analytics.avgOrderLabel')}
                </span>
                <div className="text-2xl font-bold font-heading text-heritage-red tabular-nums">
                  8.450.000 ₫
                </div>
                <span className="text-xs text-heritage-subtext block">
                  {t('artisanStudio.analytics.avgOrderDesc')}
                </span>
              </div>
              <div className="p-4 rounded-xl bg-heritage-paperWarm border border-heritage-border space-y-1">
                <span className="text-xs text-heritage-subtext font-semibold">
                  {t('artisanStudio.analytics.passportRateLabel')}
                </span>
                <div className="text-2xl font-bold font-heading text-heritage-success tabular-nums">
                  99.4%
                </div>
                <span className="text-xs text-heritage-success font-semibold block">
                  {t('artisanStudio.analytics.passportRateDesc')}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              <div className="p-5 rounded-xl border border-heritage-border bg-heritage-paperWarm space-y-4">
                <h4 className="font-bold text-sm text-heritage-indigo flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-heritage-red shrink-0" aria-hidden="true" />
                  <span>{t('artisanStudio.analytics.revenueChartTitle')}</span>
                </h4>
                <div className="flex items-end gap-3 h-44 pt-6 px-2 justify-between">
                  {[
                    { month: 'T5', val: 18, hClass: 'h-[45%]' },
                    { month: 'T6', val: 22, hClass: 'h-[55%]' },
                    { month: 'T7', val: 28, hClass: 'h-[70%]' },
                    { month: 'T8', val: 32, hClass: 'h-[80%]' },
                    { month: 'T9', val: 25, hClass: 'h-[65%]' },
                    { month: 'T10', val: 38, hClass: 'h-[95%]' },
                  ].map((bar, i) => (
                    <div key={bar.month} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                      <span className="text-xs font-bold text-heritage-subtext tabular-nums">
                        {bar.val}tr
                      </span>
                      <div
                        className={`w-full rounded-t-lg ${bar.hClass} ${
                          i === 5 ? 'bg-heritage-red' : 'bg-heritage-bronze'
                        }`}
                      />
                      <span className="text-xs font-bold text-heritage-indigo">{bar.month}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-5 rounded-xl border border-heritage-border bg-heritage-paperWarm space-y-4">
                <h4 className="font-bold text-sm text-heritage-indigo flex items-center gap-2">
                  <QrCodeIcon className="w-4 h-4 text-heritage-bronze shrink-0" aria-hidden="true" />
                  <span>{t('artisanStudio.analytics.scanChartTitle')}</span>
                </h4>
                <div className="space-y-3 pt-2">
                  {analyticsRegions.map((item, idx) => {
                    const widths = ['w-[50%]', 'w-[30%]', 'w-[14%]', 'w-[6%]'];
                    const colors = [
                      'bg-heritage-red',
                      'bg-heritage-bronze',
                      'bg-heritage-celadon',
                      'bg-heritage-indigo',
                    ];
                    return (
                      <div key={item.city} className="space-y-1 text-xs">
                        <div className="flex justify-between font-semibold text-heritage-indigo gap-2">
                          <span>{item.city}</span>
                          <span className="text-heritage-subtext tabular-nums">{item.count}</span>
                        </div>
                        <div className="w-full h-2.5 bg-heritage-border rounded-full overflow-hidden">
                          <div className={`h-full rounded-full ${widths[idx] || 'w-[10%]'} ${colors[idx] || 'bg-heritage-indigo'}`} />
                        </div>
                      </div>
                    );
                  })}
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
          void loadProducts();
        }}
      />

      {/* Modal Báo Giá Chế Tác Riêng */}
      <HeritageModal
        isOpen={isQuoteModalOpen}
        onClose={() => setIsQuoteModalOpen(false)}
        title={t('artisanStudio.modals.quoteTitle')}
        subtitle={selectedCommission ? `${selectedCommission.productName || ''}` : undefined}
        isDirty={isQuoteDirty}
        maxWidth="md"
        showFooter
        onSave={handleSubmitQuote}
        saveLabel={t('common.save')}
        cancelLabel={t('common.exit')}
        saveLoading={isSubmittingQuote}
      >
        <div className="space-y-4 text-sm font-sans">
          {quoteModalError && (
            <div
              role="alert"
              className="p-3 rounded-lg bg-heritage-danger/10 border border-heritage-danger/30 text-heritage-danger text-xs flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{quoteModalError}</span>
            </div>
          )}

          <div>
            <label
              htmlFor="artisan-quote-price"
              className="block text-sm font-bold text-heritage-inkDark mb-1.5"
            >
              {t('artisanStudio.commissions.quotePriceLabel')}{' '}
              <span className="text-heritage-danger">*</span>
            </label>
            <input
              id="artisan-quote-price"
              type="number"
              value={quoteForm.quotedPrice}
              onChange={(e) =>
                setQuoteForm({ ...quoteForm, quotedPrice: Math.max(0, Number(e.target.value)) })
              }
              className={`${inputClass} tabular-nums`}
            />
          </div>
          <div>
            <label
              htmlFor="artisan-quote-days"
              className="block text-sm font-bold text-heritage-inkDark mb-1.5"
            >
              {t('artisanStudio.commissions.quoteDaysLabel')}{' '}
              <span className="text-heritage-danger">*</span>
            </label>
            <input
              id="artisan-quote-days"
              type="number"
              value={quoteForm.estimatedDays}
              onChange={(e) =>
                setQuoteForm({ ...quoteForm, estimatedDays: Math.max(1, Number(e.target.value)) })
              }
              className={`${inputClass} tabular-nums`}
            />
          </div>
          <div>
            <label
              htmlFor="artisan-quote-note"
              className="block text-sm font-bold text-heritage-inkDark mb-1.5"
            >
              {t('artisanStudio.commissions.quoteNoteLabel')}
            </label>
            <textarea
              id="artisan-quote-note"
              rows={3}
              value={quoteForm.artisanNote}
              onChange={(e) => setQuoteForm({ ...quoteForm, artisanNote: e.target.value })}
              className={inputClass}
            />
          </div>
        </div>
      </HeritageModal>

      {/* Modal Yêu Cầu Rút Tiền */}
      <HeritageModal
        isOpen={isWithdrawModalOpen}
        onClose={() => setIsWithdrawModalOpen(false)}
        title={t('artisanStudio.modals.withdrawTitle')}
        isDirty={isWithdrawDirty}
        maxWidth="md"
        showFooter
        onSave={handleSubmitWithdrawal}
        saveLabel={t('common.save')}
        cancelLabel={t('common.exit')}
        saveLoading={isSubmittingWithdraw}
      >
        <div className="space-y-4 text-sm font-sans">
          {withdrawModalError && (
            <div
              role="alert"
              className="p-3 rounded-lg bg-heritage-danger/10 border border-heritage-danger/30 text-heritage-danger text-xs flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{withdrawModalError}</span>
            </div>
          )}

          <div className="p-4 bg-heritage-success/10 border border-heritage-success/30 rounded-xl flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-heritage-success block">
                {t('artisanStudio.wallet.availableTitle')}
              </span>
              <span className="font-bold text-lg text-heritage-indigo tabular-nums">
                {Number(wallet?.availableBalance || 0).toLocaleString('vi-VN')} đ
              </span>
            </div>
            <span className="px-2.5 py-1 rounded text-xs font-bold bg-heritage-surfaceElevated text-heritage-success border border-heritage-success/30">
              {t('artisanStudio.wallet.withdrawBadge')}
            </span>
          </div>

          <div>
            <label
              htmlFor="artisan-withdraw-amount"
              className="text-sm font-bold text-heritage-inkDark mb-1.5 flex items-center justify-between gap-2"
            >
              <span>
                {t('artisanStudio.wallet.withdrawAmountLabel')}{' '}
                <span className="text-heritage-danger">*</span>
              </span>
              <span className="text-xs font-normal text-heritage-subtext">
                {t('artisanStudio.wallet.withdrawMinHint')}
              </span>
            </label>
            <input
              id="artisan-withdraw-amount"
              type="number"
              value={withdrawForm.amount}
              onChange={(e) =>
                setWithdrawForm({ ...withdrawForm, amount: Math.max(0, Number(e.target.value)) })
              }
              className={`${inputClass} tabular-nums`}
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {[500000, 1000000, 2000000, 5000000].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setWithdrawForm({ ...withdrawForm, amount: amt })}
                  className={`text-xs px-2.5 py-1 rounded border font-medium transition-colors cursor-pointer tabular-nums ${
                    withdrawForm.amount === amt
                      ? 'bg-heritage-red text-heritage-paper border-heritage-red'
                      : 'bg-heritage-surface hover:bg-heritage-border/40 text-heritage-indigo border-heritage-border'
                  }`}
                >
                  {(amt / 1000).toLocaleString('vi-VN')}k
                </button>
              ))}
              {wallet && wallet.availableBalance > 0 && (
                <button
                  type="button"
                  onClick={() => setWithdrawForm({ ...withdrawForm, amount: wallet.availableBalance })}
                  className="text-xs px-2.5 py-1 rounded bg-heritage-success/10 hover:bg-heritage-success/20 text-heritage-success font-bold border border-heritage-success/30 cursor-pointer"
                >
                  {t('artisanStudio.wallet.withdrawAll')}
                </button>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="artisan-withdraw-bank"
              className="block text-sm font-bold text-heritage-inkDark mb-1.5"
            >
              {t('artisanStudio.wallet.bankLabel')} <span className="text-heritage-danger">*</span>
            </label>
            <select
              id="artisan-withdraw-bank"
              value={withdrawForm.bankName}
              onChange={(e) => setWithdrawForm({ ...withdrawForm, bankName: e.target.value })}
              className={inputClass}
            >
              <option value="Vietcombank">Vietcombank (VCB)</option>
              <option value="MBBank">MBBank</option>
              <option value="Techcombank">Techcombank (TCB)</option>
              <option value="BIDV">BIDV</option>
              <option value="VietinBank">VietinBank</option>
              <option value="Agribank">Agribank</option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="artisan-withdraw-acc-num"
                className="block text-sm font-bold text-heritage-inkDark mb-1.5"
              >
                {t('artisanStudio.wallet.bankAccNum')} <span className="text-heritage-danger">*</span>
              </label>
              <input
                id="artisan-withdraw-acc-num"
                type="text"
                value={withdrawForm.bankAccountNumber}
                onChange={(e) =>
                  setWithdrawForm({ ...withdrawForm, bankAccountNumber: e.target.value })
                }
                placeholder={t('artisanStudio.wallet.bankAccNumPlaceholder')}
                className={`${inputClass} font-mono`}
              />
            </div>

            <div>
              <label
                htmlFor="artisan-withdraw-acc-name"
                className="block text-sm font-bold text-heritage-inkDark mb-1.5"
              >
                {t('artisanStudio.wallet.bankAccName')} <span className="text-heritage-danger">*</span>
              </label>
              <input
                id="artisan-withdraw-acc-name"
                type="text"
                value={withdrawForm.bankAccountName}
                onChange={(e) =>
                  setWithdrawForm({ ...withdrawForm, bankAccountName: e.target.value.toUpperCase() })
                }
                placeholder={t('artisanStudio.wallet.bankAccNamePlaceholder')}
                className={inputClass}
              />
            </div>
          </div>
        </div>
      </HeritageModal>

      {/* Modal Tem Vận Đơn */}
      <HeritageModal
        isOpen={isLabelModalOpen}
        onClose={() => setIsLabelModalOpen(false)}
        title={t('artisanStudio.modals.shippingTitle')}
        maxWidth="md"
      >
        {selectedShippingLabel && (
          <div className="space-y-4 text-sm font-sans p-2">
            <div className="border-2 border-dashed border-heritage-borderStrong p-4 rounded-xl space-y-4 bg-heritage-surfaceElevated">
              <div className="flex items-center justify-between pb-3 border-b-2 border-heritage-indigo gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-heading font-bold text-base text-heritage-red">
                    {t('artisanStudio.shippingLabel.brand')}
                  </span>
                  <span className="text-xs bg-heritage-surface px-2 py-0.5 rounded font-bold border border-heritage-border text-heritage-indigo">
                    {selectedShippingLabel.carrier}
                  </span>
                </div>
                <div className="text-right">
                  <p className="font-mono font-bold text-xs text-heritage-indigo m-0">
                    {selectedShippingLabel.trackingNumber}
                  </p>
                  <p className="text-xs text-heritage-subtext m-0">
                    {t('artisanStudio.shippingLabel.orderCode')} {selectedShippingLabel.orderCode}
                  </p>
                </div>
              </div>

              <div className="text-center py-2 bg-heritage-paperWarm rounded border border-heritage-border">
                <div className="font-mono text-base font-bold text-heritage-indigo">
                  ||| | |||| || ||| |||| |
                </div>
                <p className="text-xs font-mono text-heritage-subtext mt-1 m-0">
                  {selectedShippingLabel.trackingNumber}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-2.5 bg-heritage-paperWarm rounded-lg border border-heritage-border">
                  <p className="font-bold text-heritage-subtext m-0">
                    {t('artisanStudio.shippingLabel.senderTitle')}
                  </p>
                  <p className="font-bold text-heritage-indigo mt-1 m-0">
                    {selectedShippingLabel.senderName}
                  </p>
                  <p className="text-heritage-subtext mt-0.5 m-0">
                    {selectedShippingLabel.senderAddress}
                  </p>
                </div>
                <div className="p-2.5 bg-heritage-paperWarm rounded-lg border border-heritage-border">
                  <p className="font-bold text-heritage-subtext m-0">
                    {t('artisanStudio.shippingLabel.recipientTitle')}
                  </p>
                  <p className="font-bold text-heritage-indigo mt-1 m-0">
                    {selectedShippingLabel.recipientInfo}
                  </p>
                </div>
              </div>

              <div className="p-3 bg-heritage-bronze/10 rounded-lg border border-heritage-bronze/35 flex items-center justify-between">
                <span className="font-bold text-heritage-indigo">
                  {t('artisanStudio.shippingLabel.valueLabel')}
                </span>
                <span className="font-bold text-base text-heritage-red tabular-nums">
                  {Number(selectedShippingLabel.finalAmount).toLocaleString('vi-VN')} đ
                </span>
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="min-h-[44px] px-5 py-2 rounded-lg bg-heritage-red hover:bg-heritage-hoverRed text-heritage-paper font-bold text-sm flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" aria-hidden="true" />
                <span>{t('artisanStudio.shippingLabel.printNow')}</span>
              </button>
            </div>
          </div>
        )}
      </HeritageModal>

      {/* Modal Khai Báo SKU */}
      <HeritageModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={t('artisanStudio.modals.skuTitle')}
        isDirty={isSkuDirty}
        maxWidth="2xl"
      >
        {successMessage ? (
          <div className="p-8 text-center space-y-4">
            <CheckCircle2 className="w-16 h-16 text-heritage-success mx-auto" aria-hidden="true" />
            <h3 className="text-xl font-heading font-bold text-heritage-indigo">{successMessage}</h3>
            <p className="text-sm text-heritage-subtext">{t('artisanStudio.sku.createSyncing')}</p>
          </div>
        ) : (
          <form onSubmit={handleCreateSku} className="space-y-5 text-heritage-ink font-sans">
            {skuModalError && (
              <div
                role="alert"
                className="p-3 rounded-lg bg-heritage-danger/10 border border-heritage-danger/30 text-heritage-danger text-xs flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{skuModalError}</span>
              </div>
            )}

            {speechError && (
              <div
                role="alert"
                className="p-3 rounded-lg bg-heritage-danger/10 border border-heritage-danger/30 text-heritage-danger text-xs flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{t(speechError.messageKey)}</span>
                </div>
                <button
                  type="button"
                  onClick={clearSpeechError}
                  className="text-xs font-bold underline cursor-pointer shrink-0"
                >
                  {t('artisanStudio.dismiss')}
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="sku-form-name"
                  className="block text-sm font-bold text-heritage-inkDark mb-1.5"
                >
                  {t('artisanStudio.sku.form.name')} <span className="text-heritage-danger">*</span>
                </label>
                <input
                  id="sku-form-name"
                  type="text"
                  required
                  value={draft.name}
                  onChange={(e) => saveDraft({ name: e.target.value })}
                  placeholder={t('artisanStudio.sku.form.namePlaceholder')}
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="sku-form-code"
                  className="text-sm font-bold text-heritage-inkDark mb-1.5 flex items-center justify-between gap-2"
                >
                  <span>{t('artisanStudio.sku.form.code')}</span>
                  <span className="text-xs font-normal text-heritage-subtext">
                    {t('artisanStudio.sku.form.codeHint')}
                  </span>
                </label>
                <input
                  id="sku-form-code"
                  type="text"
                  value={draft.skuCode}
                  onChange={(e) =>
                    saveDraft({
                      skuCode: e.target.value.toUpperCase().replace(/[^A-Z0-9_]/g, ''),
                    })
                  }
                  placeholder={t('artisanStudio.sku.form.codePlaceholder')}
                  className={`${inputClass} font-mono`}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="sku-form-price"
                  className="block text-sm font-bold text-heritage-inkDark mb-1.5"
                >
                  {t('artisanStudio.sku.form.price')} <span className="text-heritage-danger">*</span>
                </label>
                <input
                  id="sku-form-price"
                  type="number"
                  required
                  value={draft.price}
                  onChange={(e) => saveDraft({ price: e.target.value })}
                  className={`${inputClass} text-right tabular-nums`}
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {[1500000, 2500000, 4500000, 8000000].map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => saveDraft({ price: String(p) })}
                      className={`text-xs px-2 py-0.5 rounded border font-semibold transition-colors cursor-pointer tabular-nums ${
                        draft.price === String(p)
                          ? 'bg-heritage-red text-heritage-paper border-heritage-red'
                          : 'bg-heritage-surface text-heritage-indigo hover:bg-heritage-border/40 border-heritage-border'
                      }`}
                    >
                      {p / 1000000}tr
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="sku-form-material"
                  className="block text-sm font-bold text-heritage-inkDark mb-1.5"
                >
                  {t('artisanStudio.sku.form.material')}
                </label>
                <input
                  id="sku-form-material"
                  type="text"
                  value={draft.materialInfo}
                  onChange={(e) => saveDraft({ materialInfo: e.target.value })}
                  placeholder={t('artisanStudio.sku.form.materialPlaceholder')}
                  className={inputClass}
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {materialPresets.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => saveDraft({ materialInfo: m })}
                      className="text-xs px-2 py-0.5 rounded bg-heritage-surface hover:bg-heritage-border/40 text-heritage-indigo border border-heritage-border cursor-pointer"
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="sku-form-dimensions"
                  className="block text-sm font-bold text-heritage-inkDark mb-1.5"
                >
                  {t('artisanStudio.sku.form.dimensions')}
                </label>
                <input
                  id="sku-form-dimensions"
                  type="text"
                  value={draft.dimensions}
                  onChange={(e) => saveDraft({ dimensions: e.target.value })}
                  placeholder={t('artisanStudio.sku.form.dimensionsPlaceholder')}
                  className={inputClass}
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
              label={t('artisanStudio.sku.form.dropzoneLabel')}
              helperText={t('artisanStudio.sku.form.dropzoneHelper')}
            />

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <label
                  htmlFor="sku-form-story"
                  className="text-sm font-bold text-heritage-inkDark flex items-center gap-2"
                >
                  <span>{t('artisanStudio.sku.form.story')}</span>
                  {isListening && (
                    <span className="text-xs text-heritage-danger font-bold">
                      {t('artisanStudio.sku.form.storyRecording')}
                    </span>
                  )}
                </label>
                <button
                  type="button"
                  onClick={toggleSpeech}
                  className={`min-h-[44px] text-sm font-bold px-4 py-1.5 rounded-lg border transition-colors flex items-center gap-1.5 cursor-pointer ${
                    isListening
                      ? 'bg-heritage-danger text-heritage-paper border-heritage-danger'
                      : 'bg-heritage-surfaceElevated text-heritage-red border-heritage-red/40 hover:bg-heritage-surface'
                  }`}
                >
                  <Mic className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {isListening
                      ? t('artisanStudio.sku.form.storyStop')
                      : t('artisanStudio.sku.form.storyMic')}
                  </span>
                </button>
              </div>

              {!isSpeechSupported && (
                <p className="text-xs text-heritage-subtext m-0">
                  {t('artisanStudio.speechUnsupportedHint')}
                </p>
              )}

              <textarea
                id="sku-form-story"
                rows={3}
                value={draft.artisanStory}
                onChange={(e) => saveDraft({ artisanStory: e.target.value })}
                placeholder={t('artisanStudio.sku.form.storyPlaceholder')}
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="sku-form-video"
                className="text-sm font-bold text-heritage-inkDark block"
              >
                {t('artisanStudio.sku.form.video')}
              </label>
              <input
                id="sku-form-video"
                type="text"
                value={videoUrl}
                onChange={(e) => {
                  setVideoUrl(e.target.value);
                  saveDraft({ videoUrl: e.target.value });
                }}
                placeholder="https://commons.wikimedia.org/…"
                className={inputClass}
              />
            </div>

            <div className="pt-4 border-t border-heritage-border flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={isSubmittingSku}
                onClick={() => setIsModalOpen(false)}
                className="min-h-[48px] px-6 py-2.5 rounded-lg text-base font-semibold text-heritage-inkDark bg-heritage-surfaceElevated hover:bg-heritage-surface border border-heritage-border transition-colors cursor-pointer disabled:opacity-50"
              >
                {t('common.exit')}
              </button>

              <button
                type="submit"
                disabled={isSubmittingSku}
                className="min-h-[48px] px-8 py-2.5 rounded-lg bg-heritage-red hover:bg-heritage-hoverRed text-heritage-paper font-bold text-base transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <PlusCircle className="w-4 h-4 text-heritage-goldLight" aria-hidden="true" />
                <span>{isSubmittingSku ? t('modal.saving') : t('common.save')}</span>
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
          toast.success(t('artisanStudio.qrRecognized', { code: scannedCode }));
        }}
      />
    </div>
  );
};
