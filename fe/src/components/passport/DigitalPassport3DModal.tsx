import React, { useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  Award,
  Share2,
  ExternalLink,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  Box,
  MapPin,
  Fingerprint,
  FileCheck,
  Layers,
  Clock,
  Lock,
  Landmark,
} from 'lucide-react';
import { HeritagePassport } from '../../services/heritageApi';
import { HeritageModal } from '../ui/HeritageModal';
import { Button } from '../ui/Button';
import { HERITAGE_IMAGE_PATH } from '../../constants/imageRegistry';
import { ArtisanRecordingStatus } from '../common/ArtisanRecordingStatus';

interface DigitalPassport3DModalProps {
  passport: HeritagePassport;
  isOpen: boolean;
  onClose: () => void;
  onViewCertModal?: () => void;
}

export const DigitalPassport3DModal: React.FC<DigitalPassport3DModalProps> = ({
  passport,
  isOpen,
  onClose,
  onViewCertModal,
}) => {
  const { t } = useTranslation('discovery');
  const [currentPage, setCurrentPage] = useState<number>(0);
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [tilt, setTilt] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    setTilt({ x: -y * 8, y: x * 8 });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
    setIsHovered(false);
  };

  const pages = [
    { title: t('passport3d.pages.product'), id: 'product' },
    { title: t('passport3d.pages.artisan'), id: 'artisan' },
    { title: t('passport3d.pages.provenance'), id: 'provenance' },
    { title: t('passport3d.pages.certificate'), id: 'certificate' },
    { title: t('passport3d.pages.security'), id: 'security' },
  ];

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success(t('passport3d.shareCopied'));
  };

  return (
    <HeritageModal
      isOpen={isOpen}
      onClose={onClose}
      title={t('passport3d.modalTitle')}
      subtitle={t('passport3d.modalSubtitle', { code: passport.passportCode })}
      maxWidth="4xl"
    >
      <div className="space-y-6">
        {/* Page Selector Tabs & Top Actions */}
        <div className="bg-heritage-surface border border-heritage-border rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {pages.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setCurrentPage(idx)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                  currentPage === idx
                    ? 'bg-heritage-red text-heritage-paper'
                    : 'text-heritage-indigo hover:bg-heritage-surfaceElevated'
                }`}
              >
                {p.title}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleShare}
              title={t('passport.shareTitle')}
              aria-label={t('passport.shareTitle')}
              className="p-1.5 rounded-lg border border-heritage-border bg-heritage-surfaceElevated text-heritage-indigo hover:bg-heritage-paper transition-colors cursor-pointer"
            >
              <Share2 className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              disabled={currentPage === 0}
              onClick={() => setCurrentPage((prev) => Math.max(0, prev - 1))}
              className="p-1.5 rounded-lg border border-heritage-border bg-heritage-surfaceElevated text-heritage-indigo disabled:opacity-40 hover:bg-heritage-paper cursor-pointer"
              title={t('passport3d.prevPage')}
              aria-label={t('passport3d.prevPage')}
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>
            <span className="text-xs font-mono text-heritage-subtext px-1 tabular-nums">
              {currentPage + 1}/{pages.length}
            </span>
            <button
              type="button"
              disabled={currentPage === pages.length - 1}
              onClick={() => setCurrentPage((prev) => Math.min(pages.length - 1, prev + 1))}
              className="p-1.5 rounded-lg border border-heritage-border bg-heritage-surfaceElevated text-heritage-indigo disabled:opacity-40 hover:bg-heritage-paper cursor-pointer"
              title={t('passport3d.nextPage')}
              aria-label={t('passport3d.nextPage')}
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Body Pages Container */}
        <div className="min-h-[420px] flex flex-col justify-between">
          {/* TRANG 1: TÁC PHẨM */}
          {currentPage === 0 && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
              <div
                className="md:col-span-5 perspective-1000 flex items-center justify-center"
                onMouseMove={handleMouseMove}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={handleMouseLeave}
              >
                <div
                  ref={cardRef}
                  className="w-full max-w-[280px] h-[380px] rounded-2xl p-6 text-heritage-paper flex flex-col justify-between transition-transform duration-200 preserve-3d gold-sheen-glow bg-heritage-indigo-gradient relative border-2 border-heritage-gold/60 shadow-heritage-card"
                  style={{
                    transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) scale(${isHovered ? 1.03 : 1})`,
                  }}
                >
                  <div className="text-center space-y-1">
                    <div className="text-xs text-heritage-goldLight font-bold">
                      {t('passport3d.cover.republic')}
                    </div>
                    <div className="w-14 h-14 mx-auto my-2 rounded-lg border-2 border-heritage-gold flex flex-col items-center justify-center bg-heritage-red text-heritage-paper">
                      <Landmark className="w-5 h-5 text-heritage-goldLight" aria-hidden="true" />
                    </div>
                    <h3 className="font-heading font-bold text-base text-heritage-paper">
                      {t('passport3d.cover.title')}
                    </h3>
                    <p className="text-xs text-heritage-paper/80">{t('passport3d.cover.subtitle')}</p>
                  </div>

                  <div className="my-auto w-full aspect-[4/3] rounded-xl overflow-hidden border border-heritage-gold/40 bg-heritage-inkDark">
                    <img
                      src={passport.product?.imageUrl || '/images/luc-binh-men-ran-bat-trang.jpg'}
                      alt={passport.product?.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="border-t border-heritage-gold/40 pt-2 flex items-center justify-between text-xs">
                    <div>
                      <span className="text-heritage-paper/75 block">{t('passport3d.cover.codeLabel')}</span>
                      <strong className="font-mono text-[11px] text-heritage-goldLight">
                        {passport.passportCode}
                      </strong>
                    </div>
                    <div className="text-right">
                      <span className="text-heritage-paper/75 block">{t('passport3d.cover.yearLabel')}</span>
                      <strong className="font-mono text-[11px] text-heritage-paper tabular-nums">2026</strong>
                    </div>
                  </div>
                </div>
              </div>

              <div className="md:col-span-7 space-y-4">
                <div className="space-y-1">
                  <span className="text-xs font-bold text-heritage-red block">
                    {passport.product.artisan?.craftVillage?.name || 'Làng nghề truyền thống'},{' '}
                    {passport.product.artisan?.craftVillage?.province || 'Hà Nội'}
                  </span>
                  <h2 className="text-2xl md:text-3xl font-heading font-bold text-heritage-indigo">
                    {passport.product.name}
                  </h2>
                  <p className="text-xs text-heritage-subtext leading-relaxed">
                    {passport.product.description}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="p-3 rounded-xl bg-heritage-surface border border-heritage-border">
                    <span className="text-xs text-heritage-subtext block font-semibold">
                      {t('passport3d.work.material')}
                    </span>
                    <strong className="text-xs text-heritage-indigo font-bold">
                      {passport.product.materialInfo}
                    </strong>
                  </div>
                  <div className="p-3 rounded-xl bg-heritage-surface border border-heritage-border">
                    <span className="text-xs text-heritage-subtext block font-semibold">
                      {t('passport3d.work.dimensions')}
                    </span>
                    <strong className="text-xs text-heritage-indigo font-bold">
                      {passport.product.dimensions}
                    </strong>
                  </div>
                  <div className="p-3 rounded-xl bg-heritage-surface border border-heritage-border">
                    <span className="text-xs text-heritage-subtext block font-semibold">
                      {t('passport3d.work.artisan')}
                    </span>
                    <strong className="text-xs text-heritage-indigo font-bold">
                      {passport.product.artisan?.user?.fullName} ({passport.product.artisan?.title})
                    </strong>
                  </div>
                  <div className="p-3 rounded-xl bg-heritage-surface border border-heritage-border">
                    <span className="text-xs text-heritage-subtext block font-semibold">
                      {t('passport3d.work.physicalId')}
                    </span>
                    <strong className="text-xs text-heritage-red font-bold">
                      {passport.isClaimed
                        ? t('passport3d.work.claimed')
                        : t('passport3d.work.unclaimed')}
                    </strong>
                  </div>
                </div>

                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <Button variant="heritage" size="sm" onClick={() => setCurrentPage(3)}>
                    <Award className="w-4 h-4 mr-1.5 text-heritage-goldLight" aria-hidden="true" />
                    <span>{t('passport3d.work.viewCert')}</span>
                  </Button>
                  <Button variant="secondary" size="sm" onClick={() => setCurrentPage(1)}>
                    {t('passport3d.work.viewArtisan')}
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* TRANG 2: NGHỆ NHÂN & AUDIO PHỎNG VẤN */}
          {currentPage === 1 && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
              <div className="md:col-span-5 flex flex-col items-center">
                <div className="relative w-64 h-80 rounded-2xl overflow-hidden border-2 border-heritage-gold shadow-heritage-card">
                  <img
                    src={HERITAGE_IMAGE_PATH.ARTISAN_PORTRAIT_EMPTY_STATE}
                    alt={passport.product.artisan?.user?.fullName}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-heritage-indigoDeep/90 p-4 text-heritage-paper">
                    <span className="text-xs text-heritage-goldLight font-bold block">
                      {passport.product.artisan?.title || 'Nghệ nhân ưu tú'}
                    </span>
                    <h3 className="font-heading font-bold text-lg text-heritage-paper">
                      {passport.product.artisan?.user?.fullName || 'Bùi Hoài Nam'}
                    </h3>
                    <p className="text-xs text-heritage-paper/85">{t('passport.artisanExperience')}</p>
                  </div>
                </div>
              </div>

              <div className="md:col-span-7 space-y-4">
                <blockquote className="p-4 rounded-xl bg-heritage-surface border border-heritage-border">
                  <p className="text-sm font-serif italic text-heritage-indigo leading-relaxed">
                    "{passport.artisanStoryQuote}"
                  </p>
                </blockquote>

                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-heritage-red">
                    {t('passport3d.artisanPage.bioHeading')}
                  </h4>
                  <p className="text-xs text-heritage-subtext leading-relaxed">
                    {passport.product.artisan?.bio}
                  </p>
                </div>

                <ArtisanRecordingStatus
                  title={t('passport3d.artisanPage.audioTitle')}
                  subtitle={t('passport3d.artisanPage.audioSubtitle')}
                />
              </div>
            </div>
          )}

          {/* TRANG 3: XUẤT XỨ */}
          {currentPage === 2 && (
            <div className="space-y-6">
              <div className="text-center max-w-xl mx-auto space-y-1">
                <h3 className="text-xl font-heading font-bold text-heritage-indigo">
                  {t('passport3d.provenance.heading')}
                </h3>
                <p className="text-xs text-heritage-subtext">{t('passport3d.provenance.subtitle')}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2.5">
                {[
                  { title: 'Xưởng tạo tác', location: 'Bát Tràng', time: '12/03/2026', actor: 'Nghệ nhân Nam', icon: Box, status: 'DONE' },
                  { title: 'Kiểm định di sản', location: 'Hội đồng làng', time: '18/03/2026', actor: 'Ban quản lý', icon: FileCheck, status: 'DONE' },
                  { title: 'Cấp hộ chiếu', location: 'Hệ thống BHTT', time: '20/03/2026', actor: 'Sổ cái số', icon: Award, status: 'DONE' },
                  { title: 'Nhập kho bảo quản', location: 'Hà Nội', time: '22/03/2026', actor: 'Kho Di sản', icon: Layers, status: 'DONE' },
                  { title: 'Vận chuyển bảo đảm', location: 'Toàn quốc', time: '25/03/2026', actor: 'Đơn vị bảo an', icon: Clock, status: 'ACTIVE' },
                  { title: 'Bàn giao chủ nhân', location: 'Nhà sưu tầm', time: 'Đang chờ', actor: 'Chủ sở hữu', icon: Lock, status: 'PENDING' },
                ].map((node) => (
                  <div
                    key={node.title}
                    className="flex flex-col items-center text-center p-3 rounded-xl bg-heritage-surface border border-heritage-border"
                  >
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 ${
                        node.status === 'DONE'
                          ? 'bg-heritage-celadon text-heritage-paper'
                          : node.status === 'ACTIVE'
                            ? 'bg-heritage-red text-heritage-paper'
                            : 'bg-heritage-border text-heritage-subtext'
                      }`}
                    >
                      <node.icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <span className="text-xs font-bold text-heritage-indigo">{node.title}</span>
                    <span className="text-xs text-heritage-red font-semibold">{node.location}</span>
                    <span className="text-[11px] text-heritage-subtext font-mono tabular-nums mt-1">
                      {node.time}
                    </span>
                    <span className="text-xs text-heritage-subtext">{node.actor}</span>
                  </div>
                ))}
              </div>

              <div className="text-center pt-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-sans font-semibold bg-heritage-success/10 text-heritage-success border border-heritage-success/30">
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{t('passport3d.provenance.merkleNote')}</span>
                </span>
              </div>
            </div>
          )}

          {/* TRANG 4: CHỨNG THƯ BLOCKCHAIN */}
          {currentPage === 3 && (
            <div className="space-y-6">
              <div className="p-6 rounded-2xl bg-heritage-indigo text-heritage-paper border-2 border-heritage-gold space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-heritage-paper/15 pb-4">
                  <h3 className="text-lg font-heading font-bold text-heritage-paper">
                    {t('passport3d.certPage.heading')}
                  </h3>
                  <span className="px-3 py-1 rounded-full bg-heritage-celadon/25 text-heritage-paper border border-heritage-celadon/50 text-xs font-bold flex items-center gap-1.5 self-start sm:self-auto">
                    <span className="w-2 h-2 rounded-full bg-heritage-goldLight" aria-hidden="true" />
                    <span>{t('passport3d.certPage.tag')}</span>
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="p-3 rounded-xl bg-heritage-indigoDeep border border-heritage-paper/15 space-y-1">
                    <span className="text-xs text-heritage-paper/75 block">
                      {t('passport3d.certPage.txHash')}
                    </span>
                    <p className="font-mono text-[11px] text-heritage-goldLight truncate">
                      {passport.blockchainTxHash}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-heritage-indigoDeep border border-heritage-paper/15 space-y-1">
                    <span className="text-xs text-heritage-paper/75 block">
                      {t('passport3d.certPage.sha256')}
                    </span>
                    <p className="font-mono text-[11px] text-heritage-paper truncate">
                      {passport.verificationHash}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-heritage-indigoDeep border border-heritage-paper/15 space-y-1">
                    <span className="text-xs text-heritage-paper/75 block">
                      {t('passport3d.certPage.contract')}
                    </span>
                    <p className="font-mono text-[11px] text-heritage-paper/90 truncate">
                      {passport.smartContractAddress}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-heritage-indigoDeep border border-heritage-paper/15 space-y-1">
                    <span className="text-xs text-heritage-paper/75 block">
                      {t('passport3d.certPage.tokenId')}
                    </span>
                    <p className="font-mono text-[11px] text-heritage-paper/90 truncate">
                      #{passport.blockchainTokenId || '882194'}
                    </p>
                  </div>
                </div>

                <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                  <span className="text-heritage-paper/80">{t('passport3d.certPage.nodesNote')}</span>
                  <div className="flex flex-wrap gap-2">
                    {onViewCertModal && (
                      <Button variant="primary" size="sm" onClick={onViewCertModal}>
                        <Award className="w-4 h-4 mr-1 text-heritage-goldLight" aria-hidden="true" />
                        <span>{t('passport3d.certPage.printA4')}</span>
                      </Button>
                    )}
                    <a
                      href={`https://amoy.polygonscan.com/tx/${passport.blockchainTxHash}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3.5 py-1.5 rounded-lg bg-heritage-paper/10 hover:bg-heritage-paper/20 text-heritage-paper font-bold inline-flex items-center gap-1.5 transition-colors border border-heritage-paper/20"
                    >
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t('passport3d.certPage.viewLedger')}</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TRANG 5: QUYỀN SỞ HỮU & AN NINH */}
          {currentPage === 4 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
              <div className="p-6 rounded-2xl bg-heritage-surface border border-heritage-border space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-heritage-red text-heritage-paper flex items-center justify-center shrink-0">
                    <Fingerprint className="w-5 h-5 text-heritage-goldLight" aria-hidden="true" />
                  </div>
                  <div>
                    <h4 className="font-heading font-bold text-sm text-heritage-indigo">
                      {t('passport3d.securityPage.ownerCardTitle')}
                    </h4>
                    <span className="text-xs text-heritage-subtext">
                      {t('passport3d.securityPage.ownerCardSub')}
                    </span>
                  </div>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div className="flex justify-between py-1.5 border-b border-heritage-border gap-2">
                    <span className="text-heritage-subtext">{t('passport3d.securityPage.firstOwner')}</span>
                    <strong className="text-heritage-indigo">
                      {passport.ownerName || 'Bảo tàng Di sản Việt Nam'}
                    </strong>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-heritage-border gap-2">
                    <span className="text-heritage-subtext">{t('passport3d.securityPage.activatedAt')}</span>
                    <strong className="text-heritage-indigo font-mono text-[11px] tabular-nums">
                      12/03/2026 (Hà Nội)
                    </strong>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-heritage-border gap-2">
                    <span className="text-heritage-subtext">{t('passport3d.securityPage.totalScans')}</span>
                    <strong className="text-heritage-red font-bold tabular-nums">
                      {t('passport3d.securityPage.scanTimes', { count: passport.scanCount || 142 })}
                    </strong>
                  </div>
                  <div className="flex justify-between py-1.5 gap-2">
                    <span className="text-heritage-subtext">{t('passport3d.securityPage.sealStatus')}</span>
                    <span className="inline-flex items-center gap-1 text-heritage-success font-bold">
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t('passport3d.securityPage.sealIntact')}</span>
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-heritage-surfaceElevated border border-heritage-border space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-heading font-bold text-sm text-heritage-indigo">
                    {t('passport3d.securityPage.historyTitle')}
                  </h4>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-heritage-success/15 text-heritage-success font-bold">
                    {t('passport3d.securityPage.safeBadge')}
                  </span>
                </div>

                <div className="space-y-3">
                  {[
                    { city: 'Hà Nội', time: '12/03/2026 09:15', note: 'Kích hoạt tem tại xưởng Bát Tràng' },
                    { city: 'Đà Nẵng', time: '18/03/2026 14:30', note: 'Quét kiểm tra tại triển lãm di sản' },
                    { city: 'TP. Hồ Chí Minh', time: '22/03/2026 16:45', note: 'Quét xác thực bởi nhà sưu tập' },
                  ].map((item) => (
                    <div
                      key={item.time}
                      className="flex items-start gap-3 p-2.5 rounded-xl bg-heritage-paperWarm border border-heritage-border text-xs"
                    >
                      <MapPin className="w-4 h-4 text-heritage-red mt-0.5 shrink-0" aria-hidden="true" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <strong className="text-heritage-indigo">{item.city}</strong>
                          <span className="text-[11px] font-mono text-heritage-subtext tabular-nums">
                            {item.time}
                          </span>
                        </div>
                        <p className="text-xs text-heritage-subtext mt-0.5">{item.note}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <p className="text-xs text-heritage-subtext italic">{t('passport3d.securityPage.anomalyNote')}</p>
              </div>
            </div>
          )}
        </div>

        {/* Footer Navigation Bar */}
        <div className="pt-4 border-t border-heritage-border flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs">
            <span className="w-2.5 h-2.5 rounded-full bg-heritage-celadon shrink-0" aria-hidden="true" />
            <span className="text-heritage-indigo font-bold">{t('passport3d.footerSeal')}</span>
          </div>

          <div className="flex items-center gap-3">
            <Button variant="secondary" size="lg" onClick={onClose} className="text-base font-semibold">
              {t('common.button.cancel', { ns: 'translation' })}
            </Button>
            {currentPage < pages.length - 1 ? (
              <Button
                variant="primary"
                size="lg"
                onClick={() => setCurrentPage((prev) => Math.min(pages.length - 1, prev + 1))}
                className="text-base font-bold gap-1"
              >
                <span>{t('passport3d.nextPage')}</span>
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </Button>
            ) : (
              <Button variant="primary" size="lg" onClick={onClose} className="text-base font-bold">
                {t('passport3d.finishBtn')}
              </Button>
            )}
          </div>
        </div>
      </div>
    </HeritageModal>
  );
};
