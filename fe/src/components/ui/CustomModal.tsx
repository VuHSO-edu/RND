import React, { useEffect } from 'react';
import { X, Landmark } from 'lucide-react';

interface CustomModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  isDirty?: boolean;
  children: React.ReactNode;
}

export const CustomModal: React.FC<CustomModalProps> = ({
  isOpen,
  onClose,
  title = 'BHTT', // Title mặc định của toàn bộ popup theo rule
  isDirty = false,
  children
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        handleRequestClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isDirty]);

  if (!isOpen) return null;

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

  return (
    // Z-Index nâng lên 9999 để không bao giờ bị Leaflet Map hoặc floating overlay đè lên
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div 
        className="w-full max-w-2xl bg-white shadow-xl border border-[#E5DCCB] rounded-2xl overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-150"
      >
        {/* Header chiều cao cố định 56px với tông màu Xanh Men Lam & Viền Vàng Đồng Cổ */}
        <div 
          className="h-14 min-h-[56px] px-6 bg-[#1A365D] text-white flex items-center justify-between shrink-0 border-b border-[#B7791F]/40"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-white/10 border border-[#B7791F]/50 flex items-center justify-center">
              <Landmark className="w-4 h-4 text-[#F3D279]" />
            </div>
            <h3 className="text-sm font-heading font-bold text-white tracking-wide uppercase flex items-center gap-2">
              <span className="text-[#F3D279]">BHTT</span>
              <span className="text-white/40">|</span>
              <span>{title}</span>
            </h3>
          </div>
          <button
            onClick={handleRequestClose}
            className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            title="Đóng hộp thoại (Esc)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body nền Giấy Dó nhẹ nhàng */}
        <div className="p-6 overflow-y-auto max-h-[75vh] bg-[#FBF9F5]/40 text-[#1F2937]">
          {children}
        </div>
      </div>
    </div>
  );
};
