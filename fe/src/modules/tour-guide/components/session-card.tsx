import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { GroupSession } from '../types';
import { useCompleteGroupSession } from '../api/tour-guide-api';
import { HeritageModal } from '../../../components/ui/HeritageModal';

interface SessionCardProps {
  session: GroupSession;
  onViewQr?: (session: GroupSession) => void;
}

export const SessionCard: React.FC<SessionCardProps> = ({ session, onViewQr }) => {
  const { t } = useTranslation('portals');
  const completeMutation = useCompleteGroupSession();
  const [copied, setCopied] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  const isActive = session.status === 'ACTIVE' && new Date(session.activeTo).getTime() > Date.now();

  const handleCopy = async () => {
    const url = `${window.location.origin}/g/${session.groupCode}`;
    if (!navigator.clipboard?.writeText) {
      toast.error(t('common.clipboardFallback'));
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success(t('tourGuide.copySuccess'));
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error(t('common.clipboardFallback'));
    }
  };

  const handleConfirmComplete = () => {
    completeMutation.mutate(session.id, {
      onSuccess: () => {
        setIsConfirmOpen(false);
      },
    });
  };

  const formatExpiry = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')} - ${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
    } catch {
      return isoString;
    }
  };

  return (
    <>
      <div className="bg-heritage-paperWarm rounded-xl border border-heritage-border p-4 shadow-heritage-card font-sans text-sm flex flex-col justify-between h-full">
        <div>
          <div className="flex items-start justify-between gap-3 mb-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={`px-2.5 py-0.5 rounded text-xs font-semibold ${
                  isActive
                    ? 'bg-heritage-success/10 text-heritage-success'
                    : 'bg-heritage-surface text-heritage-subtext'
                }`}
              >
                {isActive ? t('tourGuide.sessionActive') : t('tourGuide.sessionExpired')}
              </span>
              <span className="text-xs font-mono text-heritage-indigo font-bold bg-heritage-surface px-2 py-0.5 rounded">
                {session.groupCode}
              </span>
            </div>
          </div>

          <h3 className="text-base font-bold text-heritage-indigo line-clamp-2 mb-2 min-h-[44px] leading-snug">
            {session.tourName}
          </h3>

          <div className="grid grid-cols-2 gap-2 text-xs text-heritage-subtext mb-3 bg-heritage-surfaceElevated p-2.5 rounded-lg border border-heritage-border">
            <div>
              <span>{t('tourGuide.visitorsLabel')} </span>
              <strong className="text-heritage-inkDark tabular-nums">
                {t('tourGuide.visitorsUnit', { count: session.visitorCount })}
              </strong>
            </div>
            <div>
              <span>{t('tourGuide.languageLabel')} </span>
              <span className="font-semibold text-heritage-indigo">{session.targetLanguage}</span>
            </div>
            <div className="col-span-2 text-xs pt-1 border-t border-heritage-border">
              <span>{t('tourGuide.validUntil')} </span>
              <span className="text-heritage-ink font-medium tabular-nums">
                {formatExpiry(session.activeTo)}
              </span>
            </div>
          </div>

          {session.notes && (
            <div className="bg-heritage-surfaceElevated p-2.5 rounded-lg border border-heritage-border text-xs text-heritage-subtext mb-3 italic">
              “{session.notes}”
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-heritage-border pt-3 mt-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-heritage-indigo text-heritage-indigo hover:bg-heritage-surface transition-colors cursor-pointer"
            >
              {copied ? t('tourGuide.copySuccess') : t('tourGuide.copyButton')}
            </button>
            {onViewQr && (
              <button
                type="button"
                onClick={() => onViewQr(session)}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-heritage-indigo text-heritage-paper hover:bg-heritage-indigoInk transition-colors cursor-pointer"
              >
                {t('tourGuide.qrCardButton')}
              </button>
            )}
          </div>

          {isActive && (
            <button
              type="button"
              onClick={() => setIsConfirmOpen(true)}
              disabled={completeMutation.isPending}
              className="text-xs text-heritage-danger hover:text-heritage-dangerHover font-semibold disabled:opacity-50 transition-colors cursor-pointer"
            >
              {completeMutation.isPending ? t('tourGuide.closing') : t('tourGuide.completeSession')}
            </button>
          )}
        </div>
      </div>

      <HeritageModal
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        title={t('tourGuide.confirmCompleteTitle')}
        maxWidth="sm"
        showFooter
        onSave={handleConfirmComplete}
        saveLoading={completeMutation.isPending}
        saveLabel={t('common.save')}
        cancelLabel={t('common.exit')}
      >
        <p className="text-sm text-heritage-ink font-sans leading-relaxed m-0">
          {t('tourGuide.confirmComplete', { name: session.tourName })}
        </p>
      </HeritageModal>
    </>
  );
};
