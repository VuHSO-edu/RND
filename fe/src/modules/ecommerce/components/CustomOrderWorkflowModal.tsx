import React, { useState } from 'react';
import { 
  X, Check, ChevronRight, ChevronLeft, Sparkles, Upload, 
  Send, User, DollarSign, Image as ImageIcon, CheckCircle2,
  Hammer, Palette, Clock, Award
} from 'lucide-react';
import { Button } from '../../../components/ui/Button';

interface CustomOrderWorkflowModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultCraft?: string;
}

export const CustomOrderWorkflowModal: React.FC<CustomOrderWorkflowModalProps> = ({
  isOpen,
  onClose,
  defaultCraft = 'Gốm Sứ Men Cổ'
}) => {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);

  // Form states
  const [selectedCraft, setSelectedCraft] = useState<string>(defaultCraft);
  const [ideaDescription, setIdeaDescription] = useState<string>('');
  const [uploadedFile, setUploadedFile] = useState<string | null>(null);
  const [selectedBudget, setSelectedBudget] = useState<string>('15-50tr');
  const [selectedArtisan, setSelectedArtisan] = useState<string>('Nghệ nhân Bùi Hoài Nam');

  if (!isOpen) return null;

  const crafts = [
    { name: '🏺 Gốm Sứ Men Rạn', village: 'Bát Tràng' },
    { name: '🧣 Lụa & Thêu Tơ Tằm', village: 'Vạn Phúc' },
    { name: '🪵 Mỹ Nghệ Gỗ Trầm', village: 'Đồng Kỵ' },
    { name: '🪙 Đúc Đồng & Kim Hoàn', village: 'Ngũ Xã' }
  ];

  const budgets = [
    { id: '<5tr', label: 'Dưới 5.000.000 ₫', sub: 'Tác phẩm nhỏ, quà tặng văn hóa' },
    { id: '5-15tr', label: '5.000.000 ₫ – 15.000.000 ₫', sub: 'Tác phẩm mỹ nghệ độc bản' },
    { id: '15-50tr', label: '15.000.000 ₫ – 50.000.000 ₫', sub: 'Cặp bình, tượng phong thủy cao cấp' },
    { id: '>50tr', label: 'Trên 50.000.000 ₫', sub: 'Kiệt tác cung đình đắp nổi độc bản' }
  ];

  const artisans = [
    { name: 'Nghệ nhân Bùi Hoài Nam', title: 'Nghệ Nhân Nhân Dân', craft: 'Gốm Bát Tràng', exp: '45 năm kinh nghiệm' },
    { name: 'Nghệ nhân Đỗ Thị Kim', title: 'Nghệ Nhân Ưu Tú', craft: 'Lụa Vạn Phúc', exp: '38 năm kinh nghiệm' },
    { name: 'Nghệ nhân Nguyễn Văn Thao', title: 'Nghệ Nhân Làng Nghề', craft: 'Đồng Ngũ Xã', exp: '32 năm kinh nghiệm' }
  ];

  const handleNext = () => {
    if (currentStep < 6) setCurrentStep((prev) => prev + 1);
  };

  const handleBack = () => {
    if (currentStep > 1) setCurrentStep((prev) => prev - 1);
  };

  const handleSubmit = () => {
    setIsSubmitted(true);
  };

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-heritage-paper rounded-3xl border border-heritage-gold/50 shadow-2xl overflow-hidden flex flex-col my-auto">
        {/* Modal Header */}
        <div className="bg-heritage-indigo text-white px-6 py-4 flex items-center justify-between border-b border-heritage-gold/30">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-heritage-red flex items-center justify-center text-heritage-gold shadow-inner">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-heading font-bold text-sm tracking-wide text-white">
                ĐẶT CHẾ TÁC RIÊNG • CUSTOM COMMISSION
              </h3>
              <p className="text-[11px] text-white/70">
                Quy trình tư vấn thiết kế cùng Nghệ nhân tinh hoa làng nghề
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

        {/* 6-Step Stepper Progress Bar */}
        <div className="bg-heritage-surface border-b border-heritage-border px-6 py-3">
          <div className="flex items-center justify-between relative">
            {[1, 2, 3, 4, 5, 6].map((step) => (
              <div key={step} className="flex flex-col items-center relative z-10">
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                    currentStep === step
                      ? 'bg-heritage-red text-white shadow-sm ring-2 ring-heritage-gold'
                      : currentStep > step
                      ? 'bg-emerald-600 text-white'
                      : 'bg-white text-heritage-subtext border border-heritage-border'
                  }`}
                  style={currentStep === step ? { backgroundColor: '#8B1E1E' } : undefined}
                >
                  {currentStep > step ? <Check className="w-3.5 h-3.5" /> : step}
                </div>
                <span className="text-[9px] font-bold text-heritage-subtext mt-1 hidden sm:block">
                  {step === 1 && 'Dòng nghề'}
                  {step === 2 && 'Ý tưởng'}
                  {step === 3 && 'Ảnh mẫu'}
                  {step === 4 && 'Ngân sách'}
                  {step === 5 && 'Nghệ nhân'}
                  {step === 6 && 'Báo giá'}
                </span>
              </div>
            ))}
            {/* Connecting line */}
            <div className="absolute top-3.5 left-4 right-4 h-0.5 bg-heritage-border -z-0" />
          </div>
        </div>

        {/* Step Contents */}
        <div className="p-6 md:p-8 min-h-[320px] flex flex-col justify-between">
          {!isSubmitted ? (
            <>
              {/* STEP 1: CHỌN NGHỀ THỦ CÔNG */}
              {currentStep === 1 && (
                <div className="space-y-4 animate-in fade-in duration-200">
                  <div className="space-y-1">
                    <span className="text-xs uppercase tracking-widest text-heritage-red font-bold">Bước 1 / 6</span>
                    <h4 className="text-lg font-heading font-bold text-heritage-indigo">
                      Chọn Nghề Thủ Công Truyền Thống
                    </h4>
                    <p className="text-xs text-heritage-subtext">
                      Chọn dòng di sản văn hóa bạn muốn đặt chế tác độc bản.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    {crafts.map((craft) => (
                      <div
                        key={craft.name}
                        onClick={() => setSelectedCraft(craft.name)}
                        className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                          selectedCraft === craft.name
                            ? 'bg-heritage-surface border-heritage-red shadow-sm'
                            : 'bg-white border-heritage-border hover:bg-stone-50'
                        }`}
                      >
                        <strong className="text-sm font-bold text-heritage-indigo block">{craft.name}</strong>
                        <span className="text-xs text-heritage-subtext">Làng nghề: {craft.village}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* STEP 2: MÔ TẢ Ý TƯỞNG */}
              {currentStep === 2 && (
                <div className="space-y-4 animate-in fade-in duration-200">
                  <div className="space-y-1">
                    <span className="text-xs uppercase tracking-widest text-heritage-red font-bold">Bước 2 / 6</span>
                    <h4 className="text-lg font-heading font-bold text-heritage-indigo">
                      Mô Tả Ý Tưởng &amp; Kích Thước Mong Muốn
                    </h4>
                    <p className="text-xs text-heritage-subtext">
                      Ghi chú chi tiết về không gian trưng bày, hoa văn mong muốn hoặc ý nghĩa phong thủy.
                    </p>
                  </div>

                  <textarea
                    rows={5}
                    value={ideaDescription}
                    onChange={(e) => setIdeaDescription(e.target.value)}
                    placeholder="VD: Tôi muốn đặt một đôi lục bình cao 1m50 họa tích Tùng Cúc Trúc Mai bằng men rạn cổ, có khắc tên gia tộc phía sau..."
                    className="w-full p-4 rounded-2xl border border-heritage-border text-xs text-heritage-indigo focus:outline-none focus:ring-2 focus:ring-heritage-indigo bg-white shadow-inner"
                  />
                </div>
              )}

              {/* STEP 3: TẢI ẢNH MẪU PHÁC THẢO */}
              {currentStep === 3 && (
                <div className="space-y-4 animate-in fade-in duration-200">
                  <div className="space-y-1">
                    <span className="text-xs uppercase tracking-widest text-heritage-red font-bold">Bước 3 / 6</span>
                    <h4 className="text-lg font-heading font-bold text-heritage-indigo">
                      Tải Lên Ảnh Mẫu / Bản Vẽ Phác Thảo (Tùy Chọn)
                    </h4>
                    <p className="text-xs text-heritage-subtext">
                      Ảnh mẫu hoa văn, ảnh phòng khách hoặc bản vẽ kiến trúc để nghệ nhân thẩm định.
                    </p>
                  </div>

                  <div className="border-2 border-dashed border-heritage-border rounded-2xl p-8 text-center bg-heritage-surface hover:bg-stone-100 transition-colors cursor-pointer">
                    <Upload className="w-8 h-8 text-heritage-gold mx-auto mb-2" />
                    <span className="text-xs font-bold text-heritage-indigo block">Kéo thả ảnh hoặc nhấp để chọn tệp</span>
                    <span className="text-[11px] text-heritage-subtext">PNG, JPG tối đa 10MB</span>
                  </div>
                </div>
              )}

              {/* STEP 4: CHỌN MỨC NGÂN SÁCH */}
              {currentStep === 4 && (
                <div className="space-y-4 animate-in fade-in duration-200">
                  <div className="space-y-1">
                    <span className="text-xs uppercase tracking-widest text-heritage-red font-bold">Bước 4 / 6</span>
                    <h4 className="text-lg font-heading font-bold text-heritage-indigo">
                      Mức Ngân Sách Dự Kiến
                    </h4>
                    <p className="text-xs text-heritage-subtext">
                      Giúp nghệ nhân tư vấn nguyên liệu tự nhiên và thời gian nung lửa phù hợp nhất.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    {budgets.map((b) => (
                      <div
                        key={b.id}
                        onClick={() => setSelectedBudget(b.id)}
                        className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                          selectedBudget === b.id
                            ? 'bg-heritage-surface border-heritage-red shadow-sm'
                            : 'bg-white border-heritage-border hover:bg-stone-50'
                        }`}
                      >
                        <strong className="text-xs font-bold text-heritage-red block">{b.label}</strong>
                        <span className="text-[11px] text-heritage-subtext">{b.sub}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* STEP 5: CHỌN NGHỆ NHÂN */}
              {currentStep === 5 && (
                <div className="space-y-4 animate-in fade-in duration-200">
                  <div className="space-y-1">
                    <span className="text-xs uppercase tracking-widest text-heritage-red font-bold">Bước 5 / 6</span>
                    <h4 className="text-lg font-heading font-bold text-heritage-indigo">
                      Chọn Nghệ Nhân Trực Tiếp Đảm Nhận
                    </h4>
                    <p className="text-xs text-heritage-subtext">
                      Tác phẩm độc bản sẽ do chính nghệ nhân vuốt tay và giám sát lò củi.
                    </p>
                  </div>

                  <div className="space-y-2.5 pt-2">
                    {artisans.map((artisan) => (
                      <div
                        key={artisan.name}
                        onClick={() => setSelectedArtisan(artisan.name)}
                        className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex items-center justify-between ${
                          selectedArtisan === artisan.name
                            ? 'bg-heritage-surface border-heritage-red shadow-sm'
                            : 'bg-white border-heritage-border hover:bg-stone-50'
                        }`}
                      >
                        <div>
                          <strong className="text-sm font-bold text-heritage-indigo block">{artisan.name}</strong>
                          <span className="text-xs text-heritage-gold font-bold">{artisan.title} • {artisan.craft}</span>
                          <span className="text-[11px] text-heritage-subtext block">{artisan.exp}</span>
                        </div>
                        {selectedArtisan === artisan.name && (
                          <CheckCircle2 className="w-5 h-5 text-heritage-red" />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* STEP 6: XEM LẠI & GỬI YÊU CẦU BÁO GIÁ */}
              {currentStep === 6 && (
                <div className="space-y-4 animate-in fade-in duration-200">
                  <div className="space-y-1">
                    <span className="text-xs uppercase tracking-widest text-heritage-red font-bold">Bước 6 / 6</span>
                    <h4 className="text-lg font-heading font-bold text-heritage-indigo">
                      Xác Nhận &amp; Gửi Hồ Sơ Tư Vấn
                    </h4>
                    <p className="text-xs text-heritage-subtext">
                      Kiểm tra tóm tắt yêu cầu chế tác trước khi gửi trực tiếp tới xưởng nghệ nhân.
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-heritage-surface border border-heritage-border space-y-2 text-xs">
                    <div className="flex justify-between py-1 border-b border-heritage-border">
                      <span className="text-heritage-subtext">Dòng nghề thủ công:</span>
                      <strong className="text-heritage-indigo">{selectedCraft}</strong>
                    </div>
                    <div className="flex justify-between py-1 border-b border-heritage-border">
                      <span className="text-heritage-subtext">Nghệ nhân phụ trách:</span>
                      <strong className="text-heritage-red">{selectedArtisan}</strong>
                    </div>
                    <div className="flex justify-between py-1 border-b border-heritage-border">
                      <span className="text-heritage-subtext">Ngân sách dự kiến:</span>
                      <strong className="text-heritage-indigo">
                        {budgets.find(b => b.id === selectedBudget)?.label}
                      </strong>
                    </div>
                    <div className="py-1">
                      <span className="text-heritage-subtext block">Ghi chú ý tưởng:</span>
                      <p className="italic text-gray-700 mt-1">{ideaDescription || 'Yêu cầu tư vấn thiết kế độc bản theo phong thủy gia chủ.'}</p>
                    </div>
                  </div>

                  <p className="text-[11px] text-gray-500 italic">
                    * Nghệ nhân sẽ liên hệ phản hồi bản phác thảo 2D/3D và báo giá chi tiết trong vòng 24–48 giờ làm việc.
                  </p>
                </div>
              )}
            </>
          ) : (
            /* Trạng Thái Gửi Thành Công */
            <div className="py-8 text-center space-y-4 animate-in fade-in duration-300">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-md">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h4 className="font-heading font-bold text-xl text-heritage-indigo">
                  Đã Gửi Yêu Cầu Chế Tác Thành Công!
                </h4>
                <p className="text-xs text-heritage-subtext max-w-md mx-auto">
                  Hồ sơ đặt tác phẩm của quý khách đã được chuyển tới {selectedArtisan}. Nghệ nhân sẽ liên hệ trao đổi phương án chế tác và dựng phối cảnh 3D mẫu.
                </p>
              </div>
              <div className="pt-4">
                <Button
                  variant="heritage"
                  onClick={onClose}
                  className="px-6 py-2.5 text-xs shadow-md"
                >
                  Hoàn Tất &amp; Đóng Cửa Sổ
                </Button>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          {!isSubmitted && (
            <div className="pt-6 border-t border-heritage-border flex items-center justify-between">
              {currentStep > 1 ? (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleBack}
                  className="text-xs"
                >
                  <ChevronLeft className="w-4 h-4 mr-1" />
                  Quay Lại
                </Button>
              ) : (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={onClose}
                  className="text-xs"
                >
                  THOÁT
                </Button>
              )}

              {currentStep < 6 ? (
                <Button
                  variant="heritage"
                  size="sm"
                  onClick={handleNext}
                  className="text-xs shadow-sm"
                >
                  <span>Tiếp Tục</span>
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              ) : (
                <Button
                  variant="heritage"
                  size="sm"
                  onClick={handleSubmit}
                  className="text-xs shadow-sm bg-emerald-700 hover:bg-emerald-800"
                >
                  <Send className="w-4 h-4 mr-1.5" />
                  LƯU DỮ LIỆU &amp; GỬI YÊU CẦU
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
