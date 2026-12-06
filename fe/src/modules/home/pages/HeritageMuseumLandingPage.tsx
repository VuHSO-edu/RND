import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Compass,
  ShoppingBag,
  ArrowRight,
  ShieldCheck,
  QrCode,
  Play,
  Eye,
  MapPin,
  ChevronRight,
  Hammer,
  HeartHandshake,
  Landmark,
  Award,
  RefreshCw,
} from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { ArtworkMagnifier } from '../../../components/passport/ArtworkMagnifier';
import { SmartImage } from '../../../components/common/SmartImage';
import { ArtisanRecordingStatus } from '../../../components/common/ArtisanRecordingStatus';
import { fetchVillages, fetchProducts, CraftVillage, Product } from '../../../services/heritageApi';
import { heritageTourApi, TourDetail } from '../../../services/heritageCommunityApi';
import {
  VIETNAM_VILLAGE_IMAGES,
  VIETNAM_ARTISAN_PORTRAITS,
  VIETNAM_PRODUCT_IMAGES,
} from '../../../constants/vietnamHeritageMedia';

export const HeritageMuseumLandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation('discovery');
  const locale = i18n.language === 'en' ? 'en-US' : 'vi-VN';

  const [villages, setVillages] = useState<CraftVillage[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [tours, setTours] = useState<TourDetail[]>([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [dataError, setDataError] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  const loadDashboardData = useCallback(async () => {
    setDataLoading(true);
    setDataError(false);

    const [villageRes, productRes, tourRes] = await Promise.allSettled([
      fetchVillages().then((res) => {
        if (Array.isArray(res) && res.length > 0) setVillages(res);
      }),
      fetchProducts().then((res) => {
        if (Array.isArray(res) && res.length > 0) setFeaturedProducts(res.slice(0, 3));
      }),
      heritageTourApi.getTours().then((res) => {
        if (Array.isArray(res) && res.length > 0) setTours(res.slice(0, 3));
      }),
    ]);

    setDataLoading(false);
    if (
      villageRes.status === 'rejected' ||
      productRes.status === 'rejected' ||
      tourRes.status === 'rejected'
    ) {
      setDataError(true);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData, retryKey]);

  const handleRetryData = () => {
    setRetryKey((k) => k + 1);
  };

  const onNavigateTab = (tab: string) => {
    switch (tab) {
      case 'catalog':
        navigate('/shop');
        break;
      case 'map':
        navigate('/heritage-map');
        break;
      case 'community':
        navigate('/community');
        break;
    }
  };

  const onOpenPassport = (code: string) => {
    navigate(`/passport/${code}`);
  };

  const craftRegions = [
    {
      title: t('home.regions.items.ceramic.title'),
      village: villages[0]?.name || t('home.regions.items.ceramic.villageFallback'),
      century: t('home.regions.items.ceramic.century'),
      desc: t('home.regions.items.ceramic.desc'),
      image: VIETNAM_VILLAGE_IMAGES.BAT_TRANG,
      tag: t('home.regions.items.ceramic.tag'),
      category: 'CERAMIC',
      passportCode: 'VN-BT882194',
    },
    {
      title: t('home.regions.items.silk.title'),
      village: villages[1]?.name || t('home.regions.items.silk.villageFallback'),
      century: t('home.regions.items.silk.century'),
      desc: t('home.regions.items.silk.desc'),
      image: VIETNAM_VILLAGE_IMAGES.VAN_PHUC,
      tag: t('home.regions.items.silk.tag'),
      category: 'SILK',
      passportCode: 'VN-TC002',
    },
    {
      title: t('home.regions.items.wood.title'),
      village: t('home.regions.items.wood.villageFallback'),
      century: t('home.regions.items.wood.century'),
      desc: t('home.regions.items.wood.desc'),
      image: VIETNAM_VILLAGE_IMAGES.DONG_KY,
      tag: t('home.regions.items.wood.tag'),
      category: 'WOOD',
      passportCode: 'VN-TC007',
    },
    {
      title: t('home.regions.items.bronze.title'),
      village: t('home.regions.items.bronze.villageFallback'),
      century: t('home.regions.items.bronze.century'),
      desc: t('home.regions.items.bronze.desc'),
      image: VIETNAM_VILLAGE_IMAGES.DAI_BAI,
      tag: t('home.regions.items.bronze.tag'),
      category: 'BRONZE',
      passportCode: 'VN-TC008',
    },
  ];

  const mapCategoryIdToKey = (categoryId?: number): string => {
    switch (categoryId) {
      case 2:
        return 'SILK';
      case 3:
        return 'LACQUER';
      case 4:
        return 'WOOD';
      case 5:
        return 'BRONZE';
      case 6:
        return 'RATTAN';
      case 7:
        return 'HAT';
      case 8:
        return 'PAINTING';
      default:
        return 'CERAMIC';
    }
  };

  const featuredArtisans = [
    {
      name: t('home.artisans.items.0.name'),
      title: t('home.artisans.items.0.title'),
      village: t('home.artisans.items.0.village'),
      experience: t('home.artisans.items.0.experience'),
      quote: t('home.artisans.items.0.quote'),
      image: VIETNAM_ARTISAN_PORTRAITS.MALE_ELDER_POTTERY,
      specialty: t('home.artisans.items.0.specialty'),
    },
    {
      name: t('home.artisans.items.1.name'),
      title: t('home.artisans.items.1.title'),
      village: t('home.artisans.items.1.village'),
      experience: t('home.artisans.items.1.experience'),
      quote: t('home.artisans.items.1.quote'),
      image: VIETNAM_ARTISAN_PORTRAITS.FEMALE_SILK_WEAVER,
      specialty: t('home.artisans.items.1.specialty'),
    },
    {
      name: t('home.artisans.items.2.name'),
      title: t('home.artisans.items.2.title'),
      village: t('home.artisans.items.2.village'),
      experience: t('home.artisans.items.2.experience'),
      quote: t('home.artisans.items.2.quote'),
      image: VIETNAM_ARTISAN_PORTRAITS.MALE_BRONZE_MASTER,
      specialty: t('home.artisans.items.2.specialty'),
    },
  ];

  const craftingSteps = [
    {
      step: t('home.crafting.steps.0.step'),
      title: t('home.crafting.steps.0.title'),
      desc: t('home.crafting.steps.0.desc'),
    },
    {
      step: t('home.crafting.steps.1.step'),
      title: t('home.crafting.steps.1.title'),
      desc: t('home.crafting.steps.1.desc'),
    },
    {
      step: t('home.crafting.steps.2.step'),
      title: t('home.crafting.steps.2.title'),
      desc: t('home.crafting.steps.2.desc'),
    },
    {
      step: t('home.crafting.steps.3.step'),
      title: t('home.crafting.steps.3.title'),
      desc: t('home.crafting.steps.3.desc'),
    },
    {
      step: t('home.crafting.steps.4.step'),
      title: t('home.crafting.steps.4.title'),
      desc: t('home.crafting.steps.4.desc'),
    },
    {
      step: t('home.crafting.steps.5.step'),
      title: t('home.crafting.steps.5.title'),
      desc: t('home.crafting.steps.5.desc'),
    },
  ];

  const defaultMasterpieces = [
    {
      id: 101,
      slug: 'binh-hut-loc-men-ran-bat-trang',
      name: t('home.masterpieces.defaultItems.0.name'),
      village: t('home.masterpieces.defaultItems.0.village'),
      artisan: t('home.masterpieces.defaultItems.0.artisan'),
      price: 48500000,
      image: '/images/luc-binh-men-ran-bat-trang.jpg',
      passportCode: 'VN-BT882194',
      category: 'CERAMIC',
      isUnique: true,
    },
    {
      id: 102,
      slug: 'khan-lua-to-tam-van-phuc',
      name: t('home.masterpieces.defaultItems.1.name'),
      village: t('home.masterpieces.defaultItems.1.village'),
      artisan: t('home.masterpieces.defaultItems.1.artisan'),
      price: 1250000,
      image: VIETNAM_PRODUCT_IMAGES.TC002,
      passportCode: 'VN-TC002',
      category: 'SILK',
      isUnique: false,
    },
    {
      id: 108,
      slug: 'dinh-dong-dai-bai-kham-tam-khi',
      name: t('home.masterpieces.defaultItems.2.name'),
      village: t('home.masterpieces.defaultItems.2.village'),
      artisan: t('home.masterpieces.defaultItems.2.artisan'),
      price: 8900000,
      image: VIETNAM_PRODUCT_IMAGES.TC008,
      passportCode: 'VN-TC008',
      category: 'BRONZE',
      isUnique: true,
    },
  ];

  const displayMasterpieces =
    featuredProducts.length >= 3
      ? featuredProducts.slice(0, 3).map((p) => ({
          id: p.id,
          slug: p.slug || p.skuCode || String(p.id),
          name: p.name,
          village: p.artisan?.craftVillage?.name || t('home.masterpieces.fallbackVillage'),
          artisan: p.artisan?.user?.fullName || t('home.masterpieces.fallbackArtisan'),
          price: p.price,
          image: p.imageUrl || VIETNAM_PRODUCT_IMAGES.TC001,
          passportCode: p.passportCode || 'VN-BT882194',
          category: mapCategoryIdToKey(p.categoryId),
          isUnique: p.isUniqueArtwork,
        }))
      : defaultMasterpieces;

  return (
    <div className="space-y-20 pb-20 bg-heritage-paper">
      {/* SECTION 1: HERO NEO-HERITAGE */}
      <section className="relative overflow-hidden pt-12 md:pt-20 pb-16 bg-heritage-surface/40 border-b border-heritage-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Cột Nội Dung Chính */}
            <div className="lg:col-span-6 space-y-6 text-center lg:text-left min-w-0">
              <div className="space-y-4">
                <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] leading-[1.15] font-heading font-bold text-heritage-indigo tracking-tight">
                  {t('home.hero.titleLine1')}
                  <span className="block mt-1.5 text-heritage-red">{t('home.hero.titleLine2')}</span>
                </h1>
                <p className="text-sm sm:text-base text-heritage-subtext leading-relaxed max-w-xl mx-auto lg:mx-0 font-sans">
                  {t('home.hero.descriptionPrefix')}{' '}
                  <strong className="text-heritage-indigo">{t('home.hero.descriptionPassport')}</strong>{' '}
                  {t('home.hero.descriptionSuffix')}
                </p>
              </div>

              {/* Nút Call To Action */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-1">
                <Button
                  variant="primary"
                  size="lg"
                  onClick={() => onNavigateTab('catalog')}
                  className="w-full sm:w-auto px-8 py-4 text-sm font-bold shadow-heritage-card hover:shadow-lg transition-shadow group"
                >
                  <ShoppingBag className="w-4 h-4 mr-2 text-heritage-goldLight" aria-hidden="true" />
                  <span>{t('home.hero.ctaCatalog')}</span>
                  <ArrowRight
                    className="w-4 h-4 ml-2 group-hover:translate-x-1 motion-safe:transition-transform motion-reduce:transition-none"
                    aria-hidden="true"
                  />
                </Button>

                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => onOpenPassport('VN-BT882194')}
                  className="w-full sm:w-auto px-7 py-4 text-sm font-bold bg-heritage-surfaceElevated hover:bg-heritage-surface border-heritage-border text-heritage-indigo"
                >
                  <QrCode className="w-4 h-4 mr-2 text-heritage-red" aria-hidden="true" />
                  <span>{t('home.hero.ctaPassport')}</span>
                </Button>
              </div>

              {dataError && (
                <div
                  role="status"
                  className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-heritage-danger/30 bg-heritage-danger/5 px-4 py-3 text-xs text-heritage-ink"
                >
                  <span className="flex items-start gap-2 leading-relaxed">
                    <Landmark className="w-4 h-4 text-heritage-bronze mt-0.5 shrink-0" aria-hidden="true" />
                    <span>{t('home.hero.syncNotice')}</span>
                  </span>
                  <button
                    type="button"
                    onClick={handleRetryData}
                    className="px-3 py-1.5 rounded-lg bg-heritage-bronze text-heritage-paper text-xs font-bold flex items-center gap-1.5 cursor-pointer hover:brightness-110 transition-[filter] shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-heritage-red focus-visible:ring-offset-2"
                  >
                    <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t('home.hero.retry')}</span>
                  </button>
                </div>
              )}

              {/* Chỉ số Bảo Chứng Di Sản (F12: fixed min-height + responsive cols so SHA-256 never overlaps on 375px) */}
              <div className="pt-8 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 border-t border-heritage-border text-left">
                <div className="p-3 rounded-xl bg-heritage-surfaceElevated border border-heritage-border/80 min-w-0 min-h-[5.25rem] flex flex-col justify-between">
                  <span className="text-xl sm:text-2xl font-bold font-heading text-heritage-red block min-h-[2rem] leading-tight whitespace-nowrap tabular-nums">
                    {dataLoading ? (
                      <span
                        className="inline-block h-6 w-12 rounded bg-heritage-border/60 align-middle"
                        aria-hidden="true"
                      />
                    ) : villages.length > 0 ? (
                      `${villages.length}+`
                    ) : (
                      '24+'
                    )}
                  </span>
                  <span className="text-xs text-heritage-subtext font-medium leading-tight block mt-1">
                    {t('home.hero.statVillages')}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-heritage-surfaceElevated border border-heritage-border/80 min-w-0 min-h-[5.25rem] flex flex-col justify-between">
                  <span className="text-xl sm:text-2xl font-bold font-heading text-heritage-indigo block min-h-[2rem] leading-tight whitespace-nowrap tabular-nums">
                    400%
                  </span>
                  <span className="text-xs text-heritage-subtext font-medium leading-tight block mt-1">
                    {t('home.hero.statMagnifier')}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-heritage-surfaceElevated border border-heritage-border/80 min-w-0 min-h-[5.25rem] flex flex-col justify-between">
                  <span className="text-xl sm:text-2xl font-bold font-heading text-heritage-bronze block min-h-[2rem] leading-tight whitespace-nowrap tabular-nums">
                    SHA-256
                  </span>
                  <span className="text-xs text-heritage-subtext font-medium leading-tight block mt-1">
                    {t('home.hero.statLedger')}
                  </span>
                </div>
              </div>
            </div>

            {/* Cột Trình Chiếu Hiện Vật & Kính Lúp 400% */}
            <div className="lg:col-span-6 relative min-w-0">
              <div className="bg-heritage-surfaceElevated p-5 sm:p-6 rounded-2xl border border-heritage-border shadow-heritage-card space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-heritage-border pb-4">
                  <div className="min-w-0 flex-1">
                    <span className="text-sm font-semibold text-heritage-subtext block">
                      {t('home.hero.featuredEyebrow')}
                    </span>
                    <h3 className="font-heading font-bold text-base sm:text-lg text-heritage-indigo">
                      {t('home.hero.featuredTitle')}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenPassport('VN-BT882194')}
                    className="px-3.5 py-1.5 rounded-xl bg-heritage-red text-heritage-paper border border-heritage-bronze flex items-center gap-1.5 cursor-pointer hover:bg-heritage-hoverRed transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-heritage-red focus-visible:ring-offset-2"
                    title={t('home.hero.sealTitle')}
                  >
                    <ShieldCheck className="w-4 h-4 text-heritage-goldLight" aria-hidden="true" />
                    <span className="text-xs font-bold tracking-wide">{t('home.hero.sealLabel')}</span>
                  </button>
                </div>

                <ArtworkMagnifier
                  mainImage="/images/luc-binh-men-ran-bat-trang.jpg"
                  artworkName={t('home.hero.featuredArtworkName')}
                  category="CERAMIC"
                  gallery={[
                    { src: '/images/luc-binh-men-ran-bat-trang.jpg', label: t('home.hero.gallery1') },
                    { src: VIETNAM_PRODUCT_IMAGES.TC001, label: t('home.hero.gallery2') },
                    { src: VIETNAM_PRODUCT_IMAGES.TC005, label: t('home.hero.gallery3') },
                    { src: VIETNAM_PRODUCT_IMAGES.TC008, label: t('home.hero.gallery4') },
                  ]}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: BỐN DÒNG CHẢY THỦ CÔNG TRUYỀN THỐNG (F20: deep-link to /shop?category=...) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-left max-w-2xl space-y-3 mb-12">
          <span className="text-sm font-semibold text-heritage-red block">{t('home.regions.eyebrow')}</span>
          <h2 className="text-2xl sm:text-3xl font-heading font-bold text-heritage-indigo">
            {t('home.regions.heading')}
          </h2>
          <p className="text-sm text-heritage-subtext leading-relaxed">{t('home.regions.subtitle')}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {craftRegions.map((region) => (
            <button
              key={region.category}
              type="button"
              onClick={() => navigate(`/shop?category=${region.category}`)}
              className="heritage-card overflow-hidden cursor-pointer flex flex-col group select-none text-left min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-heritage-red focus-visible:ring-offset-2"
            >
              <div className="relative h-56 w-full overflow-hidden bg-heritage-paper">
                <SmartImage
                  src={region.image}
                  alt={region.title}
                  category={region.category}
                  className="w-full h-full object-cover group-hover:scale-105 motion-safe:transition-transform motion-reduce:transition-none duration-500"
                />
                <div className="absolute top-3 left-3 bg-heritage-indigo text-heritage-paper text-xs font-bold px-3 py-1 rounded-full border border-heritage-gold/40 flex items-center gap-1.5">
                  <Hammer className="w-3 h-3 text-heritage-goldLight" aria-hidden="true" />
                  <span>{region.tag}</span>
                </div>
                <div className="absolute bottom-3 right-3 bg-heritage-surfaceElevated text-heritage-indigo text-xs font-mono font-bold px-2.5 py-1 rounded-md border border-heritage-border">
                  {region.century}
                </div>
              </div>

              <div className="p-5 flex-1 w-full flex flex-col justify-between space-y-3">
                <div>
                  <span className="text-xs text-heritage-red font-bold block">{region.village}</span>
                  <h3 className="font-heading font-bold text-base text-heritage-indigo group-hover:text-heritage-red transition-colors mt-1">
                    {region.title}
                  </h3>
                  <p className="text-xs text-heritage-subtext line-clamp-3 leading-relaxed mt-2 font-sans">
                    {region.desc}
                  </p>
                </div>

                <div className="pt-3 border-t border-heritage-border flex items-center justify-between text-xs font-bold text-heritage-indigo group-hover:text-heritage-red transition-colors">
                  <span>{t('home.regions.exploreCta')}</span>
                  <ChevronRight
                    className="w-4 h-4 group-hover:translate-x-1 motion-safe:transition-transform motion-reduce:transition-none"
                    aria-hidden="true"
                  />
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* SECTION 3: NGHỆ NHÂN TINH HOA VIỆT NAM */}
      <section className="bg-heritage-surface/60 py-16 border-y border-heritage-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <span className="text-sm font-semibold text-heritage-bronze block">{t('home.artisans.eyebrow')}</span>
              <h2 className="text-2xl sm:text-3xl font-heading font-bold text-heritage-indigo">
                {t('home.artisans.heading')}
              </h2>
              <p className="text-sm text-heritage-subtext font-sans">{t('home.artisans.subtitle')}</p>
            </div>

            <Button
              variant="heritage"
              onClick={() => onNavigateTab('community')}
              className="self-start md:self-auto text-xs"
            >
              {t('home.artisans.communityCta')}
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {featuredArtisans.map((artisan) => (
              <div
                key={artisan.name}
                className="heritage-card p-6 flex flex-col justify-between space-y-5 min-w-0"
              >
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <SmartImage
                      src={artisan.image}
                      alt={artisan.name}
                      category="ARTISAN"
                      className="w-20 h-20 rounded-2xl object-cover border-2 border-heritage-bronze shrink-0"
                    />
                    <div className="min-w-0">
                      <span className="text-xs font-bold text-heritage-bronze flex items-center gap-1">
                        <Award className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{artisan.title}</span>
                      </span>
                      <h3 className="font-heading font-bold text-base text-heritage-indigo">{artisan.name}</h3>
                      <p className="text-xs text-heritage-subtext font-sans">{artisan.village}</p>
                      <span className="inline-block mt-1 text-xs font-mono text-heritage-red font-bold tabular-nums">
                        {artisan.experience}
                      </span>
                    </div>
                  </div>

                  <blockquote className="p-4 rounded-xl bg-heritage-paper border border-heritage-border italic text-xs font-serif text-heritage-indigo leading-relaxed">
                    "{artisan.quote}"
                  </blockquote>
                </div>

                <div className="space-y-3 pt-3 border-t border-heritage-border">
                  <div className="flex items-center justify-between gap-2 text-xs font-sans">
                    <span className="text-heritage-subtext shrink-0">{t('home.artisans.specialtyLabel')}</span>
                    <strong className="text-heritage-indigo text-right">{artisan.specialty}</strong>
                  </div>

                  <ArtisanRecordingStatus
                    title={t('home.artisans.recordingTitle', { name: artisan.name })}
                    subtitle={t('home.artisans.recordingSubtitle')}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4: QUY TRÌNH TẠO TÁC THỦ CÔNG */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="bg-heritage-indigo rounded-2xl p-8 sm:p-12 text-heritage-paper border-2 border-heritage-bronze/50 shadow-heritage-card relative overflow-hidden">
          <div className="max-w-2xl space-y-3 relative z-10">
            <span className="text-sm font-semibold text-heritage-goldLight block">{t('home.crafting.eyebrow')}</span>
            <h2 className="text-2xl sm:text-3xl font-heading font-bold text-heritage-paper">
              {t('home.crafting.heading')}
            </h2>
            <p className="text-xs sm:text-sm text-heritage-paper/85 leading-relaxed font-sans">
              {t('home.crafting.subtitle')}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 mt-10 relative z-10">
            {craftingSteps.map((step) => (
              <div
                key={step.step}
                className="p-5 rounded-2xl bg-heritage-paper/10 border border-heritage-paper/15 space-y-2 hover:bg-heritage-paper/15 hover:border-heritage-goldLight/40 transition-colors duration-200 min-w-0"
              >
                <span className="font-heading font-bold text-2xl text-heritage-goldLight block tabular-nums">
                  {step.step}
                </span>
                <h4 className="font-bold text-xs text-heritage-paper">{step.title}</h4>
                <p className="text-xs text-heritage-paper/80 leading-relaxed font-sans">{step.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 pt-6 border-t border-heritage-paper/15 flex flex-col sm:flex-row items-center justify-between gap-4 relative z-10">
            <span className="text-xs text-heritage-paper/85 font-sans">{t('home.crafting.footerNote')}</span>
            <Button
              variant="heritage"
              onClick={() => onOpenPassport('VN-BT882194')}
              className="text-xs px-5 py-2.5 bg-heritage-red hover:bg-heritage-redBright border border-heritage-goldLight/50"
            >
              <Play className="w-4 h-4 mr-2 text-heritage-goldLight" aria-hidden="true" />
              <span>{t('home.crafting.ctaPassport')}</span>
            </Button>
          </div>
        </div>
      </section>

      {/* SECTION 5: TÁC PHẨM ĐỘC BẢN & TIÊU BIỂU */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <span className="text-sm font-semibold text-heritage-red block">{t('home.masterpieces.eyebrow')}</span>
            <h2 className="text-2xl sm:text-3xl font-heading font-bold text-heritage-indigo">
              {t('home.masterpieces.heading')}
            </h2>
            <p className="text-sm text-heritage-subtext font-sans">{t('home.masterpieces.subtitle')}</p>
          </div>

          <Button
            variant="secondary"
            onClick={() => onNavigateTab('catalog')}
            className="self-start md:self-auto text-xs px-5 py-2.5 bg-heritage-surfaceElevated border-heritage-border text-heritage-indigo hover:bg-heritage-surface font-bold"
          >
            {t('home.masterpieces.viewAll')}
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {displayMasterpieces.map((item) => (
            <div key={item.id} className="heritage-card overflow-hidden flex flex-col group min-w-0">
              <div className="relative h-64 overflow-hidden bg-heritage-paper">
                <SmartImage
                  src={item.image}
                  alt={item.name}
                  category={item.category}
                  className="w-full h-full object-cover group-hover:scale-105 motion-safe:transition-transform motion-reduce:transition-none duration-500"
                />
                <button
                  type="button"
                  onClick={() => navigate(`/products/${item.slug}`)}
                  aria-label={t('home.masterpieces.viewDetailAria', { name: item.name })}
                  className="absolute inset-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-heritage-red"
                />
                {item.isUnique && (
                  <span className="absolute top-3 left-3 bg-heritage-surfaceElevated text-heritage-bronze text-xs font-bold px-3 py-1 rounded-full border border-heritage-bronze/40">
                    {t('home.masterpieces.uniqueBadge')}
                  </span>
                )}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenPassport(item.passportCode);
                  }}
                  className="absolute top-3 right-3 bg-heritage-surfaceElevated px-3 py-1 rounded-full text-xs font-bold text-heritage-celadon border border-heritage-celadon/40 flex items-center gap-1.5 cursor-pointer hover:bg-heritage-paper transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-heritage-red focus-visible:ring-offset-2"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-heritage-celadon" aria-hidden="true" />
                  <span>#{item.passportCode}</span>
                </button>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <span className="text-xs text-heritage-bronze font-bold block">{item.village}</span>
                  <button
                    type="button"
                    onClick={() => navigate(`/products/${item.slug}`)}
                    className="w-full font-heading font-bold text-base sm:text-lg text-heritage-indigo group-hover:text-heritage-red transition-colors mt-1 cursor-pointer line-clamp-2 text-left bg-transparent p-0 border-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-heritage-red focus-visible:ring-offset-2 rounded"
                  >
                    {item.name}
                  </button>
                  <p className="text-xs text-heritage-subtext mt-1.5 font-sans">
                    {t('home.masterpieces.artisanLabel')}{' '}
                    <strong className="text-heritage-indigo">{item.artisan}</strong>
                  </p>
                </div>

                <div className="pt-4 border-t border-heritage-border flex items-center justify-between gap-2">
                  <div>
                    <span className="text-xs text-heritage-subtext block font-semibold">
                      {t('home.masterpieces.priceLabel')}
                    </span>
                    <span className="text-base sm:text-lg font-bold font-sans text-heritage-bronze tabular-nums">
                      {new Intl.NumberFormat(locale, { style: 'currency', currency: 'VND' }).format(item.price)}
                    </span>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => onOpenPassport(item.passportCode)}
                      className="text-xs px-3 py-1.5 bg-heritage-surfaceElevated border-heritage-border text-heritage-indigo"
                    >
                      <Eye className="w-3.5 h-3.5 mr-1" aria-hidden="true" />
                      <span>{t('home.masterpieces.passportBtn')}</span>
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => navigate(`/products/${item.slug}`)}
                      className="text-xs px-3.5 py-1.5 font-bold"
                    >
                      {t('home.masterpieces.detailBtn')}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 6: BẢN ĐỒ SỐ & DU LỊCH TRẢI NGHIỆM LÀNG NGHỀ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="bg-heritage-surface/60 rounded-2xl p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4 min-w-0">
            <span className="text-sm font-semibold text-heritage-red block">{t('home.mapSection.eyebrow')}</span>
            <h2 className="text-2xl sm:text-3xl font-heading font-bold text-heritage-indigo">
              {t('home.mapSection.heading')}
            </h2>
            <p className="text-sm text-heritage-subtext leading-relaxed font-sans">{t('home.mapSection.subtitle')}</p>
            {tours.length > 0 && (
              <div className="text-xs text-heritage-celadon font-bold flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-heritage-celadon shrink-0" aria-hidden="true" />
                <span>{t('home.mapSection.toursActive', { count: tours.length })}</span>
              </div>
            )}
            <div className="pt-2 flex flex-wrap gap-3.5">
              <Button
                variant="primary"
                size="lg"
                onClick={() => onNavigateTab('map')}
                className="px-6 py-3.5 text-xs font-bold"
              >
                <Compass className="w-4 h-4 mr-2 text-heritage-goldLight" aria-hidden="true" />
                <span>{t('home.mapSection.openMap')}</span>
              </Button>
              <Button
                variant="secondary"
                size="lg"
                onClick={() => onNavigateTab('community')}
                className="px-6 py-3.5 text-xs font-bold bg-heritage-surfaceElevated border-heritage-border text-heritage-indigo hover:bg-heritage-surface"
              >
                <HeartHandshake className="w-4 h-4 mr-2 text-heritage-red" aria-hidden="true" />
                <span>{t('home.mapSection.bookTour')}</span>
              </Button>
            </div>
          </div>

          <div className="lg:col-span-5 min-w-0">
            <button
              type="button"
              onClick={() => onNavigateTab('map')}
              className="relative w-full aspect-video rounded-xl overflow-hidden cursor-pointer group p-0 bg-transparent text-left block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-heritage-red focus-visible:ring-offset-2"
              aria-label={t('home.mapSection.previewAria')}
            >
              <SmartImage
                src={VIETNAM_VILLAGE_IMAGES.HOANG_THANH_THANG_LONG}
                alt={t('home.mapSection.previewAlt')}
                category="VILLAGE"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-heritage-inkDark/50 group-hover:bg-heritage-inkDark/40 transition-colors flex items-center justify-center text-heritage-paper px-4">
                <div className="text-center space-y-1.5">
                  <MapPin className="w-9 h-9 text-heritage-goldLight mx-auto" aria-hidden="true" />
                  <span className="font-bold text-sm block tracking-wide whitespace-nowrap">
                    {t('home.mapSection.previewTitle')}
                  </span>
                  <span className="text-xs text-heritage-paper/90 block">{t('home.mapSection.previewSubtitle')}</span>
                </div>
              </div>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
