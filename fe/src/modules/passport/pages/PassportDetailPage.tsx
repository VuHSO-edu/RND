import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  ShieldCheck,
  AlertTriangle,
  Video,
  History,
  QrCode,
  Share2,
  Award,
  Flame,
  CheckCircle2,
  Camera,
  Upload,
  Download,
  BookOpen,
  ExternalLink,
  ShieldAlert,
} from 'lucide-react';
import { lookupPassport, HeritagePassport } from '../../../services/heritageApi';
import { ArtworkMagnifier } from '../../../components/passport/ArtworkMagnifier';
import { SmartImage } from '../../../components/common/SmartImage';
import { ArtisanRecordingStatus } from '../../../components/common/ArtisanRecordingStatus';
import { VIETNAM_HERITAGE_VIDEOS, VIETNAM_ARTISAN_PORTRAITS } from '../../../constants/vietnamHeritageMedia';
import { CertificateModal } from '../../../components/passport/CertificateModal';
import { AntiCounterfeitTester } from '../../../components/passport/AntiCounterfeitTester';
import { DigitalPassport3DModal } from '../../../components/passport/DigitalPassport3DModal';
import { QrScannerModal } from '../components/QrScannerModal';
import { QrExportModal } from '../components/QrExportModal';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';

interface PassportDetailPageProps {
  initialCode?: string;
}

export const PassportDetailPage: React.FC<PassportDetailPageProps> = ({ initialCode }) => {
  const { t } = useTranslation('discovery');
  const { code: routeCode } = useParams<{ code: string }>();

  const [passportCode, setPassportCode] = useState(initialCode || routeCode || 'VN-BT882194');
  const [passport, setPassport] = useState<HeritagePassport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isCertModalOpen, setIsCertModalOpen] = useState(false);
  const [is3DPassportModalOpen, setIs3DPassportModalOpen] = useState(false);
  const [isScannerModalOpen, setIsScannerModalOpen] = useState(false);
  const [scannerInitialTab, setScannerInitialTab] = useState<'camera' | 'upload'>('camera');
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  const [activeSubTab, setActiveSubTab] = useState<'overview' | 'security'>('overview');
  const [activeVideoChapter, setActiveVideoChapter] = useState<number>(0);

  const videoChapters = [
    { title: t('passport.chapters.0.title'), time: t('passport.chapters.0.time'), desc: t('passport.chapters.0.desc') },
    { title: t('passport.chapters.1.title'), time: t('passport.chapters.1.time'), desc: t('passport.chapters.1.desc') },
    { title: t('passport.chapters.2.title'), time: t('passport.chapters.2.time'), desc: t('passport.chapters.2.desc') },
    { title: t('passport.chapters.3.title'), time: t('passport.chapters.3.time'), desc: t('passport.chapters.3.desc') },
    { title: t('passport.chapters.4.title'), time: t('passport.chapters.4.time'), desc: t('passport.chapters.4.desc') },
    { title: t('passport.chapters.5.title'), time: t('passport.chapters.5.time'), desc: t('passport.chapters.5.desc') },
  ];

  const provenanceStages = [
    { title: t('passport.stages.0.title'), time: t('passport.stages.0.time'), desc: t('passport.stages.0.desc'), highlight: 'red' },
    { title: t('passport.stages.1.title'), time: t('passport.stages.1.time'), desc: t('passport.stages.1.desc'), highlight: 'red' },
    { title: t('passport.stages.2.title'), time: t('passport.stages.2.time'), desc: t('passport.stages.2.desc'), highlight: 'bronze', hasFlame: true },
    { title: t('passport.stages.3.title'), time: t('passport.stages.3.time'), desc: t('passport.stages.3.desc'), highlight: 'success' },
    { title: t('passport.stages.4.title'), time: t('passport.stages.4.time'), desc: t('passport.stages.4.desc'), highlight: 'indigo' },
    { title: t('passport.stages.5.title'), time: t('passport.stages.5.time'), desc: t('passport.stages.5.desc'), highlight: 'gold' },
  ];

  const fetchPassportData = useCallback(async (code: string) => {
    try {
      setLoading(true);
      setError(null);
      const data = await lookupPassport(code);
      setPassport(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : t('passport.errorTitle'));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    const targetCode = initialCode || routeCode || 'VN-BT882194';
    setPassportCode(targetCode);
    fetchPassportData(targetCode);
  }, [initialCode, routeCode, fetchPassportData]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 font-sans text-[13px]">
      {/* 1. Header Tra Cứu Hộ Chiếu Phong Cách Bảo Tàng Số */}
      <div className="bg-heritage-paper p-6 md:p-8 rounded-xl border border-heritage-border shadow-heritage-card flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <h1 className="text-[22px] md:text-[24px] font-heading font-bold text-heritage-indigo leading-tight">
            {t('passport.heading')}
          </h1>
          <p className="text-xs text-heritage-subtext mt-1">{t('passport.subtitle')}</p>
        </div>

        <div className="flex flex-col sm:flex-row w-full md:w-auto items-stretch sm:items-center gap-2">
          <div className="relative flex-1 sm:w-60">
            <input
              type="text"
              value={passportCode}
              onChange={(e) => setPassportCode(e.target.value.trim().toUpperCase())}
              placeholder={t('passport.inputPlaceholder')}
              aria-label={t('passport.heading')}
              className="w-full px-4 py-2.5 text-sm border border-heritage-border rounded-xl focus:outline-none focus:border-heritage-indigo text-heritage-indigo font-mono bg-heritage-surfaceElevated"
              onKeyDown={(e) => {
                if (e.key === 'Enter') fetchPassportData(passportCode);
              }}
            />
          </div>

          <Button
            variant="heritage"
            onClick={() => fetchPassportData(passportCode)}
            className="px-4 py-2.5 text-xs font-bold"
          >
            <QrCode className="w-4 h-4 mr-1.5" aria-hidden="true" />
            <span>{t('passport.lookupBtn')}</span>
          </Button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setScannerInitialTab('camera');
                setIsScannerModalOpen(true);
              }}
              title={t('passport.scanQrTitle')}
              className="flex-1 sm:flex-none px-3 py-2.5 bg-heritage-surface hover:bg-heritage-border/60 border border-heritage-border rounded-xl text-xs font-bold text-heritage-indigo flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Camera className="w-4 h-4 text-heritage-red" aria-hidden="true" />
              <span>{t('passport.scanQrBtn')}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setScannerInitialTab('upload');
                setIsScannerModalOpen(true);
              }}
              title={t('passport.uploadQrTitle')}
              className="flex-1 sm:flex-none px-3 py-2.5 bg-heritage-surface hover:bg-heritage-border/60 border border-heritage-border rounded-xl text-xs font-bold text-heritage-indigo flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Upload className="w-4 h-4 text-heritage-bronze" aria-hidden="true" />
              <span>{t('passport.uploadQrBtn')}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsExportModalOpen(true)}
              title={t('passport.exportQrTitle')}
              className="flex-1 sm:flex-none px-3 py-2.5 bg-heritage-success/10 hover:bg-heritage-success/20 border border-heritage-success/40 text-heritage-success rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>{t('passport.exportQrBtn')}</span>
            </button>
          </div>
        </div>
      </div>

      {loading && (
        <div
          role="status"
          className="text-center py-20 bg-heritage-surfaceElevated rounded-2xl border border-heritage-border p-8"
        >
          <div className="motion-safe:animate-spin rounded-full h-12 w-12 border-2 border-heritage-red border-t-transparent mx-auto" />
          <p className="mt-4 text-sm text-heritage-indigo font-bold">{t('passport.loadingTitle')}</p>
          <p className="text-xs text-heritage-subtext mt-1">{t('passport.loadingDesc')}</p>
        </div>
      )}

      {error && !loading && (
        <div
          role="alert"
          className="p-8 bg-heritage-dangerTint border border-heritage-dangerBorder rounded-2xl text-center text-heritage-danger font-sans space-y-3"
        >
          <AlertTriangle className="w-12 h-12 mx-auto" aria-hidden="true" />
          <h3 className="text-base font-bold">{t('passport.errorTitle')}</h3>
          <p className="text-xs max-w-md mx-auto">{error}</p>
          <div className="pt-2">
            <Button
              variant="heritage"
              size="sm"
              onClick={() => {
                setPassportCode('VN-BT882194');
                fetchPassportData('VN-BT882194');
              }}
            >
              {t('passport.retrySample')}
            </Button>
          </div>
        </div>
      )}

      {passport && !loading && (
        <div className="space-y-8">
          {/* Sub Navigation Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-heritage-border pb-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveSubTab('overview')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                  activeSubTab === 'overview'
                    ? 'bg-heritage-indigo text-heritage-paper'
                    : 'text-heritage-indigo hover:bg-heritage-surface'
                }`}
              >
                {t('passport.tabOverview')}
              </button>
              <button
                type="button"
                onClick={() => setActiveSubTab('security')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  activeSubTab === 'security'
                    ? 'bg-heritage-red text-heritage-paper'
                    : 'text-heritage-indigo hover:bg-heritage-surface'
                }`}
              >
                <ShieldAlert
                  className={`w-3.5 h-3.5 ${
                    activeSubTab === 'security' ? 'text-heritage-goldLight' : 'text-heritage-red'
                  }`}
                  aria-hidden="true"
                />
                <span>{t('passport.tabSecurity')}</span>
              </button>
            </div>

            <Button
              variant="heritage"
              onClick={() => setIs3DPassportModalOpen(true)}
              className="gap-2 text-xs"
            >
              <BookOpen className="w-4 h-4 text-heritage-goldLight" aria-hidden="true" />
              <span>{t('passport.open3dPassport')}</span>
            </Button>
          </div>

          {/* Status Bar */}
          <div
            className={`p-4 md:p-5 rounded-2xl border flex flex-col sm:flex-row items-center justify-between gap-4 ${
              passport.status === 'ACTIVE'
                ? 'bg-heritage-success/10 border-heritage-success/30 text-heritage-success'
                : 'bg-heritage-dangerTint border-heritage-dangerBorder text-heritage-danger'
            }`}
          >
            <div className="flex items-center gap-3.5">
              {passport.status === 'ACTIVE' ? (
                <div className="p-2.5 bg-heritage-success text-heritage-paper rounded-xl shrink-0">
                  <ShieldCheck className="w-7 h-7" aria-hidden="true" />
                </div>
              ) : (
                <div className="p-2.5 bg-heritage-danger text-heritage-paper rounded-xl shrink-0">
                  <AlertTriangle className="w-7 h-7" aria-hidden="true" />
                </div>
              )}
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold font-sans text-sm md:text-base">
                    {passport.status === 'ACTIVE'
                      ? t('passport.statusVerified')
                      : t('passport.statusAnomaly')}
                  </span>
                  <Badge variant={passport.status === 'ACTIVE' ? 'verified' : 'warning'}>
                    {t('passport.codeBadge', { code: passport.passportCode })}
                  </Badge>
                </div>
                <p className="text-xs text-heritage-subtext mt-0.5 font-sans tabular-nums">
                  {t('passport.scanStats', { count: passport.scanCount })} ({t('passport.serialLabel')}{' '}
                  <span className="font-mono text-[11px] font-bold text-heritage-red">
                    {passport.serialNumber || passport.passportCode}
                  </span>
                  )
                </p>
              </div>
            </div>

            <div className="flex items-center flex-wrap gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setIs3DPassportModalOpen(true)}
                className="gap-1.5 text-xs bg-heritage-surfaceElevated text-heritage-indigo border-heritage-border font-bold"
              >
                <BookOpen className="w-4 h-4 text-heritage-bronze" aria-hidden="true" />
                <span>{t('passport.passportBookBtn')}</span>
              </Button>
              <Button
                variant="heritage"
                size="sm"
                onClick={() => setIsCertModalOpen(true)}
                className="gap-1.5 text-xs"
              >
                <Award className="w-4 h-4 text-heritage-goldLight" aria-hidden="true" />
                <span>{t('passport.printCertBtn')}</span>
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  navigator.clipboard.writeText(window.location.href);
                  toast.success(t('passport.shareCopied'));
                }}
                className="text-xs"
                title={t('passport.shareTitle')}
                aria-label={t('passport.shareTitle')}
              >
                <Share2 className="w-4 h-4" aria-hidden="true" />
              </Button>
            </div>
          </div>

          {activeSubTab === 'overview' && (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* CỘT TRÁI (7 cột) */}
                <div className="lg:col-span-7 space-y-6">
                  <div className="bg-heritage-surfaceElevated p-4 rounded-2xl border border-heritage-border shadow-heritage-card">
                    <ArtworkMagnifier
                      mainImage="/images/luc-binh-men-ran-bat-trang.jpg"
                      artworkName={passport.product.name}
                    />
                  </div>

                  {/* Video Tư Liệu Quy Trình Chế Tác */}
                  <div className="bg-heritage-surfaceElevated p-6 rounded-2xl border border-heritage-border shadow-heritage-card space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-base font-heading font-bold text-heritage-indigo flex items-center gap-2">
                        <Video className="w-5 h-5 text-heritage-red shrink-0" aria-hidden="true" />
                        <span>{t('passport.videoTitle')}</span>
                      </h3>
                      <span className="text-xs font-semibold text-heritage-subtext">
                        {t('passport.videoTag')}
                      </span>
                    </div>

                    <p className="text-xs text-heritage-subtext font-sans">{t('passport.videoDesc')}</p>

                    <div className="aspect-video w-full rounded-xl overflow-hidden bg-heritage-inkDark">
                      <iframe
                        className="w-full h-full"
                        src={
                          passport.craftingVideoUrl && !passport.craftingVideoUrl.includes('dQw4w9WgXcQ')
                            ? passport.craftingVideoUrl
                            : VIETNAM_HERITAGE_VIDEOS.BAT_TRANG_POTTERY
                        }
                        title={t('passport.videoIframeTitle')}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>

                    <div className="pt-2 space-y-2">
                      <span className="text-xs font-bold text-heritage-indigo block">
                        {t('passport.chaptersHeading')}
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                        {videoChapters.map((ch, i) => (
                          <button
                            key={ch.title}
                            type="button"
                            onClick={() => setActiveVideoChapter(i)}
                            className={`p-2.5 rounded-xl border text-left cursor-pointer transition-colors ${
                              activeVideoChapter === i
                                ? 'bg-heritage-surface border-heritage-gold'
                                : 'bg-heritage-paperWarm border-heritage-border hover:bg-heritage-surface'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-heritage-indigo truncate">
                                {ch.title}
                              </span>
                              <span className="text-[11px] font-mono text-heritage-red font-bold tabular-nums shrink-0">
                                {ch.time}
                              </span>
                            </div>
                            <p className="text-xs text-heritage-subtext line-clamp-2 mt-1">{ch.desc}</p>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* CỘT PHẢI (5 cột) */}
                <div className="lg:col-span-5 space-y-6">
                  <div className="bg-heritage-surfaceElevated p-6 rounded-2xl border border-heritage-border shadow-heritage-card space-y-4">
                    <span className="text-xs font-bold text-heritage-bronze block">
                      {passport.product?.artisan?.craftVillage?.name || 'Làng nghề truyền thống'}
                    </span>
                    <h2 className="text-xl font-heading font-bold text-heritage-indigo leading-snug">
                      {passport.product?.name || 'Tác phẩm Di sản số'}
                    </h2>

                    <div className="space-y-2.5 text-xs text-heritage-ink divide-y divide-heritage-border">
                      <div className="flex justify-between py-1 gap-2">
                        <span className="text-heritage-subtext">{t('passport.artisanLabel')}</span>
                        <span className="font-bold text-heritage-indigo text-right">
                          {passport.product?.artisan?.user?.fullName || 'Nghệ nhân làng nghề'}
                        </span>
                      </div>
                      <div className="flex justify-between py-1 gap-2">
                        <span className="text-heritage-subtext">{t('passport.titleLabel')}</span>
                        <span className="font-semibold text-heritage-bronze text-right">
                          {passport.product?.artisan?.title || 'Nghệ nhân ưu tú'}
                        </span>
                      </div>
                      <div className="flex justify-between py-1 gap-2">
                        <span className="text-heritage-subtext">{t('passport.materialLabel')}</span>
                        <span className="text-right">
                          {passport.product?.materialInfo || 'Đất sét cao lanh, men tro rạn cổ truyền'}
                        </span>
                      </div>
                      <div className="flex justify-between py-1 gap-2">
                        <span className="text-heritage-subtext">{t('passport.dimensionsLabel')}</span>
                        <span className="text-right">
                          {passport.product?.dimensions || 'Cao 1m68 x ĐK 48cm'}
                        </span>
                      </div>
                      <div className="flex justify-between py-1 gap-2">
                        <span className="text-heritage-subtext">{t('passport.physicalIdLabel')}</span>
                        <span className="font-bold text-heritage-red text-right">
                          {t('passport.physicalIdValue')}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Chân Dung Nghệ Nhân */}
                  <div className="bg-heritage-surfaceElevated p-6 rounded-2xl border border-heritage-border shadow-heritage-card space-y-4">
                    <div className="flex items-center gap-4">
                      <SmartImage
                        src={VIETNAM_ARTISAN_PORTRAITS.MALE_ELDER_POTTERY}
                        alt={passport.product?.artisan?.user?.fullName || 'Nghệ nhân Bát Tràng'}
                        category="ARTISAN"
                        className="w-16 h-16 rounded-xl object-cover border-2 border-heritage-gold shrink-0"
                      />
                      <div>
                        <h3 className="text-sm font-heading font-bold text-heritage-indigo">
                          {passport.product?.artisan?.user?.fullName || 'Bùi Hoài Nam'}
                        </h3>
                        <p className="text-xs text-heritage-bronze font-bold">
                          {passport.product?.artisan?.title || 'Nghệ nhân nhân dân'}
                        </p>
                        <span className="text-xs text-heritage-subtext">
                          {t('passport.artisanExperience')}
                        </span>
                      </div>
                    </div>

                    <blockquote className="p-4 bg-heritage-paperWarm rounded-xl border border-heritage-border italic text-heritage-indigo text-xs font-serif leading-relaxed">
                      "{passport.artisanStoryQuote || 'Mỗi nếp rạn trên thân bình là một vết nứt thời gian, được nuôi dưỡng bởi hồn đất và tâm huyết của người thợ.'}"
                    </blockquote>

                    <p className="text-xs text-heritage-subtext leading-relaxed font-sans">
                      {passport.product?.artisan?.bio}
                    </p>

                    <ArtisanRecordingStatus
                      title={t('passport.audioTitle')}
                      subtitle={t('passport.audioSubtitle')}
                    />
                  </div>

                  {/* Thẻ Chứng Thư Blockchain */}
                  <div className="p-6 rounded-2xl bg-heritage-indigo text-heritage-paper border-2 border-heritage-gold space-y-3">
                    <div className="flex items-center justify-between gap-2 border-b border-heritage-paper/15 pb-3">
                      <h4 className="font-heading font-bold text-sm text-heritage-paper">
                        {t('passport.ledgerHeading')}
                      </h4>
                      <span className="px-2.5 py-1 rounded-full bg-heritage-celadon/25 text-heritage-paper text-xs font-bold border border-heritage-celadon/50">
                        {t('passport.ledgerTag')}
                      </span>
                    </div>

                    <div className="space-y-2 text-xs">
                      <div>
                        <span className="text-heritage-paper/75 block">{t('passport.txHashLabel')}</span>
                        <span className="font-mono text-heritage-goldLight truncate block text-[11px]">
                          {passport.blockchainTxHash}
                        </span>
                      </div>
                      <div>
                        <span className="text-heritage-paper/75 block">{t('passport.sha256Label')}</span>
                        <span className="font-mono text-heritage-paper truncate block text-[11px]">
                          {passport.verificationHash}
                        </span>
                      </div>
                    </div>

                    <div className="pt-2 flex items-center justify-between gap-2">
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => setIsCertModalOpen(true)}
                        className="text-xs"
                      >
                        <Award className="w-3.5 h-3.5 mr-1 text-heritage-goldLight" aria-hidden="true" />
                        <span>{t('passport.printShort')}</span>
                      </Button>
                      <a
                        href={
                          passport.blockchainTxHash?.startsWith('0x')
                            ? `https://amoy.polygonscan.com/tx/${passport.blockchainTxHash}`
                            : 'https://amoy.polygonscan.com'
                        }
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs text-heritage-paper/85 hover:text-heritage-goldLight flex items-center gap-1 font-bold transition-colors"
                      >
                        <span>PolygonScan</span>
                        <ExternalLink className="w-3 h-3 text-heritage-goldLight" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              {/* Provenance Timeline */}
              <div className="bg-heritage-surfaceElevated p-6 md:p-8 rounded-2xl border border-heritage-border shadow-heritage-card space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-heritage-border gap-2">
                  <div>
                    <h3 className="text-lg font-heading font-bold text-heritage-indigo flex items-center gap-2">
                      <History className="w-5 h-5 text-heritage-red shrink-0" aria-hidden="true" />
                      <span>{t('passport.timelineHeading')}</span>
                    </h3>
                    <p className="text-xs text-heritage-subtext mt-0.5">{t('passport.timelineSubtitle')}</p>
                  </div>
                  <span className="text-xs text-heritage-success font-bold bg-heritage-success/10 px-3 py-1 rounded-full border border-heritage-success/30 inline-flex items-center gap-1.5 self-start sm:self-auto">
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t('passport.timelineBadge')}</span>
                  </span>
                </div>

                <div className="relative pl-6 space-y-8 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-heritage-indigo/20">
                  {provenanceStages.map((stage) => {
                    const dotColor =
                      stage.highlight === 'success'
                        ? 'bg-heritage-success'
                        : stage.highlight === 'bronze'
                          ? 'bg-heritage-bronze'
                          : stage.highlight === 'indigo'
                            ? 'bg-heritage-indigo'
                            : stage.highlight === 'gold'
                              ? 'bg-heritage-gold'
                              : 'bg-heritage-red';

                    return (
                      <div key={stage.title} className="relative">
                        <div
                          className={`absolute -left-[27px] top-1 w-3.5 h-3.5 rounded-full border-2 border-heritage-paper ${dotColor}`}
                        />
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="text-sm font-bold text-heritage-indigo flex items-center gap-1.5">
                            {stage.hasFlame && (
                              <Flame className="w-4 h-4 text-heritage-bronze shrink-0" aria-hidden="true" />
                            )}
                            <span>{stage.title}</span>
                          </h4>
                          <span className="text-[11px] text-heritage-subtext font-mono tabular-nums shrink-0">
                            {stage.time}
                          </span>
                        </div>
                        <p className="text-xs text-heritage-subtext mt-1">{stage.desc}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {/* SubTab: Security / Anti-Counterfeit */}
          {activeSubTab === 'security' && (
            <div className="space-y-6">
              <div className="bg-heritage-surfaceElevated p-6 md:p-8 rounded-2xl border border-heritage-border shadow-heritage-card space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-heritage-red text-heritage-paper flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-6 h-6 text-heritage-goldLight" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="text-lg font-heading font-bold text-heritage-indigo">
                      {t('passport.securityCenterTitle')}
                    </h3>
                    <p className="text-xs text-heritage-subtext">{t('passport.securityCenterSubtitle')}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                  <div className="p-4 rounded-xl bg-heritage-surface border border-heritage-border">
                    <span className="text-xs text-heritage-subtext block">
                      {t('passport.securityStatusLabel')}
                    </span>
                    <strong className="text-sm text-heritage-success flex items-center gap-1 mt-0.5">
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      <span>
                        {passport.status === 'ACTIVE'
                          ? t('passport.securitySafe')
                          : t('passport.securityAlert')}
                      </span>
                    </strong>
                  </div>

                  <div className="p-4 rounded-xl bg-heritage-surface border border-heritage-border">
                    <span className="text-xs text-heritage-subtext block">
                      {t('passport.securityOwnerLabel')}
                    </span>
                    <strong className="text-sm text-heritage-indigo block mt-0.5">
                      {passport.ownerName || 'Bảo tàng Di sản Việt Nam'}
                    </strong>
                  </div>

                  <div className="p-4 rounded-xl bg-heritage-surface border border-heritage-border">
                    <span className="text-xs text-heritage-subtext block">
                      {t('passport.securityScansLabel')}
                    </span>
                    <strong className="text-sm text-heritage-red block mt-0.5 tabular-nums">
                      {t('passport.securityScansValue', { count: passport.scanCount })}
                    </strong>
                  </div>
                </div>
              </div>

              <AntiCounterfeitTester
                passportCode={passport.passportCode}
                currentStatus={passport.status}
                scanCount={passport.scanCount}
                onScanCompleted={() => fetchPassportData(passport.passportCode)}
              />
            </div>
          )}

          <CertificateModal
            isOpen={isCertModalOpen}
            onClose={() => setIsCertModalOpen(false)}
            passport={passport}
          />

          <DigitalPassport3DModal
            isOpen={is3DPassportModalOpen}
            onClose={() => setIs3DPassportModalOpen(false)}
            passport={passport}
            onViewCertModal={() => {
              setIs3DPassportModalOpen(false);
              setIsCertModalOpen(true);
            }}
          />
        </div>
      )}

      <QrScannerModal
        isOpen={isScannerModalOpen}
        onClose={() => setIsScannerModalOpen(false)}
        initialTab={scannerInitialTab}
        onScanSuccess={(scannedCode) => {
          setPassportCode(scannedCode);
          fetchPassportData(scannedCode);
        }}
      />

      <QrExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        passportCode={passportCode || 'VN-BT882194'}
        passport={passport}
      />
    </div>
  );
};
