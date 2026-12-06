import React, { useState } from 'react';
import { Heart, Check, CheckCircle2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '../ui/Button';
import { HeritageModal } from '../ui/HeritageModal';

interface ArtisanSponsorshipModalProps {
  isOpen: boolean;
  onClose: () => void;
  artisanName?: string;
  artisanVillage?: string;
}

export const ArtisanSponsorshipModal: React.FC<ArtisanSponsorshipModalProps> = ({
  isOpen,
  onClose,
  artisanName = 'Bùi Hoài Nam',
  artisanVillage = 'Làng Gốm Bát Tràng',
}) => {
  const { t } = useTranslation('portals');
  const [selectedTier, setSelectedTier] = useState<string>('tier2');
  const [isSuccess, setIsSuccess] = useState<boolean>(false);

  const getBenefits = (key: string): string[] => {
    const val = t(key, { returnObjects: true });
    return Array.isArray(val) ? (val as string[]) : [];
  };

  const tiers = [
    {
      id: 'tier1',
      name: t('sponsorship.tiers.tier1Name'),
      price: t('sponsorship.tiers.tier1Price'),
      benefits: getBenefits('sponsorship.tiers.tier1Benefits'),
    },
    {
      id: 'tier2',
      name: t('sponsorship.tiers.tier2Name'),
      price: t('sponsorship.tiers.tier2Price'),
      isPopular: true,
      benefits: getBenefits('sponsorship.tiers.tier2Benefits'),
    },
    {
      id: 'tier3',
      name: t('sponsorship.tiers.tier3Name'),
      price: t('sponsorship.tiers.tier3Price'),
      benefits: getBenefits('sponsorship.tiers.tier3Benefits'),
    },
  ];

  const handleClose = () => {
    setIsSuccess(false);
    onClose();
  };

  return (
    <HeritageModal
      isOpen={isOpen}
      onClose={handleClose}
      title={t('sponsorship.modalTitle')}
      subtitle={t('sponsorship.modalSubtitle', { name: artisanName })}
      maxWidth="xl"
    >
      <div className="space-y-6 font-sans">
        {!isSuccess ? (
          <>
            <div className="text-center space-y-1.5">
              <span className="text-xs text-heritage-red font-bold block">{artisanVillage}</span>
              <h4 className="text-xl font-heading font-bold text-heritage-indigo">
                {t('sponsorship.heading', { name: artisanName })}
              </h4>
              <p className="text-sm text-heritage-subtext max-w-md mx-auto leading-relaxed">
                {t('sponsorship.description')}
              </p>
            </div>

            <div className="space-y-3" role="radiogroup" aria-label={t('sponsorship.modalTitle')}>
              {tiers.map((tier) => {
                const isSelected = selectedTier === tier.id;
                return (
                  <button
                    key={tier.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => setSelectedTier(tier.id)}
                    className={`w-full text-left p-4 rounded-xl border-2 cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-heritage-surface border-heritage-red'
                        : 'bg-heritage-surfaceElevated border-heritage-border hover:bg-heritage-paper'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap mb-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <strong className="text-sm font-bold text-heritage-indigo">{tier.name}</strong>
                        {tier.isPopular && (
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-heritage-red text-heritage-paper">
                            {t('sponsorship.popularTag')}
                          </span>
                        )}
                      </div>
                      <span className="text-sm font-bold text-heritage-red tabular-nums">{tier.price}</span>
                    </div>

                    <div className="space-y-1.5 text-xs text-heritage-subtext">
                      {tier.benefits.map((b, i) => (
                        <div key={i} className="flex items-center gap-2">
                          <Check className="w-3.5 h-3.5 text-heritage-success shrink-0" aria-hidden="true" />
                          <span>{b}</span>
                        </div>
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="pt-4 border-t border-heritage-border flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={handleClose}
                className="px-5 py-2.5 rounded-lg border border-heritage-border text-base font-semibold text-heritage-inkDark bg-heritage-surfaceElevated hover:bg-heritage-surface transition-colors cursor-pointer"
              >
                {t('common.button.cancel')}
              </button>
              <button
                type="button"
                onClick={() => setIsSuccess(true)}
                className="px-6 py-2.5 rounded-lg bg-heritage-red hover:bg-heritage-hoverRed text-heritage-paper text-base font-bold flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Heart className="w-4 h-4 text-heritage-goldLight" aria-hidden="true" />
                <span>{t('sponsorship.confirmButton')}</span>
              </button>
            </div>
          </>
        ) : (
          <div className="py-8 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-heritage-success/15 text-heritage-success flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
            </div>
            <div className="space-y-2">
              <h4 className="font-heading font-bold text-xl text-heritage-indigo">
                {t('sponsorship.successTitle')}
              </h4>
              <p className="text-sm text-heritage-subtext max-w-md mx-auto leading-relaxed">
                {t('sponsorship.successDesc', { name: artisanName })}
              </p>
            </div>
            <div className="pt-4">
              <Button variant="heritage" onClick={handleClose} className="px-6 py-2.5 text-sm">
                {t('sponsorship.doneButton')}
              </Button>
            </div>
          </div>
        )}
      </div>
    </HeritageModal>
  );
};
