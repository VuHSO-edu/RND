import React, { useState } from 'react';
import { Modal } from 'antd';
import { 
  X, Check, ChevronRight, ChevronLeft, Upload, 
  Send, CheckCircle2, Hammer
} from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { apiClient } from '../../../services/apiClient';

interface CustomOrderWorkflowModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultCraft?: string;
}

export const CustomOrderWorkflowModal: React.FC<CustomOrderWorkflowModalProps> = ({
  isOpen,
  onClose,
  defaultCraft = 'Gốm Sứ Men Rạn'
}) => {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isDirty, setIsDirty] = useState<boolean>(false);

  // Form states
  const [selectedCraft, setSelectedCraft] = useState<string>(defaultCraft);
  const [ideaDescription, setIdeaDescription] = useState<string>('');
  const [selectedBudget, setSelectedBudget] = useState<string>('15-50tr');
  const [selectedArtisan, setSelectedArtisan] = useState<string>('Nghệ nhân Bùi Hoài Nam');

  if (!isOpen) return null;

  const crafts = [
    { name: 'Gốm Sứ Men Rạn', village: 'Làng Gốm Bát Tràng' },
    { name: 'Lụa & Thêu Tơ Tằm', village: 'Làng Lụa Vạn Phúc' },
    { name: 'Mỹ Nghệ Gỗ Trầm', village: 'Làng Mộc Đồng Kỵ' },
    { name: 'Đúc Đồng & Khảm Tam Khí', village: 'Làng Đồng Đại Bái' }
  ];

  const budgets = [
    { id: '<5tr', label: 'Dưới 5.000.000 ₫', amount: 4000000, sub: 'Tác phẩm nhỏ, quà tặng văn hóa' },
    { id: '5-15tr', label: '5.000.000 ₫ – 15.000.000 ₫', amount: 10000000, sub: 'Tác phẩm mỹ nghệ độc bản' },
    { id: '15-50tr', label: '15.000.000 ₫ – 50.000.000 ₫', amount: 30000000, sub: 'Cặp bình, tượng phong thủy cao cấp' },
    { id: '>50tr', label: 'Trên 50.000.000 ₫', amount: 65000000, sub: 'Kiệt tác cung đình đắp nổi độc bản' }
  ];

  const artisans = [
    { id: 1, name: 'Nghệ nhân Bùi Hoài Nam', title: 'Nghệ Nhân Nhân Dân', craft: 'Gốm Bát Tràng', exp: '45 năm kinh nghiệm' },
    { id: 2, name: 'Nghệ nhân Triệu Thị Cát', title: 'Nghệ Nhân Ưu Tú', craft: 'Lụa Vạn Phúc', exp: '38 năm kinh nghiệm' },
    { id: 8, name: 'Nghệ nhân Nguyễn Văn Sính', title: 'Nghệ Nhân Ưu Tú', craft: 'Đồng Đại Bái', exp: '35 năm kinh nghiệm' }
  ];

  const handleSafeClose = () => {
    if (isDirty && !isSubmitted) {
      Modal.confirm({
        title: 'BHTT',
        content: 'Dữ liệu đã bị thay đổi. Bạn có muốn thoát không?',
        okText: 'THOÁT',
        cancelText: 'Ở LẠI',
        onOk: () => {
          setIsDirty(false);
          onClose();
        }
      });
      return;
    }
    onClose();
  };

  const handleNext = () => {
    if (currentStep === 2 && !ideaDescription.trim()) {
      Modal.warning({
        title: 'BHTT',
        content: 'Vui lòng nhập mô tả ý tưởng và kích thước mong muốn (không được để trống).',
        okText: 'ĐÓNG'
      });
      return;
    }
    if (currentStep < 6) setCurrentStep((prev) => prev + 1);
  };

  const handleBack = () => {
    if (currentStep > 1) setCurrentStep((prev) => prev - 1);
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    const chosenArtisan = artisans.find((a) => a.name === selectedArtisan) || artisans[0];
    const chosenBudget = budgets.find((b) => b.id === selectedBudget) || budgets[2];

    try {
      await apiClient.post('/commissions', {
        artisanId: chosenArtisan.id,
        title: `Đặt chế tác độc bản: ${selectedCraft}`,
        craftCategory: selectedCraft,
        description: ideaDescription.trim() || 'Yêu cầu tư vấn thiết kế độc bản theo quy chuẩn truyền thống.',
        estimatedBudget: chosenBudget.amount,
      });
      // Chỉ chuyển sang màn hình thành công khi POST thực sự thành công
      setIsSubmitted(true);
      setIsDirty(false);
    } catch {
      // Không giả lập thành công: báo lỗi trung thực, giữ nguyên form để khách chỉnh sửa & thử lại
      Modal.error({
        title: 'BHTT',
        content: 'Không thể gửi hồ sơ đặt chế tác lúc này. Vui lòng kiểm tra kết nối mạng và thử lại.',
        okText: 'ĐÓNG'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
      <div className="relative w-full max-w-2xl bg-[#FBF9F5] rounded-lg border border-[#E5DCCB] shadow-2xl overflow-hidden flex flex-col my-auto">
        {/* Modal Header chuẩn 56px */}
        <div className="bg-[#1A365D] text-white px-6 h-[56px] flex items-center justify-between border-b border-[#B7791F]/40">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#8B1E1E] flex items-center justify-center text-[#F3D279]">
              <Hammer className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-heading font-bold text-sm tracking-wide text-white">
                BHTT • ĐẶT CHẾ TÁC RIÊNG CÙNG NGHỆ NHÂN
              </h3>
            </div>
          </div>

          <button
            onClick={handleSafeClose}
            className="p-1.5 text-white/70 hover:text-white rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 6-Step Stepper Progress Bar */}
        <div className="bg-[#F5EFE6] border-b border-[#E5DCCB] px-6 py-3">
          <div className="flex items-center justify-between relative">
            {[1, 2, 3, 4, 5, 6].map((step) => (
              <div key={step} className="flex flex-col items-center relative z-10">
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                    currentStep === step
                      ? 'bg-[#8B1E1E] text-white shadow-xs ring-2 ring-[#B7791F]'
                      : currentStep > step
                      ? 'bg-[#2C7A7B] text-white'
                      : 'bg-white text-[#5C5346] border border-[#E5DCCB]'
                  }`}
                >
                  {currentStep > step ? <Check className="w-3.5 h-3.5" /> : step}
                </div>
                <span className="text-[10px] font-bold text-[#5C5346] mt-1 hidden sm:block">
                  {step === 1 && 'Dòng nghề'}
                  {step === 2 && 'Ý tưởng'}
                  {step === 3 && 'Ảnh mẫu'}
                  {step === 4 && 'Ngân sách'}
                  {step === 5 && 'Nghệ nhân'}
                  {step === 6 && 'Xác nhận'}
                </span>
              </div>
            ))}
            <div className="absolute top-3.5 left-4 right-4 h-0.5 bg-[#E5DCCB] -z-0" />
          </div>
        </div>

        {/* Step Contents */}
        <div className="p-6 md:p-8 min-h-[320px] flex flex-col justify-between">
          {!isSubmitted ? (
            <>
              {currentStep === 1 && (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <span className="text-xs uppercase tracking-widest text-[#8B1E1E] font-bold">Bước 1 / 6</span>
                    <h4 className="text-lg font-heading font-bold text-[#1A365D]">
                      Chọn Nghề Thủ Công Truyền Thống <span className="text-red-600">*</span>
                    </h4>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    {crafts.map((craft) => (
                      <div
                        key={craft.name}
                        onClick={() => { setSelectedCraft(craft.name); setIsDirty(true); }}
                        className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                          selectedCraft === craft.name
                            ? 'bg-white border-[#8B1E1E] shadow-xs'
                            : 'bg-white border-[#E5DCCB] hover:bg-stone-50'
                        }`}
                      >
                        <strong className="text-sm font-bold text-[#1A365D] block">{craft.name}</strong>
                        <span className="text-xs text-[#5C5346]">{craft.village}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {currentStep === 2 && (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <span className="text-xs uppercase tracking-widest text-[#8B1E1E] font-bold">Bước 2 / 6</span>
                    <h4 className="text-lg font-heading font-bold text-[#1A365D]">
                      Mô Tả Ý Tưởng &amp; Kích Thước Mong Muốn <span className="text-red-600">*</span>
                    </h4>
                  </div>

                  <textarea
                    rows={5}
                    autoFocus
                    value={ideaDescription}
                    onChange={(e) => { setIdeaDescription(e.target.value); setIsDirty(true); }}
                    placeholder="VD: Tôi muốn đặt một đôi lục bình cao 1m50 họa tích Tùng Cúc Trúc Mai bằng men rạn cổ, có khắc tên gia tộc phía sau..."
                    className="w-full p-4 rounded-xl border border-[#E5DCCB] text-[13px] text-[#1A365D] focus:outline-none focus:border-[#8B1E1E] bg-white"
                  />
                </div>
              )}

              {currentStep === 3 && (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <span className="text-xs uppercase tracking-widest text-[#8B1E1E] font-bold">Bước 3 / 6</span>
                    <h4 className="text-lg font-heading font-bold text-[#1A365D]">
                      Tải Lên Ảnh Mẫu / Bản Vẽ Phác Thảo (Tùy Chọn)
                    </h4>
                  </div>

                  <div className="border-2 border-dashed border-[#E5DCCB] rounded-xl p-8 text-center bg-white hover:bg-stone-50 transition-colors cursor-pointer">
                    <Upload className="w-8 h-8 text-[#B7791F] mx-auto mb-2" />
                    <span className="text-xs font-bold text-[#1A365D] block">Kéo thả ảnh hoặc nhấp để chọn tệp</span>
                    <span className="text-[11px] text-[#5C5346]">Định dạng PNG, JPG tối đa 10MB</span>
                  </div>
                </div>
              )}

              {currentStep === 4 && (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <span className="text-xs uppercase tracking-widest text-[#8B1E1E] font-bold">Bước 4 / 6</span>
                    <h4 className="text-lg font-heading font-bold text-[#1A365D]">
                      Mức Ngân Sách Dự Kiến <span className="text-red-600">*</span>
                    </h4>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    {budgets.map((b) => (
                      <div
                        key={b.id}
                        onClick={() => { setSelectedBudget(b.id); setIsDirty(true); }}
                        className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                          selectedBudget === b.id
                            ? 'bg-white border-[#8B1E1E] shadow-xs'
                            : 'bg-white border-[#E5DCCB] hover:bg-stone-50'
                        }`}
                      >
                        <strong className="text-xs font-bold text-[#8B1E1E] block">{b.label}</strong>
                        <span className="text-[11px] text-[#5C5346]">{b.sub}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {currentStep === 5 && (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <span className="text-xs uppercase tracking-widest text-[#8B1E1E] font-bold">Bước 5 / 6</span>
                    <h4 className="text-lg font-heading font-bold text-[#1A365D]">
                      Chọn Nghệ Nhân Trực Tiếp Đảm Nhận <span className="text-red-600">*</span>
                    </h4>
                  </div>

                  <div className="space-y-2.5 pt-2">
                    {artisans.map((artisan) => (
                      <div
                        key={artisan.name}
                        onClick={() => { setSelectedArtisan(artisan.name); setIsDirty(true); }}
                        className={`p-4 rounded-xl border-2 cursor-pointer transition-all flex items-center justify-between ${
                          selectedArtisan === artisan.name
                            ? 'bg-white border-[#8B1E1E] shadow-xs'
                            : 'bg-white border-[#E5DCCB] hover:bg-stone-50'
                        }`}
                      >
                        <div>
                          <strong className="text-sm font-bold text-[#1A365D] block">{artisan.name}</strong>
                          <span className="text-xs text-[#B7791F] font-bold">{artisan.title} • {artisan.craft}</span>
                          <span className="text-[11px] text-[#5C5346] block">{artisan.exp}</span>
                        </div>
                        {selectedArtisan === artisan.name && (
                          <CheckCircle2 className="w-5 h-5 text-[#8B1E1E]" />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {currentStep === 6 && (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <span className="text-xs uppercase tracking-widest text-[#8B1E1E] font-bold">Bước 6 / 6</span>
                    <h4 className="text-lg font-heading font-bold text-[#1A365D]">
                      Xác Nhận &amp; Lưu Hồ Sơ Đặt Chế Tác
                    </h4>
                  </div>

                  <div className="p-4 rounded-xl bg-white border border-[#E5DCCB] space-y-2 text-xs">
                    <div className="flex justify-between py-1 border-b border-[#E5DCCB]">
                      <span className="text-[#5C5346]">Dòng nghề thủ công:</span>
                      <strong className="text-[#1A365D]">{selectedCraft}</strong>
                    </div>
                    <div className="flex justify-between py-1 border-b border-[#E5DCCB]">
                      <span className="text-[#5C5346]">Nghệ nhân phụ trách:</span>
                      <strong className="text-[#8B1E1E]">{selectedArtisan}</strong>
                    </div>
                    <div className="flex justify-between py-1 border-b border-[#E5DCCB]">
                      <span className="text-[#5C5346]">Ngân sách dự kiến:</span>
                      <strong className="text-[#1A365D]">
                        {budgets.find((b) => b.id === selectedBudget)?.label}
                      </strong>
                    </div>
                    <div className="py-1">
                      <span className="text-[#5C5346] block">Mô tả ý tưởng:</span>
                      <p className="italic text-[#1F2937] mt-1">{ideaDescription}</p>
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="py-8 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-xs">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h4 className="font-heading font-bold text-xl text-[#1A365D]">
                  Đã Lưu Hồ Sơ Đặt Chế Tác Thành Công!
                </h4>
                <p className="text-xs text-[#5C5346] max-w-md mx-auto">
                  Hồ sơ đặt chế tác của quý khách đã được chuyển tới {selectedArtisan}. Nghệ nhân sẽ liên hệ báo giá chi tiết và lộ trình ký quỹ.
                </p>
              </div>
              <div className="pt-4">
                <Button variant="heritage" onClick={onClose} className="px-6 py-2.5 text-xs">
                  THOÁT
                </Button>
              </div>
            </div>
          )}

          {!isSubmitted && (
            <div className="pt-6 border-t border-[#E5DCCB] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleSafeClose}
                  className="text-xs"
                >
                  THOÁT
                </Button>
                {currentStep > 1 && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={handleBack}
                    className="text-xs"
                  >
                    <ChevronLeft className="w-4 h-4 mr-1" />
                    Quay Lại
                  </Button>
                )}
              </div>

              {currentStep < 6 ? (
                <Button
                  variant="heritage"
                  size="sm"
                  onClick={handleNext}
                  className="text-xs"
                >
                  <span>Tiếp Tục</span>
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              ) : (
                <Button
                  variant="heritage"
                  size="sm"
                  disabled={isSubmitting}
                  onClick={handleSubmit}
                  className="text-xs"
                >
                  <Send className="w-4 h-4 mr-1.5" />
                  <span>{isSubmitting ? 'ĐANG LƯU...' : 'LƯU DỮ LIỆU'}</span>
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
