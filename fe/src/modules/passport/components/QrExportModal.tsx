import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Download,
  Printer,
  Copy,
  CheckCircle2,
  FileCode,
  ExternalLink,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import { HeritagePassport } from '../../../services/heritageApi';
import { HeritageModal } from '../../../components/ui/HeritageModal';
import { Button } from '../../../components/ui/Button';
import {
  generatePassportQrDataUrl,
  generatePassportQrSvg,
  getPassportCanonicalUrl,
} from '../utils/qrPassportHelper';

interface QrExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  passportCode: string;
  passport?: HeritagePassport | null;
}

export const QrExportModal: React.FC<QrExportModalProps> = ({
  isOpen,
  onClose,
  passportCode,
  passport,
}) => {
  const { t } = useTranslation('discovery');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [isGenerating, setIsGenerating] = useState<boolean>(true);
  const [qrError, setQrError] = useState<string | null>(null);
  const decalCardRef = useRef<HTMLDivElement | null>(null);

  const canonicalUrl = getPassportCanonicalUrl(passportCode);

  useEffect(() => {
    if (!isOpen || !passportCode) return;

    let isMounted = true;
    setIsGenerating(true);
    setQrError(null);

    generatePassportQrDataUrl(passportCode, { width: 1024, margin: 2 })
      .then((url) => {
        if (isMounted) {
          setQrDataUrl(url);
          setIsGenerating(false);
        }
      })
      .catch(() => {
        if (isMounted) {
          setQrError(t('qrExport.errorGenerating'));
          setIsGenerating(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [isOpen, passportCode, t]);

  const handleDownloadQrPng = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.download = `QR_Heritage_${passportCode}.png`;
    link.href = qrDataUrl;
    link.click();
  };

  const handleDownloadQrSvg = async () => {
    try {
      const svgString = await generatePassportQrSvg(passportCode, { width: 1024 });
      const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
      const link = document.createElement('a');
      link.download = `QR_Heritage_${passportCode}.svg`;
      link.href = URL.createObjectURL(blob);
      link.click();
    } catch {
      setQrError(t('qrExport.errorGenerating'));
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(canonicalUrl);
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 2000);
  };

  const handlePrintStamp = () => {
    window.print();
  };

  return (
    <HeritageModal
      isOpen={isOpen}
      onClose={onClose}
      title={t('qrExport.title')}
      subtitle={t('qrExport.subtitle')}
      maxWidth="2xl"
    >
      <div className="space-y-6">
        {qrError && (
          <div
            role="alert"
            className="p-3 bg-heritage-dangerTint border border-heritage-dangerBorder rounded-lg text-xs text-heritage-danger flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{qrError}</span>
          </div>
        )}

        {/* KHUNG THẺ TEM DECAL DI SẢN SỐ */}
        <div
          ref={decalCardRef}
          className="bg-heritage-paper p-6 rounded-xl border-4 border-heritage-indigo text-heritage-ink relative font-serif select-none"
        >
          <div className="flex items-center justify-between text-xs text-heritage-bronze font-bold mb-2">
            <span className="inline-flex items-center gap-1 font-sans">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t('qrExport.badgeLabel')}</span>
            </span>
            <span className="font-sans text-[11px] tabular-nums">
              ID: <span className="font-mono">{passportCode}</span>
            </span>
          </div>

          <div className="text-center pt-2 pb-4 border-b border-heritage-bronze/30">
            <span className="text-xs text-heritage-red font-sans font-bold block">
              {t('qrExport.eyebrow')}
            </span>
            <h3 className="text-lg md:text-xl font-heading font-bold text-heritage-indigo mt-0.5">
              {t('qrExport.cardTitle')}
            </h3>
            <p className="text-xs text-heritage-subtext font-sans italic mt-0.5">
              {t('qrExport.cardSubtitle')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 py-4 items-center">
            <div className="md:col-span-5 flex flex-col items-center justify-center space-y-2">
              <div className="w-44 h-44 bg-heritage-surfaceElevated p-2.5 rounded-xl border-2 border-heritage-indigo flex items-center justify-center">
                {isGenerating ? (
                  <div className="w-8 h-8 border-2 border-heritage-red border-t-transparent rounded-full motion-safe:animate-spin" />
                ) : qrDataUrl ? (
                  <img
                    src={qrDataUrl}
                    alt={`QR Code ${passportCode}`}
                    className="w-full h-full object-contain"
                  />
                ) : null}
              </div>
              <div className="text-center">
                <span className="font-mono text-xs font-bold text-heritage-indigo block">
                  {passportCode}
                </span>
                <span className="block text-xs text-heritage-subtext font-sans">
                  {t('qrExport.scanHint')}
                </span>
              </div>
            </div>

            <div className="md:col-span-7 space-y-3 font-sans text-xs">
              <div>
                <span className="text-heritage-subtext text-xs block">{t('qrExport.artworkLabel')}</span>
                <h4 className="font-bold text-sm text-heritage-indigo line-clamp-2">
                  {passport?.product?.name || 'Tác phẩm thủ công mỹ nghệ di sản'}
                </h4>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs bg-heritage-surfaceElevated p-2.5 rounded-lg border border-heritage-border">
                <div>
                  <span className="text-heritage-subtext text-xs block">{t('qrExport.artisanLabel')}</span>
                  <strong className="text-heritage-indigo">
                    {passport?.product?.artisan?.user?.fullName || 'Nghệ nhân làng nghề'}
                  </strong>
                </div>
                <div>
                  <span className="text-heritage-subtext text-xs block">{t('qrExport.villageLabel')}</span>
                  <span className="font-semibold text-heritage-inkDark">
                    {passport?.product?.artisan?.craftVillage?.name || 'Làng gốm Bát Tràng'}
                  </span>
                </div>
              </div>

              <div className="p-2.5 bg-heritage-surface rounded text-xs text-heritage-ink border border-heritage-border">
                <div className="text-heritage-subtext">{t('qrExport.hashLabel')}</div>
                <div className="break-all font-mono text-[11px] font-bold text-heritage-success mt-0.5">
                  {passport?.verificationHash || t('qrExport.pendingHash')}
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-1">
                <div className="text-xs text-heritage-subtext italic">{t('qrExport.polygonNote')}</div>
                <div className="w-20 h-20 rounded-full border-2 border-heritage-red text-heritage-red flex items-center justify-center text-xs font-bold text-center leading-tight p-1 shrink-0">
                  {t('qrExport.sealText')}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* CÁC NÚT TÁC VỤ XUẤT QR */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5 print:hidden">
          <button
            type="button"
            onClick={handleDownloadQrPng}
            disabled={isGenerating || !qrDataUrl}
            className="py-2.5 px-3 bg-heritage-surfaceElevated hover:bg-heritage-surface border border-heritage-border rounded-lg text-xs font-bold text-heritage-indigo flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50"
          >
            <Download className="w-4 h-4 text-heritage-red shrink-0" aria-hidden="true" />
            <span>{t('qrExport.downloadPng')}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadQrSvg}
            disabled={isGenerating}
            className="py-2.5 px-3 bg-heritage-surfaceElevated hover:bg-heritage-surface border border-heritage-border rounded-lg text-xs font-bold text-heritage-indigo flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50"
          >
            <FileCode className="w-4 h-4 text-heritage-bronze shrink-0" aria-hidden="true" />
            <span>{t('qrExport.downloadSvg')}</span>
          </button>

          <button
            type="button"
            onClick={handlePrintStamp}
            className="py-2.5 px-3 bg-heritage-surfaceElevated hover:bg-heritage-surface border border-heritage-border rounded-lg text-xs font-bold text-heritage-indigo flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-4 h-4 text-heritage-success shrink-0" aria-hidden="true" />
            <span>{t('qrExport.printDecal')}</span>
          </button>

          <button
            type="button"
            onClick={handleCopyLink}
            className="py-2.5 px-3 bg-heritage-surfaceElevated hover:bg-heritage-surface border border-heritage-border rounded-lg text-xs font-bold text-heritage-indigo flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            {copiedLink ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-heritage-success shrink-0" aria-hidden="true" />
                <span className="text-heritage-success">{t('qrExport.copied')}</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-heritage-subtext shrink-0" aria-hidden="true" />
                <span>{t('qrExport.copyLink')}</span>
              </>
            )}
          </button>
        </div>

        <div className="p-3 bg-heritage-surface rounded-lg border border-heritage-border flex items-center justify-between text-xs text-heritage-subtext print:hidden">
          <span className="font-mono text-[11px] truncate mr-2">{canonicalUrl}</span>
          <a
            href={canonicalUrl}
            target="_blank"
            rel="noreferrer"
            className="text-heritage-indigo font-bold hover:text-heritage-red flex items-center gap-1 shrink-0 whitespace-nowrap"
          >
            <span>{t('qrExport.openLink')}</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>

        <div className="pt-3 flex items-center justify-end border-t border-heritage-border print:hidden">
          <Button variant="secondary" size="lg" onClick={onClose} className="text-base font-semibold">
            {t('common.button.cancel', { ns: 'translation' })}
          </Button>
        </div>
      </div>
    </HeritageModal>
  );
};
