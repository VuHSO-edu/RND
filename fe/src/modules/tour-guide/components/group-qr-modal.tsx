import React, { useState, useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import { useTranslation } from 'react-i18next';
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
  onSessionCreated
}) => {
  const { t } = useTranslation();
  const createMutation = useCreateGroupSession();

  const [tourName, setTourName] = useState('');
  const [visitorCount, setVisitorCount] = useState(15);
  const [targetLanguage, setTargetLanguage] = useState('en');
  const [activeHours, setActiveHours] = useState(24);
  const [notes, setNotes] = useState('');

  const [createdSession, setCreatedSession] = useState<GroupSession | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copySuccess, setCopySuccess] = useState(false);

  const tourNameInputRef = useRef<HTMLInputElement>(null);

  // Tự động focus vào trường đầu tiên khi mở modal
  useEffect(() => {
    if (isOpen && !createdSession) {
      setTimeout(() => {
        tourNameInputRef.current?.focus();
      }, 150);
    }
  }, [isOpen, createdSession]);

  // Sinh ảnh QR khi phiên đoàn được tạo thành công
  useEffect(() => {
    if (createdSession) {
      const fullUrl = `${window.location.origin}/g/${createdSession.groupCode}`;
      QRCode.toDataURL(fullUrl, {
        width: 320,
        margin: 2,
        color: {
          dark: '#1A365D',
          light: '#FFFFFF'
        }
      })
        .then((url) => setQrDataUrl(url))
        .catch((err) => console.error('Lỗi sinh mã QR:', err));
    }
  }, [createdSession]);

  const handleReset = () => {
    setTourName('');
    setVisitorCount(15);
    setTargetLanguage('en');
    setActiveHours(24);
    setNotes('');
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
    if (!tourName.trim()) {
      alert(t('common.validation.required', { field: t('tourGuide.tourName') }));
      tourNameInputRef.current?.focus();
      return;
    }

    try {
      const newSession = await createMutation.mutateAsync({
        tourName: tourName.trim(),
        visitorCount: Number(visitorCount) || 1,
        targetLanguage,
        activeHours: Number(activeHours) || 24,
        notes: notes.trim() || undefined
      });

      setCreatedSession(newSession);
      if (onSessionCreated) {
        onSessionCreated(newSession);
      }
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Có lỗi xảy ra khi tạo phiên đoàn';
      alert(errorMsg);
    }
  };

  const handleCopyLink = () => {
    if (createdSession) {
      const link = `${window.location.origin}/g/${createdSession.groupCode}`;
      navigator.clipboard.writeText(link);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2500);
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

  return (
    <HeritageModal
      isOpen={isOpen}
      onClose={handleClose}
      title={t('common.popupTitle')}
      subtitle={createdSession ? t('tourGuide.qrTitle') : t('tourGuide.sessionModalTitle')}
      isDirty={isDirty && !createdSession}
      maxWidth="md"
      showFooter={!createdSession}
      onSave={handleSave}
      saveLoading={createMutation.isPending}
      saveLabel={t('common.button.save')}
      cancelLabel={t('common.button.cancel')}
    >
      {!createdSession ? (
        <div className="space-y-4 py-2 font-tahoma text-[13px]">
          <div>
            <label className="block text-[13px] font-medium text-[#000000] mb-1">
              {t('tourGuide.tourName')} <span className="text-[#C53030]">*</span>
            </label>
            <input
              ref={tourNameInputRef}
              type="text"
              value={tourName}
              onChange={(e) => setTourName(e.target.value)}
              placeholder={t('tourGuide.tourNamePlaceholder')}
              className="w-full px-3 py-2 border border-[#d9d9d9] rounded-[6px] text-[#1677ff] focus:outline-none focus:border-[#1677ff] text-[13px]"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[13px] font-medium text-[#000000] mb-1">
                {t('tourGuide.visitorCount')}
              </label>
              <input
                type="number"
                min={1}
                max={200}
                value={visitorCount}
                onChange={(e) => setVisitorCount(parseInt(e.target.value, 10) || 1)}
                className="w-full px-3 py-2 border border-[#d9d9d9] rounded-[6px] text-[#1677ff] focus:outline-none focus:border-[#1677ff] text-[13px]"
              />
            </div>

            <div>
              <label className="block text-[13px] font-medium text-[#000000] mb-1">
                {t('tourGuide.targetLanguage')}
              </label>
              <select
                value={targetLanguage}
                onChange={(e) => setTargetLanguage(e.target.value)}
                className="w-full px-3 py-2 border border-[#d9d9d9] rounded-[6px] text-[#1677ff] focus:outline-none focus:border-[#1677ff] text-[13px] bg-white"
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
            <label className="block text-[13px] font-medium text-[#000000] mb-1">
              {t('tourGuide.activeHours')}
            </label>
            <select
              value={activeHours}
              onChange={(e) => setActiveHours(parseInt(e.target.value, 10) || 24)}
              className="w-full px-3 py-2 border border-[#d9d9d9] rounded-[6px] text-[#1677ff] focus:outline-none focus:border-[#1677ff] text-[13px] bg-white"
            >
              <option value={12}>12 Giờ</option>
              <option value={24}>24 Giờ (1 Ngày - Mặc định)</option>
              <option value={48}>48 Giờ (2 Ngày)</option>
              <option value={72}>72 Giờ (3 Ngày)</option>
            </select>
          </div>

          <div>
            <label className="block text-[13px] font-medium text-[#000000] mb-1">
              {t('tourGuide.notes')}
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t('tourGuide.notesPlaceholder')}
              className="w-full px-3 py-2 border border-[#d9d9d9] rounded-[6px] text-[#1677ff] focus:outline-none focus:border-[#1677ff] text-[13px]"
            />
          </div>
        </div>
      ) : (
        <div className="py-4 text-center font-tahoma">
          <div className="bg-[#FBF9F5] p-6 rounded-lg border border-[#e2e8f0] inline-block shadow-sm">
            {qrDataUrl ? (
              <img src={qrDataUrl} alt="Tour Group QR Code" className="w-56 h-56 mx-auto mb-3 rounded" />
            ) : (
              <div className="w-56 h-56 flex items-center justify-center text-gray-400">Đang tạo mã QR...</div>
            )}
            <div className="text-[14px] font-bold text-[#1A365D] tracking-wide font-mono">
              {createdSession.groupCode}
            </div>
            <div className="text-[12px] text-gray-500 mt-1">
              {createdSession.tourName}
            </div>
          </div>

          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleCopyLink}
              className="w-full sm:w-auto px-4 py-2 bg-[#1A365D] text-white rounded text-[13px] font-medium hover:bg-[#152c4d] transition-colors"
            >
              {copySuccess ? t('tourGuide.copied') : t('tourGuide.copyLink')}
            </button>
            <button
              type="button"
              onClick={handleDownloadQr}
              className="w-full sm:w-auto px-4 py-2 bg-[#2C7A7B] text-white rounded text-[13px] font-medium hover:bg-[#236364] transition-colors"
            >
              {t('tourGuide.downloadQr')}
            </button>
            <button
              type="button"
              onClick={handleClose}
              className="w-full sm:w-auto px-4 py-2 border border-gray-300 text-gray-700 rounded text-[13px] hover:bg-gray-100 transition-colors"
            >
              {t('common.button.cancel')}
            </button>
          </div>
        </div>
      )}
    </HeritageModal>
  );
};
