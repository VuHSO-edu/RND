import React from 'react';
import { useTranslation } from 'react-i18next';
import { MapPin, Compass, ChevronDown } from 'lucide-react';
import { Button } from '../../../components/ui/Button';

export interface VillageStorefrontInfo {
  id: number;
  name: string;
  slug: string;
  century: string;
  province: string;
  artisansCount: number;
  specialty: string;
  summary: string;
  coverImage: string;
  passportCount: number;
}

interface DigitalStorefrontHeaderProps {
  currentVillage: VillageStorefrontInfo;
  allVillages: VillageStorefrontInfo[];
  onSelectVillage: (village: VillageStorefrontInfo) => void;
  onExploreOnMap: () => void;
}

export const DigitalStorefrontHeader: React.FC<DigitalStorefrontHeaderProps> = ({
  currentVillage,
  allVillages,
  onSelectVillage,
  onExploreOnMap,
}) => {
  const { t } = useTranslation('commerce');

  return (
    <section className="relative rounded-2xl overflow-hidden border border-heritage-gold/50 shadow-heritage-card bg-heritage-indigo text-heritage-paper mb-8">
      {/* Background Image with Neo-Heritage Scrim */}
      <div className="absolute inset-0">
        <img
          src={currentVillage.coverImage}
          alt={currentVillage.name}
          className="w-full h-full object-cover opacity-30 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-heritage-inkDark via-heritage-inkDark/80 to-heritage-indigo/40" />
      </div>

      <div className="relative z-10 p-6 sm:p-10 space-y-6">
        {/* Top Village Selector Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-heritage-celadon shrink-0" aria-hidden="true" />
            <span className="text-xs font-sans font-semibold text-heritage-goldLight">
              {t('storefront.label')}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative inline-block">
              <select
                aria-label={t('storefront.selectVillageAria')}
                value={currentVillage.id}
                onChange={(e) => {
                  const selected = allVillages.find((v) => v.id === Number(e.target.value));
                  if (selected) onSelectVillage(selected);
                }}
                className="appearance-none bg-heritage-inkDark/90 hover:bg-heritage-indigoDeep text-heritage-paper text-xs font-semibold px-4 py-2 pr-9 rounded-lg border border-heritage-paper/25 focus-visible:outline-2 focus-visible:outline-heritage-goldLight cursor-pointer transition-colors"
              >
                {allVillages.map((v) => (
                  <option key={v.id} value={v.id} className="bg-heritage-indigo text-heritage-paper">
                    {v.name} ({v.province})
                  </option>
                ))}
              </select>
              <ChevronDown
                className="w-3.5 h-3.5 text-heritage-paper/80 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
            </div>

            <Button
              variant="secondary"
              size="sm"
              onClick={onExploreOnMap}
              className="bg-heritage-paper/15 hover:bg-heritage-paper/25 text-heritage-paper border-heritage-paper/25 text-xs gap-1.5 rounded-lg"
            >
              <Compass className="w-3.5 h-3.5 text-heritage-goldLight" aria-hidden="true" />
              <span>{t('storefront.viewGisMap')}</span>
            </Button>
          </div>
        </div>

        {/* Village Title & Story */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-8 space-y-3 min-w-0">
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="font-semibold text-heritage-goldLight flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{currentVillage.province}</span>
              </span>
              <span className="border-l border-heritage-paper/30 pl-3 text-heritage-paper/85 font-sans">
                {t('storefront.founded', { century: currentVillage.century })}
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-heading font-bold text-heritage-paper leading-tight">
              {currentVillage.name}
            </h1>

            <p className="text-xs sm:text-sm text-heritage-paper/85 leading-relaxed font-sans max-w-2xl">
              {currentVillage.summary}
            </p>
          </div>

          {/* Quick Metrics of Village */}
          <div className="lg:col-span-4 grid grid-cols-3 gap-3 p-4 rounded-xl bg-heritage-inkDark/85 border border-heritage-paper/15 text-center">
            <div>
              <span className="text-xl font-heading font-bold text-heritage-goldLight block tabular-nums">
                {currentVillage.artisansCount}
              </span>
              <span className="text-xs text-heritage-paper/80">{t('storefront.artisansLabel')}</span>
            </div>
            <div>
              <span className="text-xl font-heading font-bold text-heritage-paper block tabular-nums">
                {currentVillage.passportCount}
              </span>
              <span className="text-xs text-heritage-paper/80">{t('storefront.passportsLabel')}</span>
            </div>
            <div>
              <span className="text-xl font-heading font-bold text-heritage-goldLight block tabular-nums">
                100%
              </span>
              <span className="text-xs text-heritage-paper/80">{t('storefront.verifiedLabel')}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
