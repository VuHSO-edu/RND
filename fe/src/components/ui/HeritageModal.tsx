import React, { useEffect, useId, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Landmark, Save, AlertTriangle } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export interface HeritageModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  isDirty?: boolean;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl';
  showFooter?: boolean;
  onSave?: () => void;
  saveLabel?: string;
  cancelLabel?: string;
  saveLoading?: boolean;
  headerBackground?: string;
  children: React.ReactNode;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

const openModalStack: string[] = [];

export const HeritageModal: React.FC<HeritageModalProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  isDirty = false,
  maxWidth = 'xl',
  showFooter = false,
  onSave,
  saveLabel,
  cancelLabel,
  saveLoading = false,
  headerBackground,
  children,
}) => {
  const { t } = useTranslation();
  const modalId = useId();
  const titleId = useId();
  const subtitleId = useId();
  const confirmTitleId = useId();

  const dialogRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const confirmDialogRef = useRef<HTMLDivElement>(null);
  const stayBtnRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const wasDirtyConfirmOpenRef = useRef<boolean>(false);

  const [showDirtyConfirm, setShowDirtyConfirm] = useState(false);

  const resolvedSaveLabel = saveLabel ?? t('common.button.save');
  const resolvedCancelLabel = cancelLabel ?? t('common.button.cancel');

  const handleRequestClose = useCallback(() => {
    if (isDirty) {
      setShowDirtyConfirm(true);
    } else {
      onClose();
    }
  }, [isDirty, onClose]);

  const handleConfirmExit = useCallback(() => {
    setShowDirtyConfirm(false);
    onClose();
  }, [onClose]);

  // Đăng ký modal vào stack để modal tầng trên cùng xử lý Esc/Tab độc lập
  useEffect(() => {
    if (!isOpen) return;
    openModalStack.push(modalId);
    return () => {
      const idx = openModalStack.lastIndexOf(modalId);
      if (idx !== -1) {
        openModalStack.splice(idx, 1);
      }
    };
  }, [isOpen, modalId]);

  // Lưu trigger element khi mở và trả focus an toàn khi đóng hoặc unmount
  useEffect(() => {
    if (!isOpen) {
      setShowDirtyConfirm(false);
      return;
    }

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const timer = window.setTimeout(() => {
      const bodyFirstField = bodyRef.current?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
      if (bodyFirstField) {
        bodyFirstField.focus();
        return;
      }
      const firstFocusable = dialogRef.current?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
      if (firstFocusable) {
        firstFocusable.focus();
      } else {
        dialogRef.current?.focus();
      }
    }, 20);

    return () => {
      window.clearTimeout(timer);
      setShowDirtyConfirm(false);
      const target = previousFocusRef.current;
      previousFocusRef.current = null;
      if (target && target.isConnected && typeof target.focus === 'function') {
        target.focus();
      }
    };
  }, [isOpen]);

  // Auto-focus nút "Ở lại" khi mở confirm, và trả focus về modal khi hủy confirm
  useEffect(() => {
    if (showDirtyConfirm) {
      wasDirtyConfirmOpenRef.current = true;
      const timer = window.setTimeout(() => {
        stayBtnRef.current?.focus();
      }, 10);
      return () => window.clearTimeout(timer);
    }

    if (wasDirtyConfirmOpenRef.current && isOpen) {
      wasDirtyConfirmOpenRef.current = false;
      const timer = window.setTimeout(() => {
        const bodyFirstField = bodyRef.current?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
        if (bodyFirstField) {
          bodyFirstField.focus();
        } else {
          dialogRef.current?.focus();
        }
      }, 10);
      return () => window.clearTimeout(timer);
    }
  }, [showDirtyConfirm, isOpen]);

  // Esc + Tab Focus Trap (chỉ modal trên cùng của stack xử lý)
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (openModalStack[openModalStack.length - 1] !== modalId) {
        return;
      }

      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        if (showDirtyConfirm) {
          setShowDirtyConfirm(false);
        } else {
          handleRequestClose();
        }
        return;
      }

      if (e.key === 'Tab') {
        const container = showDirtyConfirm ? confirmDialogRef.current : dialogRef.current;
        if (!container) return;

        const focusables = Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
          (el) => el.offsetParent !== null || el === document.activeElement
        );

        if (focusables.length === 0) {
          e.preventDefault();
          return;
        }

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement as HTMLElement | null;

        if (!container.contains(active)) {
          e.preventDefault();
          first.focus();
          return;
        }

        if (e.shiftKey) {
          if (active === first || active === container) {
            e.preventDefault();
            last.focus();
          }
        } else if (active === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [isOpen, modalId, showDirtyConfirm, handleRequestClose]);

  const maxWidthClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    '2xl': 'max-w-2xl',
    '3xl': 'max-w-3xl',
    '4xl': 'max-w-4xl',
  };

  const defaultBg = headerBackground || 'bg-heritage-indigo';

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-heritage-backdrop overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          aria-describedby={subtitle ? subtitleId : undefined}
        >
          {/* Backdrop click */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleRequestClose}
            className="fixed inset-0"
            aria-hidden="true"
          />

          {/* Modal Container Tân Di Sản Bo Góc 8px (rounded-lg) */}
          <motion.div
            ref={dialogRef}
            tabIndex={-1}
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className={`relative w-full ${maxWidthClasses[maxWidth]} bg-heritage-surfaceElevated rounded-lg shadow-heritage-modal overflow-hidden z-10 my-6 focus:outline-none`}
          >
            {/* Header 56px Chuẩn BHTT */}
            <div
              className={`h-14 min-h-[56px] px-6 ${defaultBg} text-heritage-paper flex items-center justify-between shrink-0 border-b border-heritage-bronze/40`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-heritage-paper/10 border border-heritage-bronze/50 flex items-center justify-center shrink-0">
                  <Landmark className="w-4 h-4 text-heritage-goldLight" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h3
                    id={titleId}
                    className="font-heading text-sm sm:text-base font-bold text-heritage-paper flex items-center gap-2"
                  >
                    <span className="px-2 py-0.5 rounded text-xs font-bold bg-heritage-bronze/25 border border-heritage-bronze/50 text-heritage-goldLight shrink-0">
                      {t('common.popupTitle')}
                    </span>
                    <span className="text-heritage-paper/40" aria-hidden="true">
                      |
                    </span>
                    <span className="truncate">{title}</span>
                  </h3>
                  {subtitle && (
                    <p
                      id={subtitleId}
                      className="text-xs text-heritage-paper/85 mt-0.5 font-sans font-normal line-clamp-1"
                    >
                      {subtitle}
                    </p>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={handleRequestClose}
                aria-label={t('modal.closeTooltip')}
                title={t('modal.closeTooltip')}
                className="w-8 h-8 rounded-lg bg-heritage-paper/10 hover:bg-heritage-paper/20 flex items-center justify-center text-heritage-paper/90 hover:text-heritage-paper transition-colors active:scale-95 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Nội dung Form cuộn trên nền Giấy Dó */}
            <div ref={bodyRef} className="p-6 max-h-[75vh] overflow-y-auto text-heritage-ink bg-heritage-paperWarm">
              {children}
            </div>

            {/* Footer nút hành động chuẩn 2 nút: LƯU DỮ LIỆU & THOÁT ở 16px (text-base) */}
            {showFooter && (
              <div className="px-6 py-3.5 bg-heritage-surfaceElevated border-t border-heritage-border flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={handleRequestClose}
                  className="px-5 py-2.5 rounded-lg border border-heritage-border text-base font-semibold text-heritage-inkDark bg-heritage-surfaceElevated hover:bg-heritage-surface transition-colors cursor-pointer active:scale-[0.98]"
                >
                  {resolvedCancelLabel}
                </button>
                <button
                  type="button"
                  onClick={onSave}
                  disabled={saveLoading}
                  className="px-7 py-2.5 rounded-lg bg-heritage-red hover:bg-heritage-hoverRed text-heritage-paper text-base font-bold flex items-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer active:scale-[0.98]"
                >
                  <Save className="w-4 h-4 text-heritage-goldLight" aria-hidden="true" />
                  <span>{saveLoading ? t('modal.saving') : resolvedSaveLabel}</span>
                </button>
              </div>
            )}
          </motion.div>

          {/* Internal Dirty-Exit Confirm Layer (z-[10010] — luôn nằm trên modal z-[9999]) */}
          {showDirtyConfirm && (
            <div
              className="fixed inset-0 z-[10010] flex items-center justify-center p-4 bg-heritage-backdrop"
              role="alertdialog"
              aria-modal="true"
              aria-labelledby={confirmTitleId}
            >
              <div
                ref={confirmDialogRef}
                className="w-full max-w-md bg-heritage-surfaceElevated rounded-lg shadow-heritage-modal overflow-hidden"
              >
                <div className="h-14 min-h-[56px] px-5 bg-heritage-indigo text-heritage-paper flex items-center gap-2.5 border-b border-heritage-bronze/40">
                  <AlertTriangle className="w-4 h-4 text-heritage-goldLight shrink-0" aria-hidden="true" />
                  <h4 id={confirmTitleId} className="font-heading text-sm font-bold text-heritage-paper">
                    {t('common.popupTitle')} | {t('modal.confirmTitle')}
                  </h4>
                </div>
                <div className="p-5 bg-heritage-paperWarm text-sm text-heritage-ink leading-relaxed">
                  {t('common.validation.confirmExit')}
                </div>
                <div className="px-5 py-3.5 bg-heritage-surfaceElevated border-t border-heritage-border flex items-center justify-end gap-3">
                  <button
                    ref={stayBtnRef}
                    type="button"
                    onClick={() => setShowDirtyConfirm(false)}
                    className="px-4 py-2 rounded-lg border border-heritage-border bg-heritage-surfaceElevated hover:bg-heritage-surface text-sm font-semibold text-heritage-indigo transition-colors cursor-pointer active:scale-[0.98]"
                  >
                    {t('modal.confirmStay')}
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmExit}
                    className="px-5 py-2 rounded-lg bg-heritage-red hover:bg-heritage-hoverRed text-heritage-paper text-sm font-bold transition-colors cursor-pointer active:scale-[0.98]"
                  >
                    {t('modal.confirmLeave')}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </AnimatePresence>
  );
};
