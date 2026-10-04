import React, { useState } from 'react';
import { 
  X, Heart, Sparkles, Check, DollarSign, ShieldCheck, 
  Calendar, Gift, Award, CheckCircle2
} from 'lucide-react';
import { Button } from '../ui/Button';

interface ArtisanSponsorshipModalProps {
  isOpen: boolean;
  onClose: () => void;
  artisanName?: string;
  artisanVillage?: string;
}

export const ArtisanSponsorshipModal: React.FC<ArtisanSponsorshipModalProps> = ({
  isOpen,
  onClose,
  artisanName = 'Bùi Hoài Nam',
  artisanVillage = 'Làng Gốm Bát Tràng'
}) => {
  const [selectedTier, setSelectedTier] = useState<string>('tier2');
  const [customAmount, setCustomAmount] = useState<string>('');
  const [isSuccess, setIsSuccess] = useState<boolean>(false);

  if (!isOpen) return null;

  const tiers = [
    {
      id: 'tier1',
      name: 'Đồng Hành Cùng Nghệ Nhân',
      price: '120.000 ₫ / tháng (~$5)',
      benefits: [
        'Nhận bản tin ký sự tạo tác hàng tháng',
        'Huy hiệu Người Bảo Trợ trên hồ sơ di sản',
        'Xem trước các tác phẩm sắp ra lò'
      ]
    },
    {
      id: 'tier2',
      name: 'Người Gìn Giữ Di Sản (Khuyên Dùng)',
      price: '250.000 ₫ / tháng (~$10)',
      isPopular: true,
      benefits: [
        'Tất cả quyền lợi của gói Đồng Hành',
        'Quà tặng mẫu gốm thử nghiệm có khắc chữ ký',
        'Ưu tiên quyền sở hữu tác phẩm độc bản',
        'Lời mời tham dự lễ đỏ lửa lò nung cổ'
      ]
    },
    {
      id: 'tier3',
      name: 'Bảo Trợ Tinh Hoa Cung Đình',
      price: '600.000 ₫ / tháng (~$25)',
      benefits: [
        'Tất cả quyền lợi của gói Gìn Giữ Di Sản',
        'Buổi trò chuyện riêng trực tiếp tại xưởng nghệ nhân',
        'Khắc tên vinh danh trên bia kỷ niệm làng nghề',
        'Giảm 15% khi đặt chế tác theo yêu cầu'
      ]
    }
  ];

  const handleSupport = () => {
    setIsSuccess(true);
  };

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl bg-heritage-paper rounded-3xl border border-heritage-gold/60 shadow-2xl overflow-hidden flex flex-col my-auto">
        {/* Header */}
        <div className="bg-heritage-indigo text-white px-6 py-4 flex items-center justify-between border-b border-heritage-gold/30">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-heritage-red flex items-center justify-center text-heritage-gold shadow-inner">
              <Heart className="w-4 h-4 fill-heritage-gold" />
            </div>
            <div>
              <h3 className="font-heading font-bold text-sm tracking-wide text-white">
                BẢO TRỢ NGHỆ NHÂN • ARTISAN SPONSORSHIP
              </h3>
              <p className="text-[11px] text-white/70">
                Góp phần bảo tồn nghề truyền thống cùng {artisanName}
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
        <div className="p-6 space-y-6">
          {!isSuccess ? (
            <>
              <div className="text-center space-y-1">
                <span className="text-xs uppercase tracking-widest text-heritage-red font-bold">
                  {artisanVillage}
                </span>
                <h4 className="text-xl font-heading font-bold text-heritage-indigo">
                  Chung Tay Cùng Nghệ Nhân {artisanName}
                </h4>
                <p className="text-xs text-heritage-subtext max-w-md mx-auto">
                  Khoản hỗ trợ hàng tháng của bạn giúp nghệ nhân duy trì lò nung củi truyền thống và truyền dạy kỹ nghệ cho thế hệ trẻ.
                </p>
              </div>

              {/* Tiers List */}
              <div className="space-y-3">
                {tiers.map((t) => (
                  <div
                    key={t.id}
                    onClick={() => setSelectedTier(t.id)}
                    className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                      selectedTier === t.id
                        ? 'bg-heritage-surface border-heritage-red shadow-sm'
                        : 'bg-white border-heritage-border hover:bg-stone-50'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <strong className="text-sm font-bold text-heritage-indigo">{t.name}</strong>
                        {t.isPopular && (
                          <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-heritage-red text-white uppercase">
                            Được chọn nhiều
                          </span>
                        )}
                      </div>
                      <span className="text-xs font-bold font-mono text-heritage-red">{t.price}</span>
                    </div>

                    <div className="space-y-1 text-xs text-heritage-subtext">
                      {t.benefits.map((b, i) => (
                        <div key={i} className="flex items-center gap-2">
                          <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>{b}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-heritage-border flex items-center justify-between">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={onClose}
                  className="text-xs"
                >
                  THOÁT
                </Button>
                <Button
                  variant="heritage"
                  size="sm"
                  onClick={handleSupport}
                  className="text-xs shadow-sm gap-1.5"
                >
                  <Heart className="w-3.5 h-3.5 fill-white" />
                  <span>XÁC NHẬN BẢO TRỢ</span>
                </Button>
              </div>
            </>
          ) : (
            <div className="py-8 text-center space-y-4 animate-in fade-in duration-300">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-md">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h4 className="font-heading font-bold text-xl text-heritage-indigo">
                  Cảm Ơn Nghĩa Cử Cao Đẹp Của Quý Khách!
                </h4>
                <p className="text-xs text-heritage-subtext max-w-md mx-auto">
                  Bạn đã trở thành Người Bảo Trợ chính thức của Nghệ nhân {artisanName}. Hệ thống đã gửi thư cảm tạ và kích hoạt huy hiệu Di sản trên tài khoản của bạn.
                </p>
              </div>
              <div className="pt-4">
                <Button
                  variant="heritage"
                  onClick={onClose}
                  className="px-6 py-2.5 text-xs shadow-md"
                >
                  Hoàn Tất &amp; Trở Về
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
