import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, ShieldCheck, AlertCircle } from 'lucide-react';
import { usePublicGroupSession } from '../api/tour-guide-api';

export const PublicGroupLanding: React.FC = () => {
  const { groupCode } = useParams<{ groupCode: string }>();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation('portals');

  const { data: session, isLoading, isError } = usePublicGroupSession(groupCode || '');

  useEffect(() => {
    if (session && session.active) {
      if (session.referralCode) {
        localStorage.setItem('disan360_guide_ref', session.referralCode);
      }
      if (session.groupCode) {
        localStorage.setItem('disan360_group_session', session.groupCode);
      }
      const expiry = Date.now() + 30 * 24 * 60 * 60 * 1000;
      localStorage.setItem('disan360_attribution_expiry', String(expiry));

      if (session.targetLanguage && ['vi', 'en', 'ja', 'ko', 'fr', 'zh'].includes(session.targetLanguage)) {
        void i18n.changeLanguage(session.targetLanguage);
      }
    }
  }, [session, i18n]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-heritage-paperWarm flex items-center justify-center font-sans text-heritage-subtext">
        <div className="text-center" role="status" aria-live="polite">
          <div className="w-12 h-12 border-4 border-heritage-indigo border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm">{t('tourGuide.public.connecting')}</p>
        </div>
      </div>
    );
  }

  if (isError || !session) {
    return (
      <div className="min-h-screen bg-heritage-paperWarm flex items-center justify-center px-4 font-sans">
        <div className="max-w-md w-full bg-heritage-surfaceElevated p-8 rounded-xl border border-heritage-border text-center shadow-heritage-card">
          <div className="w-12 h-12 bg-heritage-danger/10 text-heritage-danger rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-6 h-6" aria-hidden="true" />
          </div>
          <h2 className="text-lg font-heading font-bold text-heritage-indigo mb-2">
            {t('tourGuide.public.notFoundTitle')}
          </h2>
          <p className="text-sm text-heritage-subtext mb-6">
            {t('tourGuide.public.notFoundDesc', { code: groupCode || '' })}
          </p>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="w-full py-2.5 bg-heritage-indigo text-heritage-paper rounded-lg font-semibold text-sm hover:bg-heritage-indigoInk transition-colors cursor-pointer"
          >
            {t('tourGuide.public.exploreShop')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-heritage-paperWarm font-sans py-12 px-4 sm:px-6 flex items-center justify-center">
      <div className="max-w-xl w-full bg-heritage-surfaceElevated rounded-xl border border-heritage-border shadow-heritage-card overflow-hidden">
        <div className="bg-heritage-indigo text-heritage-paper p-6 sm:p-8 text-center">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-heritage-red text-heritage-paper text-xs font-bold rounded-full mb-3">
            <ShieldCheck className="w-3.5 h-3.5 text-heritage-goldLight" aria-hidden="true" />
            <span>{t('tourGuide.public.verifiedBadge')}</span>
          </span>
          <h1 className="text-xl sm:text-2xl font-heading font-bold leading-snug text-heritage-paper">
            {t('tourGuide.welcomeGuest')}
          </h1>
          <p className="text-heritage-paper/85 text-sm mt-2">{t('tourGuide.guestSubtitle')}</p>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div className="bg-heritage-paperWarm p-4 rounded-lg border border-heritage-border">
            <div className="text-xs text-heritage-bronze font-bold mb-1">
              {session.active ? t('tourGuide.public.activeBanner') : t('tourGuide.public.expiredBanner')}
            </div>
            <div className="text-lg font-heading font-bold text-heritage-indigo mb-2">
              {session.tourName}
            </div>

            {session.guideName && (
              <div className="text-sm text-heritage-ink flex items-center gap-2 flex-wrap">
                <span className="text-heritage-subtext">{t('tourGuide.guideLabel')}:</span>
                <strong className="text-heritage-indigo font-semibold">{session.guideName}</strong>
              </div>
            )}
          </div>

          {session.notes && (
            <div className="text-sm text-heritage-ink border border-heritage-celadon/30 px-4 py-3 rounded-lg italic bg-heritage-celadon/5">
              “{session.notes}”
            </div>
          )}

          <div className="border-t border-heritage-border pt-4">
            <p className="text-xs text-heritage-subtext text-center mb-6 leading-relaxed">
              {t('tourGuide.public.escrowNotice')}
            </p>

            <button
              type="button"
              onClick={() => navigate('/shop')}
              className="w-full py-3.5 px-5 bg-heritage-red text-heritage-paper rounded-lg font-bold text-base hover:bg-heritage-hoverRed transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{t('tourGuide.exploreCraft')}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
