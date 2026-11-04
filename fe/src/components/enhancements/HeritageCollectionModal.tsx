import React, { useState } from 'react';
import { 
  X, Award, ShieldCheck, Compass, Heart, 
  MapPin, CheckCircle2, ChevronRight, Star, Landmark
} from 'lucide-react';
import { Button } from '../ui/Button';

interface HeritageCollectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  userName?: string;
  onSelectPassport?: (code: string) => void;
}

export const HeritageCollectionModal: React.FC<HeritageCollectionModalProps> = ({
  isOpen,
  onClose,
  userName = 'Trần Văn Bảo',
  onSelectPassport
}) => {
  if (!isOpen) return null;

  const badges = [
    {
      icon: Award,
      title: 'Ceramic Collector',
      subtitle: 'Nhà Sưu Tầm Gốm Sứ',
      desc: 'Đã sở hữu 3 tác phẩm gốm men rạn Bát Tràng và men ngọc Chu Đậu đạt chuẩn Hộ Chiếu Di Sản.',
      level: 'Bậc Vàng',
      earnedDate: '15/08/2026'
    },
    {
      icon: Landmark,
      title: 'Village Explorer',
      subtitle: 'Nhà Thám Hiểm Làng Nghề',
      desc: 'Đã quét tem QR định vị và hoàn thành tour trải nghiệm tại 8 làng nghề truyền thống.',
      level: 'Bậc Bạc',
      earnedDate: '22/07/2026'
    },
    {
      icon: Compass,
      title: 'Artisan Supporter',
      subtitle: 'Người Bảo Trợ Nghệ Nhân',
      desc: 'Đang tham gia gói bảo trợ nghề thủ công, đóng góp duy trì lò nung củi cổ truyền.',
      level: 'Bậc Kim Cương',
      earnedDate: '01/09/2026'
    }
  ];

  const collectedPassports = [
    { code: 'VN-BT882194', name: 'Đôi Lục Bình Men Rạn Bát Tràng', village: 'Bát Tràng', date: 'Tháng 08/2026' },
    { code: 'VN-VP102834', name: 'Khăn Choàng Lụa Tơ Tằm Dệt Mây', village: 'Vạn Phúc', date: 'Tháng 09/2026' },
    { code: 'VN-NX492810', name: 'Tượng Đồng Thần Quang Đúc Liền', village: 'Ngũ Xã', date: 'Tháng 07/2026' }
  ];

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-heritage-paper rounded-3xl border border-heritage-gold shadow-2xl overflow-hidden flex flex-col my-auto">
        {/* Header */}
        <div className="bg-[#1A365D] text-white px-6 h-14 flex items-center justify-between border-b border-[#B7791F]/30">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-[#8B1E1E] flex items-center justify-center text-[#B7791F] shadow-inner">
              <Award className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-heading font-bold text-sm tracking-wide text-white">
                BHTT | BỘ SƯU TẬP DI SẢN • HERITAGE COLLECTION
              </h3>
              <p className="text-[11px] text-white/70">
                Hồ sơ quyền sở hữu và thành tích bảo tồn văn hóa của bạn
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-white/70 hover:text-white rounded-lg hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 md:p-8 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* User Collector Level Card */}
          <div className="p-5 rounded-2xl bg-gradient-to-r from-[#1C2D37] via-[#2A3F4C] to-[#1C2D37] text-white border border-heritage-gold/50 shadow-lg flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-[10px] text-heritage-gold font-bold uppercase tracking-wider">
                Cấp Độ Người Sưu Tầm
              </span>
              <h4 className="font-heading font-bold text-lg text-white">
                {userName}
              </h4>
              <p className="text-xs text-white/70">
                Hạng: <strong>Bậc 3 • Người Sưu Tầm Tinh Hoa</strong>
              </p>
            </div>

            <div className="text-right">
              <span className="text-2xl font-heading font-bold text-heritage-gold block">2.450</span>
              <span className="text-[10px] text-white/70">Điểm Di Sản Tích Lũy</span>
            </div>
          </div>

          {/* Badges Section */}
          <div className="space-y-3">
            <h4 className="font-heading font-bold text-sm text-[#1A365D] flex items-center gap-2">
              <Award className="w-4 h-4 text-[#B7791F]" />
              <span>Huy Hiệu Di Sản Đã Đạt Được</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {badges.map((b, idx) => {
                const IconComponent = b.icon;
                return (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-white border border-[#E5DCCB] shadow-xs space-y-2 hover:shadow-md transition-all group"
                  >
                    <div className="w-10 h-10 rounded-xl bg-[#FBF9F5] border border-[#E5DCCB] flex items-center justify-center text-[#8B1E1E]">
                      <IconComponent className="w-5 h-5" />
                    </div>
                    <div>
                      <strong className="text-xs font-bold text-[#1A365D] block group-hover:text-[#8B1E1E] transition-colors">
                        {b.title}
                      </strong>
                      <span className="text-[10px] text-[#B7791F] font-bold block">{b.subtitle}</span>
                    </div>
                    <p className="text-[11px] text-[#718096] leading-relaxed">
                      {b.desc}
                    </p>
                    <div className="pt-2 border-t border-[#E5DCCB] flex justify-between text-[9px] font-mono text-stone-400">
                      <span>{b.level}</span>
                      <span>{b.earnedDate}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Collected Heritage Passports */}
          <div className="space-y-3">
            <h4 className="font-heading font-bold text-sm text-heritage-indigo flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Hộ Chiếu Di Sản Thuộc Quyền Sở Hữu (3 Tác Phẩm)</span>
            </h4>

            <div className="space-y-2">
              {collectedPassports.map((item, i) => (
                <div
                  key={i}
                  onClick={() => {
                    if (onSelectPassport) {
                      onSelectPassport(item.code);
                      onClose();
                    }
                  }}
                  className="p-3.5 rounded-xl bg-heritage-surface border border-heritage-border flex items-center justify-between text-xs cursor-pointer hover:bg-white hover:border-heritage-gold transition-all"
                  title="Bấm để mở chi tiết hộ chiếu di sản 3D"
                >
                  <div className="space-y-0.5">
                    <strong className="text-heritage-indigo font-bold">{item.name}</strong>
                    <div className="text-[11px] text-heritage-subtext flex items-center gap-2">
                      <span className="text-heritage-red font-semibold">{item.village}</span>
                      <span>•</span>
                      <span className="font-mono">{item.code}</span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-mono font-bold block">
                      ĐÃ BẢO CHỨNG
                    </span>
                    <span className="text-[10px] text-stone-400">{item.date}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Footer Close Button */}
          <div className="pt-4 border-t border-heritage-border flex justify-end">
            <Button
              variant="heritage"
              size="sm"
              onClick={onClose}
              className="text-xs"
            >
              Đóng Cửa Sổ
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
