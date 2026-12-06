import React, { useState, useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { AlertCircle } from 'lucide-react';
import { HeritageModal } from '../../../components/ui/HeritageModal';
import { useCreateGroupSession } from '../api/tour-guide-api';
import { GroupSession } from '../types';

interface GroupQrModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSessionCreated?: (session: GroupSession) => void;
}

export const GroupQrModal: React.FC<GroupQrModalProps> = ({
  isOpen,
  onClose,
  onSessionCreated,
}) => {
  const { t } = useTranslation('portals');
  const createMutation = useCreateGroupSession();

  const [tourName, setTourName] = useState('');
  const [visitorCount, setVisitorCount] = useState(15);
  const [targetLanguage, setTargetLanguage] = useState('en');
  const [activeHours, setActiveHours] = useState(24);
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const [createdSession, setCreatedSession] = useState<GroupSession | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copySuccess, setCopySuccess] = useState(false);

  const tourNameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen && !createdSession) {
      const timer = window.setTimeout(() => {
        tourNameInputRef.current?.focus();
      }, 150);
      return () => window.clearTimeout(timer);
    }
  }, [isOpen, createdSession]);

  useEffect(() => {
    if (createdSession) {
      const fullUrl = `${window.location.origin}/g/${createdSession.groupCode}`;
      QRCode.toDataURL(fullUrl, {
        width: 320,
        margin: 2,
        color: {
          dark: '#1A365D',
          light: '#FDFBF7',
        },
      })
        .then((url) => setQrDataUrl(url))
        .catch(() => setFormError(t('tourGuide.createError')));
    }
  }, [createdSession, t]);

  const handleReset = () => {
    setTourName('');
    setVisitorCount(15);
    setTargetLanguage('en');
    setActiveHours(24);
    setNotes('');
    setFormError(null);
    setCreatedSession(null);
    setQrDataUrl('');
    setCopySuccess(false);
  };

  const handleClose = () => {
    handleReset();
    onClose();
  };

  const isDirty = Boolean(tourName.trim() || notes.trim());

  const handleSave = async () => {
    setFormError(null);
    if (!tourName.trim()) {
      setFormError(t('common.validation.required', { field: t('tourGuide.tourName') }));
      tourNameInputRef.current?.focus();
      return;
    }

    try {
      const newSession = await createMutation.mutateAsync({
        tourName: tourName.trim(),
        visitorCount: Number(visitorCount) || 1,
        targetLanguage,
        activeHours: Number(activeHours) || 24,
        notes: notes.trim() || undefined,
      });

      setCreatedSession(newSession);
      if (onSessionCreated) {
        onSessionCreated(newSession);
      }
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : t('tourGuide.createError');
      setFormError(errorMsg);
    }
  };

  const handleCopyLink = async () => {
    if (!createdSession) return;
    const link = `${window.location.origin}/g/${createdSession.groupCode}`;
    if (!navigator.clipboard?.writeText) {
      toast.error(t('common.clipboardFallback'));
      return;
    }
    try {
      await navigator.clipboard.writeText(link);
      setCopySuccess(true);
      toast.success(t('tourGuide.copied'));
      window.setTimeout(() => setCopySuccess(false), 2500);
    } catch {
      toast.error(t('common.clipboardFallback'));
    }
  };

  const handleDownloadQr = () => {
    if (qrDataUrl && createdSession) {
      const a = document.createElement('a');
      a.href = qrDataUrl;
      a.download = `QR-${createdSession.groupCode}.png`;
      a.click();
    }
  };

  const inputClass =
    'w-full px-3 py-2 border border-heritage-border rounded-lg text-heritage-indigo bg-heritage-surfaceElevated focus:outline-none focus:border-heritage-indigo text-sm font-medium';

  return (
    <HeritageModal
      isOpen={isOpen}
      onClose={handleClose}
      title={createdSession ? t('tourGuide.qrTitle') : t('tourGuide.sessionModalTitle')}
      isDirty={isDirty && !createdSession}
      maxWidth="md"
      showFooter={!createdSession}
      onSave={handleSave}
      saveLoading={createMutation.isPending}
      saveLabel={t('common.button.save')}
      cancelLabel={t('common.button.cancel')}
    >
      {!createdSession ? (
        <div className="space-y-4 py-1 font-sans text-sm">
          {formError && (
            <div
              role="alert"
              className="p-3 rounded-lg bg-heritage-danger/10 border border-heritage-danger/30 text-heritage-danger text-xs flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{formError}</span>
            </div>
          )}

          <div>
            <label
              htmlFor="group-qr-tour-name"
              className="block text-[13px] font-bold text-heritage-inkDark mb-1"
            >
              {t('tourGuide.tourName')}{' '}
              <span className="text-heritage-danger" aria-hidden="true">
                *
              </span>
            </label>
            <input
              id="group-qr-tour-name"
              ref={tourNameInputRef}
              type="text"
              value={tourName}
              onChange={(e) => setTourName(e.target.value)}
              placeholder={t('tourGuide.tourNamePlaceholder')}
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="group-qr-visitors"
                className="block text-[13px] font-bold text-heritage-inkDark mb-1"
              >
                {t('tourGuide.visitorCount')}
              </label>
              <input
                id="group-qr-visitors"
                type="number"
                min={1}
                max={200}
                value={visitorCount}
                onChange={(e) => setVisitorCount(parseInt(e.target.value, 10) || 1)}
                className={`${inputClass} tabular-nums`}
              />
            </div>

            <div>
              <label
                htmlFor="group-qr-language"
                className="block text-[13px] font-bold text-heritage-inkDark mb-1"
              >
                {t('tourGuide.targetLanguage')}
              </label>
              <select
                id="group-qr-language"
                value={targetLanguage}
                onChange={(e) => setTargetLanguage(e.target.value)}
                className={inputClass}
              >
                <option value="vi">Tiếng Việt (vi)</option>
                <option value="en">English (en)</option>
                <option value="ja">日本語 (ja)</option>
                <option value="ko">한국어 (ko)</option>
                <option value="fr">Français (fr)</option>
                <option value="zh">中文 (zh)</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="group-qr-hours"
              className="block text-[13px] font-bold text-heritage-inkDark mb-1"
            >
              {t('tourGuide.activeHours')}
            </label>
            <select
              id="group-qr-hours"
              value={activeHours}
              onChange={(e) => setActiveHours(parseInt(e.target.value, 10) || 24)}
              className={inputClass}
            >
              <option value={12}>{t('tourGuide.hours12')}</option>
              <option value={24}>{t('tourGuide.hours24')}</option>
              <option value={48}>{t('tourGuide.hours48')}</option>
              <option value={72}>{t('tourGuide.hours72')}</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="group-qr-notes"
              className="block text-[13px] font-bold text-heritage-inkDark mb-1"
            >
              {t('tourGuide.notes')}
            </label>
            <textarea
              id="group-qr-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t('tourGuide.notesPlaceholder')}
              className={inputClass}
            />
          </div>
        </div>
      ) : (
        <div className="py-4 text-center font-sans">
          <div className="bg-heritage-paperWarm p-6 rounded-xl border border-heritage-border inline-block">
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt={`${t('tourGuide.qrTitle')} ${createdSession.groupCode}`}
                className="w-56 h-56 mx-auto mb-3 rounded-lg"
              />
            ) : (
              <div className="w-56 h-56 flex items-center justify-center text-heritage-subtext text-sm">
                {t('tourGuide.qrGenerating')}
              </div>
            )}
            <div className="text-base font-bold text-heritage-indigo font-mono">
              {createdSession.groupCode}
            </div>
            <div className="text-xs text-heritage-subtext mt-1">{createdSession.tourName}</div>
          </div>

          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleCopyLink}
              className="w-full sm:w-auto px-4 py-2 bg-heritage-indigo text-heritage-paper rounded-lg text-sm font-semibold hover:bg-heritage-indigoInk transition-colors cursor-pointer"
            >
              {copySuccess ? t('tourGuide.copied') : t('tourGuide.copyLink')}
            </button>
            <button
              type="button"
              onClick={handleDownloadQr}
              className="w-full sm:w-auto px-4 py-2 bg-heritage-celadon text-heritage-paper rounded-lg text-sm font-semibold hover:bg-heritage-celadonHover transition-colors cursor-pointer"
            >
              {t('tourGuide.downloadQr')}
            </button>
            <button
              type="button"
              onClick={handleClose}
              className="w-full sm:w-auto px-4 py-2 border border-heritage-border text-heritage-indigo bg-heritage-surfaceElevated rounded-lg text-base font-semibold hover:bg-heritage-surface transition-colors cursor-pointer"
            >
              {t('common.button.cancel')}
            </button>
          </div>
        </div>
      )}
    </HeritageModal>
  );
};
