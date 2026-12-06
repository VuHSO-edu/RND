import React from 'react';
import { Landmark, Loader2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export const AppGlobalSkeleton: React.FC = () => {
  const { t } = useTranslation();

  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-screen bg-heritage-paperWarm flex flex-col items-center justify-center p-6 text-heritage-indigo select-none"
    >
      <div className="flex flex-col items-center gap-4 text-center max-w-sm">
        <div className="relative w-16 h-16 rounded-2xl bg-heritage-surface border border-heritage-border flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-heritage-red animate-spin" aria-hidden="true" />
          <Landmark className="w-4 h-4 text-heritage-bronze absolute top-1.5 right-1.5" aria-hidden="true" />
        </div>

        <div>
          <h3 className="font-heading text-lg font-bold text-heritage-indigo">
            {t('common.popupTitle')}: {t('common.appName')}
          </h3>
          <p className="text-xs text-heritage-subtext mt-1 font-sans">
            {t('error.loadingApp')}
          </p>
        </div>

        <div className="w-40 h-1.5 bg-heritage-border rounded-full overflow-hidden mt-2" aria-hidden="true">
          <div className="h-full bg-heritage-red rounded-full w-2/3" />
        </div>
      </div>
    </div>
  );
};
