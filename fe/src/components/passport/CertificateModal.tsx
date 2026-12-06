import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Printer, Award } from 'lucide-react';
import { HeritagePassport } from '../../services/heritageApi';
import { HeritageModal } from '../ui/HeritageModal';
import { Button } from '../ui/Button';
import { generatePassportQrDataUrl } from '../../modules/passport/utils/qrPassportHelper';

interface CertificateModalProps {
  isOpen: boolean;
  onClose: () => void;
  passport: HeritagePassport | null;
}

export const CertificateModal: React.FC<CertificateModalProps> = ({
  isOpen,
  onClose,
  passport,
}) => {
  const { t } = useTranslation('discovery');
  const [qrUrl, setQrUrl] = useState<string>('');

  useEffect(() => {
    if (!isOpen || !passport?.passportCode) return;
    let active = true;
    generatePassportQrDataUrl(passport.passportCode, { width: 400 })
      .then((url) => {
        if (active) setQrUrl(url);
      })
      .catch(() => {
        if (active) setQrUrl('');
      });
    return () => {
      active = false;
    };
  }, [isOpen, passport?.passportCode]);

  if (!passport) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <HeritageModal
      isOpen={isOpen}
      onClose={onClose}
      title={t('certificate.modalTitle')}
      subtitle={t('certificate.modalSubtitle')}
      maxWidth="3xl"
    >
      <div className="space-y-5">
        {/* Nội dung Chứng Thư Di Sản A4 */}
        <div className="p-6 md:p-10 bg-heritage-paper text-heritage-ink border-[8px] border-heritage-indigo relative font-serif">
          <div className="flex items-center justify-between text-xs text-heritage-bronze font-bold mb-4">
            <span className="inline-flex items-center gap-1.5 font-sans">
              <Award className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t('certificate.cornerTag')}</span>
            </span>
            <span className="font-sans text-[11px] tabular-nums">
              ID: <span className="font-mono">{passport.passportCode}</span>
            </span>
          </div>

          <div className="text-center space-y-2.5 pb-6 border-b-2 border-heritage-bronze/40">
            <h2 className="text-sm font-sans font-bold text-heritage-red">
              {t('certificate.republic')}
            </h2>
            <p className="text-xs text-heritage-subtext font-sans">{t('certificate.motto')}</p>
            <div className="w-16 h-0.5 bg-heritage-red mx-auto my-2" />

            <h1 className="text-2xl md:text-3xl font-heading font-bold text-heritage-indigo tracking-tight">
              {t('certificate.docTitle')}
            </h1>
            <p className="text-xs italic text-heritage-subtext font-serif">
              {t('certificate.docSubtitle')}
            </p>
          </div>

          <div className="py-6 space-y-5">
            <div className="text-center space-y-1">
              <span className="text-xs font-sans text-heritage-subtext block">
                {t('certificate.protectedWork')}
              </span>
              <div className="text-2xl font-bold text-heritage-indigo">
                {passport.product?.name || 'Tác phẩm di sản'}
              </div>
              <p className="text-xs text-heritage-subtext font-sans">
                {t('certificate.craftedAt')}{' '}
                <strong>{passport.product?.artisan?.craftVillage?.name || 'Làng nghề truyền thống'}</strong>
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-heritage-surfaceElevated rounded-xl border border-heritage-bronze/30 text-xs font-sans">
              <div>
                <span className="text-heritage-subtext block">{t('certificate.artisanLabel')}</span>
                <span className="font-bold text-sm text-heritage-indigo block">
                  {passport.product?.artisan?.user?.fullName || 'Nghệ nhân làng nghề'}
                </span>
                <span className="text-xs text-heritage-subtext block">
                  {passport.product?.artisan?.title || 'Nghệ nhân truyền thống'}
                </span>
              </div>
              <div>
                <span className="text-heritage-subtext block">{t('certificate.dimensionsLabel')}</span>
                <span className="font-bold block">{passport.product?.dimensions || 'Tiêu chuẩn'}</span>
                <span className="text-xs text-heritage-subtext block tabular-nums">
                  {t('certificate.weightLabel')}{' '}
                  {passport.product?.weightGram ? `${passport.product.weightGram / 1000}kg` : 'Tiêu chuẩn'}
                </span>
              </div>
              <div>
                <span className="text-heritage-subtext block">{t('certificate.materialLabel')}</span>
                <span>{passport.product?.materialInfo || 'Gốm / Đồng / Mây tre thủ công'}</span>
              </div>
              <div>
                <span className="text-heritage-subtext block">{t('certificate.codeLabel')}</span>
                <span className="font-mono text-[11px] font-bold text-heritage-red">
                  {passport.passportCode}
                </span>
              </div>
            </div>

            <div className="p-3 bg-heritage-surface rounded-lg text-xs space-y-1 text-heritage-ink border border-heritage-border font-sans">
              <div>{t('certificate.ledgerNetwork')}</div>
              <div>
                {t('certificate.smartContract')}{' '}
                <span className="font-mono text-[11px]">
                  {passport.smartContractAddress || '0x71C...B49'}
                </span>
              </div>
              <div className="break-all">
                {t('certificate.sha256')}{' '}
                <span className="font-mono text-[11px]">
                  {passport.verificationHash || 'Đang cập nhật'}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-heritage-bronze/40 items-end">
            <div className="text-center space-y-2">
              <span className="text-xs font-sans text-heritage-subtext block">
                {t('certificate.qrLookupLabel')}
              </span>
              <div className="w-24 h-24 bg-heritage-surfaceElevated border-2 border-heritage-indigo p-1 mx-auto flex items-center justify-center rounded-lg">
                {qrUrl ? (
                  <img
                    src={qrUrl}
                    alt={`QR Code ${passport.passportCode}`}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="w-6 h-6 border-2 border-heritage-red border-t-transparent rounded-full motion-safe:animate-spin" />
                )}
              </div>
              <span className="text-[11px] font-mono text-heritage-subtext block">
                {passport.passportCode}
              </span>
            </div>

            <div className="text-center space-y-4">
              <div className="text-xs text-heritage-subtext font-sans">
                {t('certificate.dateLine')}
                <br />
                <strong className="text-heritage-indigo">{t('certificate.artisanRep')}</strong>
              </div>

              <div className="w-24 h-24 rounded-full border-2 border-heritage-red text-heritage-red flex items-center justify-center mx-auto text-xs font-bold p-2 text-center leading-tight">
                {t('certificate.sealText')}
              </div>

              <div className="font-bold text-sm text-heritage-indigo">
                {passport.product?.artisan?.user?.fullName || 'Nghệ nhân làng nghề'}
              </div>
            </div>
          </div>
        </div>

        {/* Footer action buttons */}
        <div className="pt-3 border-t border-heritage-border flex items-center justify-end gap-3 print:hidden">
          <Button variant="secondary" size="lg" onClick={onClose} className="text-base font-semibold">
            {t('common.button.cancel', { ns: 'translation' })}
          </Button>
          <Button variant="primary" size="lg" onClick={handlePrint} className="text-base font-bold gap-2">
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span>{t('certificate.printBtn')}</span>
          </Button>
        </div>
      </div>
    </HeritageModal>
  );
};
