import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Landmark, Save } from 'lucide-react';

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

export const HeritageModal: React.FC<HeritageModalProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  isDirty = false,
  maxWidth = 'xl',
  showFooter = false,
  onSave,
  saveLabel = 'LƯU DỮ LIỆU',
  cancelLabel = 'THOÁT',
  saveLoading = false,
  headerBackground,
  children
}) => {
  // Lắng nghe phím Esc để đóng modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        handleRequestClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isDirty]);

  const handleRequestClose = () => {
    if (isDirty) {
      const confirmExit = window.confirm('Dữ liệu đã bị thay đổi. Bạn có muốn thoát không?');
      if (confirmExit) {
        onClose();
      }
    } else {
      onClose();
    }
  };

  const maxWidthClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    '2xl': 'max-w-2xl',
    '3xl': 'max-w-3xl',
    '4xl': 'max-w-4xl'
  };

  const defaultBg = headerBackground || 'bg-[#1A365D]';

  return (
    <AnimatePresence>
      {isOpen && (
        <div 
          className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          {/* Lớp nền mờ khi click ra ngoài */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleRequestClose}
            className="fixed inset-0"
          />

          {/* Modal Container Tân Di Sản Bo Góc 16px (rounded-2xl) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className={`relative w-full ${maxWidthClasses[maxWidth]} bg-white rounded-2xl shadow-xl border border-[#E5DCCB] overflow-hidden z-10 my-6`}
          >
            {/* Header 56px Chuẩn BHTT - Men Lam & Viền Vàng Đồng Cổ */}
            <div className={`h-14 min-h-[56px] px-6 ${defaultBg} text-white flex items-center justify-between shrink-0 border-b border-[#B7791F]/40`}>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-white/10 border border-[#B7791F]/50 flex items-center justify-center shrink-0">
                  <Landmark className="w-4 h-4 text-[#F3D279]" />
                </div>
                <div>
                  <h3 className="font-heading text-sm sm:text-base font-bold tracking-wide text-white flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#B7791F]/20 border border-[#B7791F]/40 uppercase tracking-widest text-[#F3D279]">
                      BHTT
                    </span>
                    <span className="text-white/40">|</span>
                    <span>{title}</span>
                  </h3>
                  {subtitle && (
                    <p className="text-[11px] text-white/80 mt-0.5 font-sans font-normal line-clamp-1">
                      {subtitle}
                    </p>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={handleRequestClose}
                className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/90 hover:text-white transition-all active:scale-95 cursor-pointer"
                title="Đóng hộp thoại (Esc)"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Nội dung Form cuộn với nền Giấy Dó dịu mắt */}
            <div className="p-6 max-h-[75vh] overflow-y-auto text-[#1F2937] bg-[#FBF9F5]/50">
              {children}
            </div>

            {/* Footer nút hành động chuẩn 2 nút: LƯU DỮ LIỆU & THOÁT */}
            {showFooter && (
              <div className="px-6 py-3.5 bg-white border-t border-[#E5DCCB] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={handleRequestClose}
                  className="px-5 py-2.5 rounded-lg border border-[#E5DCCB] text-[13px] font-bold text-[#1F2937] bg-white hover:bg-[#F5EFE6] transition-all cursor-pointer"
                >
                  {cancelLabel}
                </button>
                <button
                  type="button"
                  onClick={onSave}
                  disabled={saveLoading}
                  className="px-7 py-2.5 rounded-lg bg-[#8B1E1E] hover:bg-[#A32424] text-white text-[13px] font-bold flex items-center gap-2 shadow-xs transition-all disabled:opacity-50 cursor-pointer"
                >
                  <Save className="w-4 h-4 text-[#F3D279]" />
                  {saveLoading ? 'ĐANG LƯU...' : saveLabel}
                </button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
