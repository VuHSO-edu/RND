import React from 'react';
import { Award, ShieldCheck, Compass, Landmark, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '../ui/Button';
import { HeritageModal } from '../ui/HeritageModal';

interface HeritageCollectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  userName?: string;
  onSelectPassport?: (code: string) => void;
}

export const HeritageCollectionModal: React.FC<HeritageCollectionModalProps> = ({
  isOpen,
  onClose,
  userName = 'Trần Văn Bảo',
  onSelectPassport,
}) => {
  const { t } = useTranslation('portals');

  const badges = [
    {
      icon: Award,
      title: t('collection.badges.ceramicTitle'),
      subtitle: t('collection.badges.ceramicSub'),
      desc: t('collection.badges.ceramicDesc'),
      level: t('collection.badges.ceramicLevel'),
      earnedDate: t('collection.badges.ceramicDate'),
    },
    {
      icon: Landmark,
      title: t('collection.badges.villageTitle'),
      subtitle: t('collection.badges.villageSub'),
      desc: t('collection.badges.villageDesc'),
      level: t('collection.badges.villageLevel'),
      earnedDate: t('collection.badges.villageDate'),
    },
    {
      icon: Compass,
      title: t('collection.badges.artisanTitle'),
      subtitle: t('collection.badges.artisanSub'),
      desc: t('collection.badges.artisanDesc'),
      level: t('collection.badges.artisanLevel'),
      earnedDate: t('collection.badges.artisanDate'),
    },
  ];

  const collectedPassports = [
    {
      code: 'VN-BT882194',
      name: t('collection.items.item1Name'),
      village: t('collection.items.item1Village'),
      date: t('collection.items.item1Date'),
    },
    {
      code: 'VN-VP102834',
      name: t('collection.items.item2Name'),
      village: t('collection.items.item2Village'),
      date: t('collection.items.item2Date'),
    },
    {
      code: 'VN-NX492810',
      name: t('collection.items.item3Name'),
      village: t('collection.items.item3Village'),
      date: t('collection.items.item3Date'),
    },
  ];

  return (
    <HeritageModal
      isOpen={isOpen}
      onClose={onClose}
      title={t('collection.modalTitle')}
      subtitle={t('collection.modalSubtitle')}
      maxWidth="2xl"
    >
      <div className="space-y-6 font-sans">
        <div className="p-5 rounded-xl bg-heritage-indigo text-heritage-paper border border-heritage-bronze/40 flex items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-xs text-heritage-goldLight font-bold block">
              {t('collection.collectorLevel')}
            </span>
            <h4 className="font-heading font-bold text-lg text-heritage-paper">{userName}</h4>
            <p className="text-xs text-heritage-paper/85">
              <strong>{t('collection.rankValue')}</strong>
            </p>
          </div>

          <div className="text-right shrink-0">
            <span className="text-2xl font-heading font-bold text-heritage-goldLight block tabular-nums">
              2.450
            </span>
            <span className="text-xs text-heritage-paper/85">{t('collection.pointsLabel')}</span>
          </div>
        </div>

        <div className="space-y-3">
          <h4 className="font-heading font-bold text-sm text-heritage-indigo flex items-center gap-2">
            <Award className="w-4 h-4 text-heritage-bronze" aria-hidden="true" />
            <span>{t('collection.badgesHeading')}</span>
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {badges.map((b, idx) => {
              const IconComponent = b.icon;
              return (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-heritage-surfaceElevated border border-heritage-border space-y-2 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="w-10 h-10 rounded-lg bg-heritage-paperWarm border border-heritage-border flex items-center justify-center text-heritage-red">
                      <IconComponent className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div>
                      <strong className="text-sm font-bold text-heritage-indigo block">{b.title}</strong>
                      <span className="text-xs text-heritage-bronze font-semibold block">{b.subtitle}</span>
                    </div>
                    <p className="text-xs text-heritage-subtext leading-relaxed">{b.desc}</p>
                  </div>
                  <div className="pt-2 border-t border-heritage-border flex justify-between text-xs text-heritage-subtext tabular-nums">
                    <span className="font-semibold">{b.level}</span>
                    <span>{b.earnedDate}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-3">
          <h4 className="font-heading font-bold text-sm text-heritage-indigo flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-heritage-success" aria-hidden="true" />
            <span>{t('collection.passportsHeading')}</span>
          </h4>

          <div className="space-y-2">
            {collectedPassports.map((item) => (
              <button
                key={item.code}
                type="button"
                onClick={() => {
                  if (onSelectPassport) {
                    onSelectPassport(item.code);
                    onClose();
                  }
                }}
                className="w-full text-left p-3.5 rounded-xl bg-heritage-surfaceElevated border border-heritage-border flex items-center justify-between gap-3 text-xs cursor-pointer hover:bg-heritage-paper hover:border-heritage-gold transition-colors"
                title={t('collection.passportTooltip')}
              >
                <div className="space-y-1 min-w-0">
                  <strong className="text-sm text-heritage-indigo font-bold block truncate">{item.name}</strong>
                  <div className="text-xs text-heritage-subtext flex items-center gap-2 flex-wrap">
                    <span className="text-heritage-red font-semibold">{item.village}</span>
                    <span className="font-mono">{item.code}</span>
                  </div>
                </div>

                <div className="text-right shrink-0 flex items-center gap-2">
                  <div>
                    <span className="px-2.5 py-0.5 rounded bg-heritage-success/10 text-heritage-success text-xs font-bold block">
                      {t('collection.verifiedTag')}
                    </span>
                    <span className="text-xs text-heritage-subtext tabular-nums">{item.date}</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-heritage-subtext" aria-hidden="true" />
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-heritage-border flex justify-end">
          <Button variant="heritage" size="sm" onClick={onClose}>
            {t('collection.closeButton')}
          </Button>
        </div>
      </div>
    </HeritageModal>
  );
};
