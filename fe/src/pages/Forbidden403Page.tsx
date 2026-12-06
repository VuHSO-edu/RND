import React from 'react';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '../stores/useAuthStore';
import { Button } from '../components/ui/Button';

interface Forbidden403PageProps {
  onBackToHome?: () => void;
}

export const Forbidden403Page: React.FC<Forbidden403PageProps> = ({ onBackToHome }) => {
  const { t } = useTranslation('portals');
  const { user, switchDevRole, setForbidden } = useAuthStore();

  const handleReturnHome = () => {
    setForbidden(false);
    if (onBackToHome) {
      onBackToHome();
    } else {
      window.location.href = '/';
    }
  };

  return (
    <div className="min-h-screen bg-heritage-paper flex items-center justify-center p-6 text-heritage-indigo">
      <div className="w-full max-w-md bg-heritage-surfaceElevated rounded-2xl p-8 border border-heritage-border shadow-heritage-card text-center space-y-6">
        <div className="mx-auto w-20 h-20 rounded-2xl bg-heritage-danger/10 border border-heritage-red flex items-center justify-center text-heritage-red">
          <ShieldAlert className="w-10 h-10" aria-hidden="true" />
        </div>

        <div className="space-y-2">
          <span className="text-xs font-bold text-heritage-bronze font-sans inline-block">
            {t('forbidden.badge')}
          </span>
          <h2 className="font-heading text-2xl font-bold text-heritage-indigo">
            {t('forbidden.heading')}
          </h2>
          <p className="text-sm text-heritage-subtext leading-relaxed font-sans">
            {t('forbidden.description', { role: user?.role || t('forbidden.guestRole') })}
          </p>
        </div>

        <div className="p-4 bg-heritage-paperWarm rounded-xl border border-heritage-border text-left text-xs space-y-2 font-sans">
          <div className="flex justify-between gap-2 text-heritage-subtext">
            <span>{t('forbidden.userLabel')}</span>
            <span className="font-semibold text-heritage-indigo">
              {user?.fullName || t('forbidden.guestName')}
            </span>
          </div>
          <div className="flex justify-between gap-2 text-heritage-subtext">
            <span>{t('forbidden.roleLabel')}</span>
            <span className="font-bold text-heritage-red">{user?.role || 'CUSTOMER'}</span>
          </div>
          <div className="flex justify-between gap-2 text-heritage-subtext">
            <span>{t('forbidden.codeLabel')}</span>
            <span className="text-heritage-subtext font-semibold">{t('forbidden.errorCode')}</span>
          </div>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row items-center gap-3 justify-center">
          <Button variant="secondary" onClick={handleReturnHome} className="w-full sm:w-auto">
            <ArrowLeft className="w-4 h-4 mr-2" aria-hidden="true" />
            <span>{t('forbidden.backHome')}</span>
          </Button>

          {import.meta.env.DEV && (
            <Button
              variant="primary"
              onClick={() => {
                setForbidden(false);
                switchDevRole('SUPER_ADMIN');
                handleReturnHome();
              }}
              className="w-full sm:w-auto text-xs"
            >
              {t('forbidden.devSwitchAdmin')}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
