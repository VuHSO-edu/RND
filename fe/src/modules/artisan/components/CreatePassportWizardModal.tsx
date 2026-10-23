import React, { useState } from 'react';
import { 
  X, Check, ChevronRight, ChevronLeft, 
  Video, Mic, MicOff, CheckCircle2, Award,
  ShieldCheck, Camera
} from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { VIETNAM_HERITAGE_VIDEOS } from '../../../constants/vietnamHeritageMedia';

interface CreatePassportWizardModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (newProduct: any) => void;
}

export const CreatePassportWizardModal: React.FC<CreatePassportWizardModalProps> = ({
  isOpen,
  onClose,
  onSuccess
}) => {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [isPublishing, setIsPublishing] = useState<boolean>(false);
  const [isPublished, setIsPublished] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);

  // Form states
  const [productName, setProductName] = useState<string>('Lục Bình Men Rạn Tích Cá Chép');
  const [productPrice, setProductPrice] = useState<string>('25000000');
  const [photoUrl, setPhotoUrl] = useState<string>('/images/luc-binh-men-ran-bat-trang.jpg');
  const [videoUrl, setVideoUrl] = useState<string>(VIETNAM_HERITAGE_VIDEOS.BAT_TRANG_POTTERY);
  const [artisanStory, setArtisanStory] = useState<string>('Mỗi nếp rạn trên thân bình là một vết nứt thời gian, được nuôi dưỡng bởi hồn đất và tâm huyết của người thợ Bát Tràng.');
  const [material, setMaterial] = useState<string>('Đất sét cao lanh non, men tro rạn tam hợp, mực chàm tự nhiên');
  const [dimensions, setDimensions] = useState<string>('Cao 1m68 x ĐK thân 48cm');
  const [firingTemp, setFiringTemp] = useState<string>('1.280°C (Lò củi liên tục 36 giờ)');

  if (!isOpen) return null;

  const toggleSpeech = () => {
    setIsListening(!isListening);
    if (!isListening) {
      setTimeout(() => {
        setArtisanStory((prev) => prev + ' Tác phẩm được vuốt tay hoàn toàn trên bàn xoay đồng trục và nung củi liên tục.');
        setIsListening(false);
      }, 2500);
    }
  };

  const handleNext = () => {
    if (currentStep < 7) setCurrentStep(prev => prev + 1);
  };

  const handleBack = () => {
    if (currentStep > 1) setCurrentStep(prev => prev - 1);
  };

  const handlePublish = () => {
    setIsPublishing(true);
    setTimeout(() => {
      setIsPublishing(false);
      setIsPublished(true);
      onSuccess({
        name: productName,
        price: Number(productPrice),
        imageUrl: photoUrl
      });
    }, 2000);
  };

  const steps = [
    'Thông Tin', 'Ảnh Chụp', 'Video Ký Sự', 
    'Câu Chuyện', 'Chất Liệu', 'Xem Trước', 'Phát Hành'
  ];

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl bg-heritage-paper rounded-3xl border border-heritage-gold/50 shadow-2xl overflow-hidden flex flex-col my-auto">
        {/* Header Title BHTT */}
        <div className="bg-heritage-indigo text-white px-6 py-4 flex items-center justify-between border-b border-heritage-gold/30">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-heritage-red flex items-center justify-center text-heritage-gold shadow-inner">
              <Award className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-heading font-bold text-sm tracking-wide text-white">BHTT</span>
                <span className="text-[10px] bg-heritage-gold/20 text-heritage-gold px-2 py-0.5 rounded-full font-bold">
                  WIZARD 7 BƯỚC
                </span>
              </div>
              <p className="text-[11px] text-white/70">
                Tạo Hộ Chiếu Di Sản Số Cho Tác Phẩm Mới (Heritage Passport Creation)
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

        {/* 7-Step Progress Stepper */}
        <div className="bg-heritage-surface border-b border-heritage-border px-6 py-3">
          <div className="flex items-center justify-between relative">
            {steps.map((st, idx) => {
              const num = idx + 1;
              const isCurrent = currentStep === num;
              const isPast = currentStep > num;

              return (
                <div key={st} className="flex flex-col items-center relative z-10">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                      isCurrent
                        ? 'bg-heritage-red text-white ring-2 ring-heritage-gold shadow-sm'
                        : isPast
                        ? 'bg-emerald-600 text-white'
                        : 'bg-white text-heritage-subtext border border-heritage-border'
                    }`}
                    style={isCurrent ? { backgroundColor: '#8B1E1E' } : undefined}
                  >
                    {isPast ? <Check className="w-3.5 h-3.5" /> : num}
                  </div>
                  <span className="text-[8px] sm:text-[9px] font-bold text-heritage-subtext mt-1 text-center">
                    {st}
                  </span>
                </div>
              );
            })}
            <div className="absolute top-3.5 left-4 right-4 h-0.5 bg-heritage-border -z-0" />
          </div>
        </div>

        {/* Body Wizard Content */}
        <div className="p-6 md:p-8 min-h-[340px] flex flex-col justify-between">
          {!isPublished ? (
            <>
              {/* STEP 1: THÔNG TIN SẢN PHẨM */}
              {currentStep === 1 && (
                <div className="space-y-4 animate-in fade-in duration-200">
                  <div className="space-y-1">
                    <span className="text-xs uppercase tracking-widest text-heritage-red font-bold">Bước 1 / 7</span>
                    <h4 className="text-lg font-heading font-bold text-heritage-indigo">
                      Thông Tin Cơ Bản Của Tác Phẩm
                    </h4>
                    <p className="text-xs text-heritage-subtext">
                      Nhập tên tác phẩm độc bản và mức giá niêm yết bảo chứng.
                    </p>
                  </div>

                  <div className="space-y-3 pt-2">
                    <div>
                      <label className="text-xs font-bold text-black block mb-1">
                        Tên tác phẩm di sản <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="text"
                        value={productName}
                        onChange={(e) => setProductName(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-heritage-border text-xs text-heritage-indigo bg-white focus:outline-none focus:ring-2 focus:ring-heritage-indigo font-bold"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-black block mb-1">
                        Giá bảo chứng (VNĐ) <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="number"
                        value={productPrice}
                        onChange={(e) => setProductPrice(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-heritage-border text-xs text-heritage-indigo bg-white focus:outline-none focus:ring-2 focus:ring-heritage-indigo font-mono font-bold"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 2: TẢI ẢNH CHỤP TÁC PHẨM */}
              {currentStep === 2 && (
                <div className="space-y-4 animate-in fade-in duration-200">
                  <div className="space-y-1">
                    <span className="text-xs uppercase tracking-widest text-heritage-red font-bold">Bước 2 / 7</span>
                    <h4 className="text-lg font-heading font-bold text-heritage-indigo">
                      Tải Lên Ảnh Chụp Tại Xưởng Lò
                    </h4>
                    <p className="text-xs text-heritage-subtext">
                      Ảnh chụp trực tiếp từ camera sẽ được tự động nén dung lượng ≤ 1.5MB.
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center gap-6 pt-2">
                    <div className="w-36 h-36 rounded-2xl overflow-hidden border-2 border-heritage-gold shadow-md shrink-0 bg-stone-100">
                      <img src={photoUrl} alt="Preview" className="w-full h-full object-cover" />
                    </div>

                    <div className="space-y-2 flex-1 w-full">
                      <div className="p-6 border-2 border-dashed border-heritage-border rounded-2xl text-center bg-heritage-surface hover:bg-stone-100 transition-colors cursor-pointer">
                        <Camera className="w-6 h-6 text-heritage-red mx-auto mb-1" />
                        <span className="text-xs font-bold text-heritage-indigo block">Chụp ảnh từ Camera</span>
                        <span className="text-[10px] text-heritage-subtext">Hỗ trợ tự động nén ảnh Web Worker</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 3: VIDEO KÝ SỰ CHẾ TÁC */}
              {currentStep === 3 && (
                <div className="space-y-4 animate-in fade-in duration-200">
                  <div className="space-y-1">
                    <span className="text-xs uppercase tracking-widest text-heritage-red font-bold">Bước 3 / 7</span>
                    <h4 className="text-lg font-heading font-bold text-heritage-indigo">
                      Video Ký Sự Quy Trình Chế Tác
                    </h4>
                    <p className="text-xs text-heritage-subtext">
                      Liên kết video tư liệu quay lại quá trình tạo hình trên bàn xoay hoặc nung củi.
                    </p>
                  </div>

                  <div className="space-y-3 pt-2">
                    <label className="text-xs font-bold text-black block">
                      Liên kết Video Youtube / S3 Storage:
                    </label>
                    <input
                      type="text"
                      value={videoUrl}
                      onChange={(e) => setVideoUrl(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-heritage-border text-xs text-heritage-indigo bg-white focus:outline-none focus:ring-2 focus:ring-heritage-indigo font-mono"
                    />
                    <div className="p-3 bg-heritage-surface rounded-xl text-xs text-heritage-subtext flex items-center gap-2">
                      <Video className="w-4 h-4 text-heritage-red" />
                      <span>Video tài liệu sẽ được nhúng trực tiếp vào Hộ Chiếu Di Sản của tác phẩm.</span>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 4: CÂU CHUYỆN NGHỆ NHÂN (VOICE-TO-TEXT) */}
              {currentStep === 4 && (
                <div className="space-y-4 animate-in fade-in duration-200">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <span className="text-xs uppercase tracking-widest text-heritage-red font-bold">Bước 4 / 7</span>
                      <h4 className="text-lg font-heading font-bold text-heritage-indigo">
                        Câu Chuyện &amp; Tâm Huyết Của Nghệ Nhân
                      </h4>
                    </div>

                    <button
                      onClick={toggleSpeech}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm ${
                        isListening 
                          ? 'bg-red-600 text-white animate-pulse' 
                          : 'bg-heritage-red text-white hover:brightness-110'
                      }`}
                      style={{ backgroundColor: isListening ? '#DC2626' : '#8B1E1E' }}
                    >
                      {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4 text-heritage-gold" />}
                      <span>{isListening ? 'Đang Nghe...' : 'Nói Qua Micro'}</span>
                    </button>
                  </div>

                  <p className="text-xs text-heritage-subtext">
                    Nghệ nhân có thể nói trực tiếp qua micro, hệ thống tự động chuyển giọng nói thành văn bản.
                  </p>

                  <textarea
                    rows={4}
                    value={artisanStory}
                    onChange={(e) => setArtisanStory(e.target.value)}
                    className="w-full p-4 rounded-2xl border border-heritage-border text-xs text-heritage-indigo focus:outline-none focus:ring-2 focus:ring-heritage-indigo bg-white shadow-inner font-serif leading-relaxed"
                  />
                </div>
              )}

              {/* STEP 5: CHẤT LIỆU & QUY CÁCH */}
              {currentStep === 5 && (
                <div className="space-y-4 animate-in fade-in duration-200">
                  <div className="space-y-1">
                    <span className="text-xs uppercase tracking-widest text-heritage-red font-bold">Bước 5 / 7</span>
                    <h4 className="text-lg font-heading font-bold text-heritage-indigo">
                      Chất Liệu &amp; Kỹ Thuật Độc Bản
                    </h4>
                    <p className="text-xs text-heritage-subtext">
                      Ghi rõ loại đất, chất men và nhiệt độ lò nung.
                    </p>
                  </div>

                  <div className="space-y-3 pt-2">
                    <div>
                      <label className="text-xs font-bold text-black block mb-1">Chất liệu tự nhiên:</label>
                      <input
                        type="text"
                        value={material}
                        onChange={(e) => setMaterial(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-heritage-border text-xs text-heritage-indigo bg-white focus:outline-none font-bold"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-bold text-black block mb-1">Kích thước quy cách:</label>
                        <input
                          type="text"
                          value={dimensions}
                          onChange={(e) => setDimensions(e.target.value)}
                          className="w-full px-4 py-2.5 rounded-xl border border-heritage-border text-xs text-heritage-indigo bg-white focus:outline-none font-bold"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-black block mb-1">Nhiệt độ nung:</label>
                        <input
                          type="text"
                          value={firingTemp}
                          onChange={(e) => setFiringTemp(e.target.value)}
                          className="w-full px-4 py-2.5 rounded-xl border border-heritage-border text-xs text-heritage-indigo bg-white focus:outline-none font-bold"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 6: XEM TRƯỚC HỘ CHIẾU SỐ */}
              {currentStep === 6 && (
                <div className="space-y-4 animate-in fade-in duration-200">
                  <div className="space-y-1">
                    <span className="text-xs uppercase tracking-widest text-heritage-red font-bold">Bước 6 / 7</span>
                    <h4 className="text-lg font-heading font-bold text-heritage-indigo">
                      Xem Trước Hộ Chiếu Di Sản (Passport Preview)
                    </h4>
                    <p className="text-xs text-heritage-subtext">
                      Kiểm tra hình ảnh và các thông số trước khi băm Merkle Root lên Blockchain.
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-heritage-surface border border-heritage-gold/50 flex flex-col sm:flex-row gap-4 items-center">
                    <img src={photoUrl} alt="Thumbnail" className="w-24 h-24 rounded-xl object-cover border border-heritage-gold shadow-sm shrink-0" />
                    <div className="space-y-1.5 text-xs flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-heading font-bold text-sm text-heritage-indigo">{productName}</span>
                        <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">Độc Bản</span>
                      </div>
                      <p className="text-heritage-subtext line-clamp-1 italic font-serif">"{artisanStory}"</p>
                      <div className="flex items-center gap-4 text-[11px] font-mono">
                        <span>Giá: <strong className="text-heritage-red">{Number(productPrice).toLocaleString('vi-VN')} ₫</strong></span>
                        <span>Quy cách: <strong>{dimensions}</strong></span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 7: PHÁT HÀNH BLOCKCHAIN */}
              {currentStep === 7 && (
                <div className="space-y-4 text-center py-6 animate-in fade-in duration-200">
                  <div className="w-16 h-16 rounded-full bg-heritage-surface border-2 border-heritage-gold flex items-center justify-center mx-auto text-heritage-gold shadow-md">
                    <ShieldCheck className="w-8 h-8 text-heritage-red" />
                  </div>

                  <div className="space-y-1 max-w-md mx-auto">
                    <h4 className="font-heading font-bold text-xl text-heritage-indigo">
                      Sẵn Sàng Phát Hành Hộ Chiếu Di Sản Số
                    </h4>
                    <p className="text-xs text-heritage-subtext">
                      Khi bác nhấn nút xác nhận, hệ thống sẽ gom hash Merkle Root và gửi transaction on-chain bất đồng bộ lên sổ cái Blockchain.
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-black/5 text-xs font-mono text-heritage-indigo max-w-sm mx-auto">
                    <span>Mã dự kiến: </span>
                    <strong className="text-heritage-red">VN-BT{Math.floor(100000 + Math.random() * 900000)}</strong>
                  </div>
                </div>
              )}
            </>
          ) : (
            /* TRẠNG THÁI PHÁT HÀNH THÀNH CÔNG */
            <div className="py-8 text-center space-y-4 animate-in fade-in duration-300">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-md">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h4 className="font-heading font-bold text-xl text-heritage-indigo">
                  Chúc Mừng Bác Nghệ Nhân!
                </h4>
                <p className="text-xs text-heritage-subtext max-w-md mx-auto">
                  Hộ Chiếu Di Sản Số của tác phẩm <strong>{productName}</strong> đã được khởi tạo thành công và gửi tới Ban Quản Lý Làng thẩm định.
                </p>
              </div>

              <div className="pt-4 flex justify-center gap-3">
                <Button
                  variant="heritage"
                  onClick={onClose}
                  className="px-6 py-2.5 text-xs shadow-md"
                >
                  Xong &amp; Về Studio
                </Button>
              </div>
            </div>
          )}

          {/* Action Footer Buttons */}
          {!isPublished && (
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

              {currentStep < 7 ? (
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
                  onClick={handlePublish}
                  disabled={isPublishing}
                  className="text-xs shadow-md bg-emerald-700 hover:bg-emerald-800"
                >
                  {isPublishing ? 'Đang phát hành on-chain...' : 'LƯU DỮ LIỆU & PHÁT HÀNH'}
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
