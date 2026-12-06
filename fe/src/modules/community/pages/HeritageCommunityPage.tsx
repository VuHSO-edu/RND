import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Compass,
  Heart,
  BookOpen,
  Clock,
  Users,
  MapPin,
  CheckCircle2,
  QrCode,
  ArrowRight,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import {
  heritageTourApi,
  heritageCrowdfundingApi,
  heritageArticleApi,
  TourDetail,
  CrowdfundingSummary,
  ArticleSummary,
  ArticleDetail,
  BookTourPayload,
  BookingResponse,
  DonatePayload,
  DonateResponse,
} from '../../../services/heritageCommunityApi';
import { HeritageModal } from '../../../components/ui/HeritageModal';
import { HeritagePageHeader } from '../../../components/ui/HeritagePageHeader';
import { HeritageStepGuide } from '../../../components/ui/HeritageStepGuide';
import { SmartImage } from '../../../components/common/SmartImage';
import { VIETNAM_VILLAGE_IMAGES } from '../../../constants/vietnamHeritageMedia';
import { useAuthStore } from '../../../stores/useAuthStore';

type CommunityTab = 'TOURS' | 'CROWDFUNDING' | 'STORIES';

function extractErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof Error && err.message) return err.message;
  if (typeof err === 'object' && err !== null && 'message' in err) {
    const msg = (err as { message?: unknown }).message;
    if (typeof msg === 'string' && msg) return msg;
  }
  return fallback;
}

export const HeritageCommunityPage: React.FC = () => {
  const { t } = useTranslation('portals');
  const { slug } = useParams<{ slug?: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const [activeTab, setActiveTab] = useState<CommunityTab>(() =>
    location.pathname.startsWith('/stories') ? 'STORIES' : 'TOURS'
  );

  // Tours state
  const [tours, setTours] = useState<TourDetail[]>([]);
  const [isToursLoading, setIsToursLoading] = useState(false);
  const [toursError, setToursError] = useState<string | null>(null);
  const [selectedTour, setSelectedTour] = useState<TourDetail | null>(null);
  const [isBookModalOpen, setIsBookModalOpen] = useState(false);
  const [bookModalError, setBookModalError] = useState<string | null>(null);
  const [bookPayload, setBookPayload] = useState<BookTourPayload>({
    tourId: '',
    customerName: user?.fullName || '',
    customerPhone: user?.phone || '',
    customerEmail: user?.email || '',
    bookingDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    sessionTime: 'MORNING',
    numberOfParticipants: 1,
  });
  const [bookingResult, setBookingResult] = useState<BookingResponse | null>(null);
  const [isSubmittingBooking, setIsSubmittingBooking] = useState(false);

  // Crowdfunding state
  const [campaigns, setCampaigns] = useState<CrowdfundingSummary[]>([]);
  const [isCampaignsLoading, setIsCampaignsLoading] = useState(false);
  const [campaignsError, setCampaignsError] = useState<string | null>(null);
  const [selectedCampaign, setSelectedCampaign] = useState<CrowdfundingSummary | null>(null);
  const [isDonateModalOpen, setIsDonateModalOpen] = useState(false);
  const [donateModalError, setDonateModalError] = useState<string | null>(null);
  const [donatePayload, setDonatePayload] = useState<DonatePayload>({
    donorName: user?.fullName || t('community.donateModal.defaultDonor'),
    donorEmail: user?.email || '',
    amount: 200000,
    isAnonymous: false,
    message: t('community.donateModal.defaultMessage'),
  });
  const [donateResult, setDonateResult] = useState<DonateResponse | null>(null);
  const [isSubmittingDonate, setIsSubmittingDonate] = useState(false);

  // Articles state
  const [articles, setArticles] = useState<ArticleSummary[]>([]);
  const [isArticlesLoading, setIsArticlesLoading] = useState(false);
  const [articlesError, setArticlesError] = useState<string | null>(null);
  const [articleDetailError, setArticleDetailError] = useState<string | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<ArticleDetail | null>(null);
  const [isArticleModalOpen, setIsArticleModalOpen] = useState(false);

  const fetchTours = useCallback(async () => {
    setIsToursLoading(true);
    setToursError(null);
    try {
      const data = await heritageTourApi.getTours();
      setTours(data);
    } catch (err: unknown) {
      setToursError(extractErrorMessage(err, t('common.offlineAlertTitle')));
    } finally {
      setIsToursLoading(false);
    }
  }, [t]);

  const fetchCampaigns = useCallback(async () => {
    setIsCampaignsLoading(true);
    setCampaignsError(null);
    try {
      const data = await heritageCrowdfundingApi.getCampaigns();
      setCampaigns(data);
    } catch (err: unknown) {
      setCampaignsError(extractErrorMessage(err, t('common.offlineAlertTitle')));
    } finally {
      setIsCampaignsLoading(false);
    }
  }, [t]);

  const fetchArticles = useCallback(async () => {
    setIsArticlesLoading(true);
    setArticlesError(null);
    try {
      const data = await heritageArticleApi.getArticles();
      setArticles(data.content || []);
    } catch (err: unknown) {
      setArticlesError(extractErrorMessage(err, t('common.offlineAlertTitle')));
    } finally {
      setIsArticlesLoading(false);
    }
  }, [t]);

  useEffect(() => {
    void fetchTours();
    void fetchCampaigns();
    void fetchArticles();
  }, [fetchTours, fetchCampaigns, fetchArticles]);

  const handleViewArticle = useCallback(
    async (articleSlug: string) => {
      setArticleDetailError(null);
      try {
        const detail = await heritageArticleApi.getArticleBySlug(articleSlug);
        setSelectedArticle(detail);
        setIsArticleModalOpen(true);
      } catch (err: unknown) {
        setArticleDetailError(extractErrorMessage(err, t('community.articleLoadError')));
      }
    },
    [t]
  );

  useEffect(() => {
    if (location.pathname.startsWith('/stories')) {
      setActiveTab('STORIES');
    }
    if (slug) {
      setActiveTab('STORIES');
      void handleViewArticle(slug);
    }
  }, [slug, location.pathname, handleViewArticle]);

  const handleCloseArticleModal = () => {
    setIsArticleModalOpen(false);
    if (slug) {
      navigate('/stories', { replace: true });
    }
  };

  const handleOpenBookTour = (tour: TourDetail) => {
    setSelectedTour(tour);
    setBookModalError(null);
    setBookPayload((prev) => ({
      ...prev,
      tourId: tour.id,
      customerName: user?.fullName || prev.customerName,
      customerPhone: user?.phone || prev.customerPhone,
    }));
    setBookingResult(null);
    setIsBookModalOpen(true);
  };

  const handleSubmitBooking = async () => {
    setBookModalError(null);
    if (!bookPayload.customerName.trim() || !bookPayload.customerPhone.trim()) {
      setBookModalError(t('community.bookModal.missingInfo'));
      return;
    }

    setIsSubmittingBooking(true);
    try {
      const res = await heritageTourApi.bookTour({
        ...bookPayload,
        customerName: bookPayload.customerName.trim(),
        customerPhone: bookPayload.customerPhone.trim(),
        customerEmail: bookPayload.customerEmail?.trim(),
      });
      setBookingResult(res);
    } catch (err: unknown) {
      setBookModalError(extractErrorMessage(err, t('community.bookModal.bookError')));
    } finally {
      setIsSubmittingBooking(false);
    }
  };

  const handleOpenDonate = (campaign: CrowdfundingSummary) => {
    setSelectedCampaign(campaign);
    setDonateModalError(null);
    setDonatePayload((prev) => ({
      ...prev,
      donorName: user?.fullName || t('community.donateModal.defaultDonor'),
    }));
    setDonateResult(null);
    setIsDonateModalOpen(true);
  };

  const handleSubmitDonate = async () => {
    if (!selectedCampaign) return;
    setDonateModalError(null);
    if (donatePayload.amount < 10000) {
      setDonateModalError(t('community.donateModal.minAmountWarning'));
      return;
    }

    setIsSubmittingDonate(true);
    try {
      const res = await heritageCrowdfundingApi.donate(selectedCampaign.id, {
        ...donatePayload,
        donorName: donatePayload.donorName.trim(),
        message: donatePayload.message?.trim(),
      });
      setDonateResult(res);
      void fetchCampaigns();
    } catch (err: unknown) {
      setDonateModalError(extractErrorMessage(err, t('community.donateModal.donateError')));
    } finally {
      setIsSubmittingDonate(false);
    }
  };

  const inputClass =
    'w-full px-3 py-2 text-sm text-heritage-indigo bg-heritage-surfaceElevated border border-heritage-border rounded-lg focus:outline-none focus:border-heritage-indigo';

  const renderLoadingSkeletons = () => (
    <div
      role="status"
      aria-live="polite"
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
    >
      <span className="sr-only">{t('community.loadingList')}</span>
      {[1, 2, 3].map((idx) => (
        <div
          key={idx}
          className="bg-heritage-surfaceElevated rounded-xl border border-heritage-border overflow-hidden h-80 flex flex-col justify-between"
        >
          <div className="h-44 bg-heritage-surface" />
          <div className="p-5 space-y-3">
            <div className="h-4 w-1/3 bg-heritage-surface rounded" />
            <div className="h-5 w-4/5 bg-heritage-surface rounded" />
            <div className="h-10 w-full bg-heritage-paperWarm rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6 font-sans">
      <HeritagePageHeader
        breadcrumbs={[{ label: t('community.breadcrumb') }]}
        title={t('community.title')}
        subtitle={t('community.subtitle')}
      />

      <HeritageStepGuide
        storageKey="community_guide"
        title={t('community.guideTitle')}
        steps={[
          {
            stepNumber: 1,
            title: t('community.steps.step1Title'),
            description: t('community.steps.step1Desc'),
          },
          {
            stepNumber: 2,
            title: t('community.steps.step2Title'),
            description: t('community.steps.step2Desc'),
          },
          {
            stepNumber: 3,
            title: t('community.steps.step3Title'),
            description: t('community.steps.step3Desc'),
          },
        ]}
      />

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-1.5 bg-heritage-surface rounded-xl border border-heritage-border">
        <button
          type="button"
          onClick={() => setActiveTab('TOURS')}
          className={`flex-1 min-h-[48px] px-4 rounded-lg font-bold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap ${
            activeTab === 'TOURS'
              ? 'bg-heritage-red text-heritage-paper'
              : 'text-heritage-ink hover:bg-heritage-surfaceElevated'
          }`}
        >
          <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{t('community.tabs.tours', { count: tours.length })}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('CROWDFUNDING')}
          className={`flex-1 min-h-[48px] px-4 rounded-lg font-bold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap ${
            activeTab === 'CROWDFUNDING'
              ? 'bg-heritage-red text-heritage-paper'
              : 'text-heritage-ink hover:bg-heritage-surfaceElevated'
          }`}
        >
          <Heart className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{t('community.tabs.crowdfunding', { count: campaigns.length })}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('STORIES')}
          className={`flex-1 min-h-[48px] px-4 rounded-lg font-bold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap ${
            activeTab === 'STORIES'
              ? 'bg-heritage-red text-heritage-paper'
              : 'text-heritage-ink hover:bg-heritage-surfaceElevated'
          }`}
        >
          <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{t('community.tabs.stories', { count: articles.length })}</span>
        </button>
      </div>

      {/* TAB 1: TOURS & WORKSHOP */}
      {activeTab === 'TOURS' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-heading font-bold text-base text-heritage-indigo">
              {t('community.toursHeading')}
            </h2>
            <button
              type="button"
              onClick={fetchTours}
              className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-heritage-subtext hover:text-heritage-indigo rounded-lg hover:bg-heritage-surface transition-colors cursor-pointer"
              title={t('common.refresh')}
              aria-label={t('common.refresh')}
            >
              <RefreshCw className={`w-4 h-4 ${isToursLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>

          {toursError && (
            <div
              role="alert"
              className="p-4 rounded-xl bg-heritage-danger/10 border border-heritage-danger/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-heritage-danger"
            >
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>
                  {toursError}. {t('common.offlineAlertDesc')}
                </span>
              </div>
              <button
                type="button"
                onClick={fetchTours}
                className="px-4 py-1.5 rounded-lg bg-heritage-surfaceElevated border border-heritage-border text-heritage-indigo text-xs font-semibold hover:bg-heritage-surface transition-colors cursor-pointer shrink-0"
              >
                {t('common.retry')}
              </button>
            </div>
          )}

          {isToursLoading ? (
            renderLoadingSkeletons()
          ) : !toursError && tours.length === 0 ? (
            <div className="bg-heritage-surfaceElevated rounded-xl border border-dashed border-heritage-border p-12 text-center text-sm text-heritage-subtext">
              {t('community.emptyTours')}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {tours.map((tour) => (
                <div
                  key={tour.id}
                  className="bg-heritage-surfaceElevated rounded-xl border border-heritage-border overflow-hidden shadow-heritage-card flex flex-col justify-between"
                >
                  <div className="relative h-48 bg-heritage-surface overflow-hidden">
                    <SmartImage
                      src={tour.images?.[0] || VIETNAM_VILLAGE_IMAGES.BAT_TRANG}
                      alt={tour.title}
                      fallbackCategory="GOM_SU"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 left-3 bg-heritage-indigo/90 px-2.5 py-1 rounded text-xs font-semibold text-heritage-paper flex items-center gap-1 tabular-nums">
                      <Clock className="w-3 h-3 text-heritage-goldLight" aria-hidden="true" />
                      <span>{t('community.hoursUnit', { hours: tour.durationHours })}</span>
                    </div>
                  </div>

                  <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                    <div className="space-y-1.5">
                      <p className="text-xs font-semibold text-heritage-subtext flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-heritage-red shrink-0" aria-hidden="true" />
                        <span>{tour.villageName || t('community.defaultVillage')}</span>
                      </p>
                      <h3 className="font-bold text-base text-heritage-indigo leading-snug">
                        {tour.title}
                      </h3>
                      <p className="text-xs text-heritage-subtext line-clamp-2">
                        {tour.description || t('community.defaultTourDesc')}
                      </p>
                    </div>

                    <div className="space-y-2.5 pt-2 border-t border-heritage-border">
                      <div className="flex items-center justify-between text-xs gap-2">
                        <span className="text-heritage-subtext flex items-center gap-1 tabular-nums">
                          <Users className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t('community.slotsLimit', { count: tour.maxSlotsPerSession })}</span>
                        </span>
                        <span className="font-bold text-base text-heritage-red tabular-nums">
                          {Number(tour.pricePerPerson).toLocaleString('vi-VN')} đ
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleOpenBookTour(tour)}
                        className="w-full min-h-[44px] rounded-lg bg-heritage-red hover:bg-heritage-hoverRed text-heritage-paper font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                      >
                        <QrCode className="w-4 h-4 text-heritage-goldLight" aria-hidden="true" />
                        <span>{t('community.bookButton')}</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: GÂY QUỸ BẢO TỒN */}
      {activeTab === 'CROWDFUNDING' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-heading font-bold text-base text-heritage-indigo">
              {t('community.crowdfundingHeading')}
            </h2>
            <button
              type="button"
              onClick={fetchCampaigns}
              className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-heritage-subtext hover:text-heritage-indigo rounded-lg hover:bg-heritage-surface transition-colors cursor-pointer"
              title={t('common.refresh')}
              aria-label={t('common.refresh')}
            >
              <RefreshCw className={`w-4 h-4 ${isCampaignsLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>

          {campaignsError && (
            <div
              role="alert"
              className="p-4 rounded-xl bg-heritage-danger/10 border border-heritage-danger/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-heritage-danger"
            >
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>
                  {campaignsError}. {t('common.offlineAlertDesc')}
                </span>
              </div>
              <button
                type="button"
                onClick={fetchCampaigns}
                className="px-4 py-1.5 rounded-lg bg-heritage-surfaceElevated border border-heritage-border text-heritage-indigo text-xs font-semibold hover:bg-heritage-surface transition-colors cursor-pointer shrink-0"
              >
                {t('common.retry')}
              </button>
            </div>
          )}

          {isCampaignsLoading ? (
            renderLoadingSkeletons()
          ) : !campaignsError && campaigns.length === 0 ? (
            <div className="bg-heritage-surfaceElevated rounded-xl border border-dashed border-heritage-border p-12 text-center text-sm text-heritage-subtext">
              {t('community.emptyCampaigns')}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {campaigns.map((camp) => {
                const target = camp.targetAmount && camp.targetAmount > 0 ? camp.targetAmount : 1;
                const current = camp.currentAmount || 0;
                const percent = Math.min(100, Math.round((current / target) * 100));

                return (
                  <div
                    key={camp.id}
                    className="bg-heritage-surfaceElevated rounded-xl border border-heritage-border overflow-hidden shadow-heritage-card flex flex-col justify-between"
                  >
                    <div className="relative h-48 bg-heritage-surface overflow-hidden">
                      <SmartImage
                        src={camp.coverImageUrl || VIETNAM_VILLAGE_IMAGES.BAT_TRANG}
                        alt={camp.title}
                        fallbackCategory="VILLAGE"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-3 right-3 bg-heritage-red text-heritage-paper px-2.5 py-0.5 rounded text-xs font-bold tabular-nums">
                        {t('community.daysRemaining', { days: camp.daysRemaining })}
                      </div>
                    </div>

                    <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
                      <div className="space-y-1">
                        <p className="text-xs font-semibold text-heritage-subtext">
                          {camp.villageName || t('community.defaultVillage')}
                        </p>
                        <h3 className="font-bold text-base text-heritage-indigo leading-snug">
                          {camp.title}
                        </h3>
                      </div>

                      <div className="space-y-2.5">
                        <div className="w-full bg-heritage-surface rounded-full h-2.5 overflow-hidden">
                          <div
                            className="bg-heritage-celadon h-2.5 rounded-full origin-left transition-transform duration-300"
                            style={{ transform: `scaleX(${percent / 100})` }}
                          />
                        </div>

                        <div className="flex items-center justify-between text-xs tabular-nums">
                          <span className="font-bold text-heritage-celadon">
                            {t('community.goalPercent', { percent })}
                          </span>
                          <span className="text-heritage-subtext">
                            {t('community.donorsCount', { count: camp.donorsCount })}
                          </span>
                        </div>

                        <div className="flex items-center justify-between text-xs pt-2 border-t border-heritage-border tabular-nums">
                          <div>
                            <span className="text-heritage-subtext block">
                              {t('community.raisedLabel')}
                            </span>
                            <span className="font-bold text-sm text-heritage-red">
                              {Number(camp.currentAmount).toLocaleString('vi-VN')} đ
                            </span>
                          </div>
                          <div className="text-right">
                            <span className="text-heritage-subtext block">
                              {t('community.goalLabel')}
                            </span>
                            <span className="font-semibold text-xs text-heritage-ink">
                              {Number(camp.targetAmount).toLocaleString('vi-VN')} đ
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleOpenDonate(camp)}
                          className="w-full min-h-[44px] rounded-lg bg-heritage-celadon hover:bg-heritage-celadonHover text-heritage-paper font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                        >
                          <Heart className="w-4 h-4 text-heritage-goldLight" aria-hidden="true" />
                          <span>{t('community.donateButton')}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: TẠP CHÍ VĂN HÓA */}
      {activeTab === 'STORIES' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-heading font-bold text-base text-heritage-indigo">
              {t('community.storiesHeading')}
            </h2>
            <button
              type="button"
              onClick={fetchArticles}
              className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-heritage-subtext hover:text-heritage-indigo rounded-lg hover:bg-heritage-surface transition-colors cursor-pointer"
              title={t('common.refresh')}
              aria-label={t('common.refresh')}
            >
              <RefreshCw className={`w-4 h-4 ${isArticlesLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>

          {articleDetailError && (
            <div
              role="alert"
              className="p-4 rounded-xl bg-heritage-danger/10 border border-heritage-danger/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-heritage-danger"
            >
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>
                  {articleDetailError}. {t('common.offlineAlertDesc')}
                </span>
              </div>
              {slug && (
                <button
                  type="button"
                  onClick={() => void handleViewArticle(slug)}
                  className="px-4 py-1.5 rounded-lg bg-heritage-surfaceElevated border border-heritage-border text-heritage-indigo text-xs font-semibold hover:bg-heritage-surface transition-colors cursor-pointer shrink-0"
                >
                  {t('common.retry')}
                </button>
              )}
            </div>
          )}

          {articlesError && (
            <div
              role="alert"
              className="p-4 rounded-xl bg-heritage-danger/10 border border-heritage-danger/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-heritage-danger"
            >
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>
                  {articlesError}. {t('common.offlineAlertDesc')}
                </span>
              </div>
              <button
                type="button"
                onClick={fetchArticles}
                className="px-4 py-1.5 rounded-lg bg-heritage-surfaceElevated border border-heritage-border text-heritage-indigo text-xs font-semibold hover:bg-heritage-surface transition-colors cursor-pointer shrink-0"
              >
                {t('common.retry')}
              </button>
            </div>
          )}

          {isArticlesLoading ? (
            renderLoadingSkeletons()
          ) : !articlesError && articles.length === 0 ? (
            <div className="bg-heritage-surfaceElevated rounded-xl border border-dashed border-heritage-border p-12 text-center text-sm text-heritage-subtext">
              {t('community.emptyStories')}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {articles.map((art) => (
                <button
                  key={art.id}
                  type="button"
                  onClick={() => handleViewArticle(art.slug)}
                  className="text-left w-full bg-heritage-surfaceElevated rounded-xl border border-heritage-border overflow-hidden shadow-heritage-card hover:border-heritage-bronze transition-colors cursor-pointer flex flex-col justify-between"
                >
                  <div className="h-44 w-full bg-heritage-surface overflow-hidden">
                    <SmartImage
                      src={art.coverImageUrl || VIETNAM_VILLAGE_IMAGES.BAT_TRANG}
                      alt={art.title}
                      fallbackCategory="VILLAGE"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-5 space-y-2 flex-1 flex flex-col justify-between w-full">
                    <div className="space-y-1">
                      <span className="text-xs font-semibold text-heritage-bronze block">
                        {art.craftVillageName || t('community.defaultStoryTag')}
                      </span>
                      <h3 className="font-bold text-base text-heritage-indigo line-clamp-2 leading-snug">
                        {art.title}
                      </h3>
                      <p className="text-xs text-heritage-subtext line-clamp-2">{art.excerpt}</p>
                    </div>
                    <div className="pt-2 border-t border-heritage-border flex items-center justify-between text-xs text-heritage-subtext w-full">
                      <span>
                        {art.artisanName ? `${t('community.artisanPrefix')} ${art.artisanName}` : ''}
                      </span>
                      <span className="flex items-center gap-1 text-heritage-red font-bold shrink-0">
                        <span>{t('community.readMore')}</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Modal Đặt Vé Tour */}
      <HeritageModal
        isOpen={isBookModalOpen}
        onClose={() => setIsBookModalOpen(false)}
        title={
          selectedTour
            ? t('community.bookModal.titleWithTour', { title: selectedTour.title })
            : t('community.bookModal.titleDefault')
        }
        isDirty={!bookingResult && Boolean(bookPayload.customerName.trim() || bookPayload.customerPhone.trim())}
        maxWidth="md"
        showFooter={!bookingResult}
        onSave={handleSubmitBooking}
        saveLabel={t('common.save')}
        cancelLabel={t('common.exit')}
        saveLoading={isSubmittingBooking}
      >
        {bookingResult ? (
          <div className="p-4 text-center space-y-4">
            <CheckCircle2 className="w-16 h-16 text-heritage-success mx-auto" aria-hidden="true" />
            <h3 className="text-base font-bold text-heritage-indigo">
              {bookingResult.message || t('community.bookModal.successFallback')}
            </h3>
            <p className="text-sm text-heritage-subtext">
              {t('community.bookModal.bookingCode')}{' '}
              <span className="font-mono font-bold text-heritage-indigo">{bookingResult.bookingId}</span>
            </p>

            {bookingResult.vietQrUrl && (
              <div className="p-3 bg-heritage-surfaceElevated rounded-xl border border-heritage-border inline-block">
                <img
                  src={bookingResult.vietQrUrl}
                  alt={t('community.bookModal.vietQrAlt', { id: bookingResult.bookingId })}
                  className="w-48 h-48 mx-auto object-contain rounded-lg"
                />
                <p className="text-xs text-heritage-subtext mt-2">{t('community.bookModal.vietQrHint')}</p>
              </div>
            )}

            <div className="text-xs text-heritage-indigo bg-heritage-surface p-3 rounded-xl border border-heritage-border">
              {t('community.bookModal.emailTicketNote')}
            </div>

            <button
              type="button"
              onClick={() => setIsBookModalOpen(false)}
              className="px-6 py-2.5 rounded-lg bg-heritage-red hover:bg-heritage-hoverRed text-heritage-paper font-bold text-base transition-colors cursor-pointer"
            >
              {t('common.exit')}
            </button>
          </div>
        ) : (
          <div className="space-y-4 text-sm font-sans">
            {bookModalError && (
              <div
                role="alert"
                className="p-3 rounded-lg bg-heritage-danger/10 border border-heritage-danger/30 text-heritage-danger text-xs flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{bookModalError}</span>
              </div>
            )}

            <div className="p-3 bg-heritage-surface border border-heritage-border rounded-xl text-heritage-indigo flex items-center gap-2 text-xs">
              <Clock className="w-4 h-4 text-heritage-bronze shrink-0" aria-hidden="true" />
              <span>{t('community.bookModal.holdNotice')}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="community-book-name"
                  className="block text-[13px] font-bold text-heritage-inkDark mb-1"
                >
                  {t('community.bookModal.customerName')} <span className="text-heritage-danger">*</span>
                </label>
                <input
                  id="community-book-name"
                  type="text"
                  value={bookPayload.customerName}
                  onChange={(e) => setBookPayload({ ...bookPayload, customerName: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="community-book-phone"
                  className="block text-[13px] font-bold text-heritage-inkDark mb-1"
                >
                  {t('community.bookModal.customerPhone')} <span className="text-heritage-danger">*</span>
                </label>
                <input
                  id="community-book-phone"
                  type="tel"
                  value={bookPayload.customerPhone}
                  onChange={(e) => setBookPayload({ ...bookPayload, customerPhone: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="community-book-email"
                className="block text-[13px] font-bold text-heritage-inkDark mb-1"
              >
                {t('community.bookModal.customerEmail')}
              </label>
              <input
                id="community-book-email"
                type="email"
                value={bookPayload.customerEmail}
                onChange={(e) => setBookPayload({ ...bookPayload, customerEmail: e.target.value })}
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label
                  htmlFor="community-book-date"
                  className="block text-[13px] font-bold text-heritage-inkDark mb-1"
                >
                  {t('community.bookModal.bookingDate')}
                </label>
                <input
                  id="community-book-date"
                  type="date"
                  value={bookPayload.bookingDate}
                  onChange={(e) => setBookPayload({ ...bookPayload, bookingDate: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="community-book-session"
                  className="block text-[13px] font-bold text-heritage-inkDark mb-1"
                >
                  {t('community.bookModal.sessionTime')}
                </label>
                <select
                  id="community-book-session"
                  value={bookPayload.sessionTime}
                  onChange={(e) =>
                    setBookPayload({
                      ...bookPayload,
                      sessionTime: e.target.value as 'MORNING' | 'AFTERNOON',
                    })
                  }
                  className={inputClass}
                >
                  <option value="MORNING">{t('community.bookModal.morning')}</option>
                  <option value="AFTERNOON">{t('community.bookModal.afternoon')}</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="community-book-guests"
                  className="block text-[13px] font-bold text-heritage-inkDark mb-1"
                >
                  {t('community.bookModal.participants')}
                </label>
                <input
                  id="community-book-guests"
                  type="number"
                  min={1}
                  max={10}
                  value={bookPayload.numberOfParticipants}
                  onChange={(e) =>
                    setBookPayload({
                      ...bookPayload,
                      numberOfParticipants: Math.max(1, Number(e.target.value)),
                    })
                  }
                  className={`${inputClass} tabular-nums`}
                />
              </div>
            </div>

            {selectedTour && (
              <div className="pt-2 border-t border-heritage-border flex items-center justify-between">
                <span className="font-bold text-heritage-subtext">
                  {t('community.bookModal.totalAmount')}
                </span>
                <span className="font-bold text-base text-heritage-red tabular-nums">
                  {(Number(selectedTour.pricePerPerson) * bookPayload.numberOfParticipants).toLocaleString(
                    'vi-VN'
                  )}{' '}
                  đ
                </span>
              </div>
            )}
          </div>
        )}
      </HeritageModal>

      {/* Modal Ủng Hộ Gây Quỹ */}
      <HeritageModal
        isOpen={isDonateModalOpen}
        onClose={() => setIsDonateModalOpen(false)}
        title={
          selectedCampaign
            ? t('community.donateModal.titleWithCampaign', { title: selectedCampaign.title })
            : t('community.donateModal.titleDefault')
        }
        isDirty={!donateResult && Boolean(donatePayload.amount !== 200000)}
        maxWidth="md"
        showFooter={!donateResult}
        onSave={handleSubmitDonate}
        saveLabel={t('common.save')}
        cancelLabel={t('common.exit')}
        saveLoading={isSubmittingDonate}
      >
        {donateResult ? (
          <div className="p-4 text-center space-y-4">
            <Heart className="w-16 h-16 text-heritage-red mx-auto" aria-hidden="true" />
            <h3 className="text-base font-bold text-heritage-indigo">
              {donateResult.thankYouMessage || t('community.donateModal.thankYouFallback')}
            </h3>
            <p className="text-sm text-heritage-subtext">
              {t('community.donateModal.txCode')}{' '}
              <span className="font-mono font-bold text-heritage-indigo">{donateResult.donationId}</span>
            </p>

            {donateResult.vietQrPayload && (
              <div className="p-3 bg-heritage-surfaceElevated rounded-xl border border-heritage-border inline-block">
                <img
                  src={`https://api.vietqr.io/image/970436-0011002345678-compact2.png?amount=${donateResult.amount}&addInfo=GAYQUY%20${donateResult.donationId}`}
                  alt={t('community.donateModal.vietQrAlt', { id: donateResult.donationId })}
                  className="w-48 h-48 mx-auto object-contain rounded-lg"
                />
                <p className="text-xs text-heritage-subtext mt-2">
                  {t('community.donateModal.vietQrHint')}
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setIsDonateModalOpen(false)}
              className="px-6 py-2.5 rounded-lg bg-heritage-red hover:bg-heritage-hoverRed text-heritage-paper font-bold text-base transition-colors cursor-pointer"
            >
              {t('common.exit')}
            </button>
          </div>
        ) : (
          <div className="space-y-4 text-sm font-sans">
            {donateModalError && (
              <div
                role="alert"
                className="p-3 rounded-lg bg-heritage-danger/10 border border-heritage-danger/30 text-heritage-danger text-xs flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{donateModalError}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="community-donate-name"
                className="block text-[13px] font-bold text-heritage-inkDark mb-1"
              >
                {t('community.donateModal.donorName')}
              </label>
              <input
                id="community-donate-name"
                type="text"
                value={donatePayload.donorName}
                onChange={(e) => setDonatePayload({ ...donatePayload, donorName: e.target.value })}
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="community-donate-amount"
                className="block text-[13px] font-bold text-heritage-inkDark mb-1"
              >
                {t('community.donateModal.amount')} <span className="text-heritage-danger">*</span>
              </label>
              <div className="grid grid-cols-4 gap-2 mb-2">
                {[50000, 100000, 200000, 500000].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setDonatePayload({ ...donatePayload, amount: amt })}
                    className={`py-1.5 rounded-lg border text-xs font-bold transition-colors cursor-pointer tabular-nums ${
                      donatePayload.amount === amt
                        ? 'bg-heritage-red text-heritage-paper border-heritage-red'
                        : 'border-heritage-border text-heritage-indigo bg-heritage-surfaceElevated hover:bg-heritage-surface'
                    }`}
                  >
                    {amt / 1000}k
                  </button>
                ))}
              </div>
              <input
                id="community-donate-amount"
                type="number"
                value={donatePayload.amount}
                onChange={(e) =>
                  setDonatePayload({ ...donatePayload, amount: Math.max(0, Number(e.target.value)) })
                }
                className={`${inputClass} font-bold tabular-nums`}
              />
            </div>

            <div>
              <label
                htmlFor="community-donate-message"
                className="block text-[13px] font-bold text-heritage-inkDark mb-1"
              >
                {t('community.donateModal.messageLabel')}
              </label>
              <textarea
                id="community-donate-message"
                value={donatePayload.message}
                onChange={(e) => setDonatePayload({ ...donatePayload, message: e.target.value })}
                className={`${inputClass} h-16`}
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="isAnonymous"
                checked={donatePayload.isAnonymous}
                onChange={(e) => setDonatePayload({ ...donatePayload, isAnonymous: e.target.checked })}
                className="rounded border-heritage-border text-heritage-red"
              />
              <label htmlFor="isAnonymous" className="text-xs text-heritage-subtext cursor-pointer">
                {t('community.donateModal.anonymousLabel')}
              </label>
            </div>
          </div>
        )}
      </HeritageModal>

      {/* Modal Chi Tiết Tạp Chí */}
      <HeritageModal
        isOpen={isArticleModalOpen}
        onClose={handleCloseArticleModal}
        title={selectedArticle?.title || t('community.articleModal.defaultTitle')}
        maxWidth="2xl"
      >
        {selectedArticle && (
          <div className="space-y-4 text-sm font-sans">
            {selectedArticle.coverImageUrl && (
              <SmartImage
                src={selectedArticle.coverImageUrl}
                alt={selectedArticle.title}
                fallbackCategory="ARTISAN"
                className="w-full h-64 object-cover rounded-xl"
              />
            )}
            <div className="space-y-2">
              <h2 className="text-xl font-heading font-bold text-heritage-indigo">
                {selectedArticle.title}
              </h2>
              <div className="text-xs text-heritage-subtext flex items-center gap-3 flex-wrap">
                {selectedArticle.publishedAt && (
                  <span className="tabular-nums">
                    {new Date(selectedArticle.publishedAt).toLocaleDateString('vi-VN')}
                  </span>
                )}
                {selectedArticle.craftVillage && (
                  <span>
                    {t('community.villagePrefix')} {selectedArticle.craftVillage.name}
                  </span>
                )}
                {selectedArticle.artisan && (
                  <span>
                    {t('community.artisanPrefix')} {selectedArticle.artisan.name}
                  </span>
                )}
              </div>
            </div>

            <div className="text-heritage-ink leading-relaxed text-sm whitespace-pre-line border-t border-heritage-border pt-3">
              {selectedArticle.content}
            </div>

            {selectedArticle.videoInterviewUrl && (
              <div className="p-3 bg-heritage-surface rounded-xl border border-heritage-border space-y-1">
                <span className="font-bold text-heritage-indigo block text-xs">
                  {t('community.videoDocLabel')}
                </span>
                <p className="text-sm">
                  <a
                    href={selectedArticle.videoInterviewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-heritage-red underline hover:text-heritage-hoverRed break-all"
                  >
                    {selectedArticle.videoInterviewUrl}
                  </a>
                </p>
              </div>
            )}
          </div>
        )}
      </HeritageModal>
    </div>
  );
};
