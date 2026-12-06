import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronRight,
  ChevronLeft,
  Video,
  Mic,
  MicOff,
  CheckCircle2,
  ShieldCheck,
  Camera,
  AlertCircle,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '../../../components/ui/Button';
import { HeritageModal } from '../../../components/ui/HeritageModal';
import { ImageUploadDropzone } from '../../../components/ui/ImageUploadDropzone';
import { VIETNAM_HERITAGE_VIDEOS, VIETNAM_PRODUCT_IMAGES } from '../../../constants/vietnamHeritageMedia';
import { useMediaLifecycle, useSpeechLifecycle } from '../../../hooks/useMediaLifecycle';
import { compressImageClientSide } from '../../../utils/imageCompressor';

export interface CreatedWizardProduct {
  name: string;
  price: number;
  imageUrl: string;
}

interface CreatePassportWizardModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (newProduct: CreatedWizardProduct) => void;
}

const DEFAULT_PRODUCT_NAME = 'Lục Bình Men Rạn Tích Cá Chép';
const DEFAULT_PRODUCT_PRICE = '25000000';
const DEFAULT_STORY =
  'Mỗi nếp rạn trên thân bình là một vết nứt thời gian, được nuôi dưỡng bởi hồn đất và tâm huyết của người thợ Bát Tràng.';
const DEFAULT_MATERIAL = 'Đất sét cao lanh non, men tro rạn tam hợp, mực chàm tự nhiên';
const DEFAULT_DIMENSIONS = 'Cao 1m68 x ĐK thân 48cm';
const DEFAULT_FIRING = '1.280°C (Lò củi liên tục 36 giờ)';

export const CreatePassportWizardModal: React.FC<CreatePassportWizardModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { t } = useTranslation('portals');
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [isPublishing, setIsPublishing] = useState<boolean>(false);
  const [isPublished, setIsPublished] = useState<boolean>(false);
  const [isCompressingCamera, setIsCompressingCamera] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const [productName, setProductName] = useState<string>(DEFAULT_PRODUCT_NAME);
  const [productPrice, setProductPrice] = useState<string>(DEFAULT_PRODUCT_PRICE);
  const [photoUrl, setPhotoUrl] = useState<string>(VIETNAM_PRODUCT_IMAGES.BINH_GOM_MEN_LAM);
  const [videoUrl, setVideoUrl] = useState<string>(VIETNAM_HERITAGE_VIDEOS.BAT_TRANG_POTTERY);
  const [artisanStory, setArtisanStory] = useState<string>(DEFAULT_STORY);
  const [material, setMaterial] = useState<string>(DEFAULT_MATERIAL);
  const [dimensions, setDimensions] = useState<string>(DEFAULT_DIMENSIONS);
  const [firingTemp, setFiringTemp] = useState<string>(DEFAULT_FIRING);

  const cameraInputRef = useRef<HTMLInputElement>(null);
  const { createManagedUrl, revokeUrl } = useMediaLifecycle();

  const { isSupported, isListening, error: speechError, clearError, toggleSpeech, triggerHaptic } =
    useSpeechLifecycle({
      onResult: (transcript) => {
        setArtisanStory((prev) => (prev ? `${prev} ${transcript}` : transcript));
      },
    });

  useEffect(() => {
    if (!isOpen) {
      setCurrentStep(1);
      setIsPublishing(false);
      setIsPublished(false);
      setCameraError(null);
      clearError();
    }
  }, [isOpen, clearError]);

  const rawSteps = t('passportWizard.steps', { returnObjects: true });
  const resolvedSteps =
    Array.isArray(rawSteps) && rawSteps.length === 7
      ? (rawSteps as string[])
      : ['Thông tin', 'Ảnh chụp', 'Video ký sự', 'Câu chuyện', 'Chất liệu', 'Xem trước', 'Phát hành'];

  const isDirty =
    !isPublished &&
    (currentStep > 1 ||
      productName !== DEFAULT_PRODUCT_NAME ||
      productPrice !== DEFAULT_PRODUCT_PRICE ||
      artisanStory !== DEFAULT_STORY ||
      material !== DEFAULT_MATERIAL ||
      dimensions !== DEFAULT_DIMENSIONS ||
      firingTemp !== DEFAULT_FIRING);

  const handleCameraInputChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCameraError(null);
    setIsCompressingCamera(true);
    try {
      const compressed = await compressImageClientSide(file, 1.5, 1920);
      const nextUrl = createManagedUrl(compressed);
      revokeUrl(photoUrl);
      setPhotoUrl(nextUrl);
      triggerHaptic([40, 80]);
    } catch (err: unknown) {
      const msg = err instanceof Error && err.message ? err.message : t('passportWizard.cameraError');
      setCameraError(msg);
    } finally {
      setIsCompressingCamera(false);
    }
  };

  const handleNext = () => {
    if (currentStep < 7) setCurrentStep((prev) => prev + 1);
  };

  const handleBack = () => {
    if (currentStep > 1) setCurrentStep((prev) => prev - 1);
  };

  const handlePublish = () => {
    setIsPublishing(true);
    window.setTimeout(() => {
      setIsPublishing(false);
      setIsPublished(true);
      onSuccess({
        name: productName.trim(),
        price: Number(productPrice) || 0,
        imageUrl: photoUrl,
      });
    }, 600);
  };

  const inputClass =
    'w-full px-4 py-2.5 rounded-xl border border-heritage-border text-base text-heritage-indigo bg-heritage-surfaceElevated focus:outline-none focus:border-heritage-indigo font-semibold';

  return (
    <HeritageModal
      isOpen={isOpen}
      onClose={onClose}
      title={t('passportWizard.modalTitle')}
      subtitle={t('passportWizard.modalSubtitle')}
      isDirty={isDirty}
      maxWidth="3xl"
    >
      <div className="space-y-6 font-sans">
        <div className="bg-heritage-surface border border-heritage-border rounded-xl px-4 py-3">
          <div className="flex items-center justify-between relative gap-1">
            {resolvedSteps.map((st, idx) => {
              const num = idx + 1;
              const isCurrent = currentStep === num;
              const isPast = currentStep > num;

              return (
                <div key={st} className="flex flex-col items-center relative z-10 min-w-0">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors tabular-nums ${
                      isCurrent
                        ? 'bg-heritage-red text-heritage-paper ring-2 ring-heritage-gold'
                        : isPast
                        ? 'bg-heritage-success text-heritage-paper'
                        : 'bg-heritage-surfaceElevated text-heritage-subtext border border-heritage-border'
                    }`}
                  >
                    {isPast ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : num}
                  </div>
                  <span className="text-xs font-semibold text-heritage-subtext mt-1 text-center hidden sm:block truncate max-w-[76px]">
                    {st}
                  </span>
                </div>
              );
            })}
            <div className="absolute top-3.5 left-4 right-4 h-0.5 bg-heritage-border -z-0" aria-hidden="true" />
          </div>
        </div>

        <div className="min-h-[300px] flex flex-col justify-between gap-6">
          {!isPublished ? (
            <>
              {currentStep === 1 && (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <span className="text-xs text-heritage-red font-bold tabular-nums">
                      {t('passportWizard.stepProgress', { step: 1 })}
                    </span>
                    <h4 className="text-lg font-heading font-bold text-heritage-indigo">
                      {t('passportWizard.step1Heading')}
                    </h4>
                    <p className="text-xs text-heritage-subtext">{t('passportWizard.step1Desc')}</p>
                  </div>

                  <div className="space-y-3 pt-1">
                    <div>
                      <label
                        htmlFor="wizard-product-name"
                        className="text-base font-bold text-heritage-inkDark block mb-1"
                      >
                        {t('passportWizard.nameLabel')} <span className="text-heritage-danger">*</span>
                      </label>
                      <input
                        id="wizard-product-name"
                        type="text"
                        value={productName}
                        onChange={(e) => setProductName(e.target.value)}
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="wizard-product-price"
                        className="text-base font-bold text-heritage-inkDark block mb-1"
                      >
                        {t('passportWizard.priceLabel')} <span className="text-heritage-danger">*</span>
                      </label>
                      <input
                        id="wizard-product-price"
                        type="number"
                        value={productPrice}
                        onChange={(e) => setProductPrice(e.target.value)}
                        className={`${inputClass} tabular-nums`}
                      />
                    </div>
                  </div>
                </div>
              )}

              {currentStep === 2 && (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <span className="text-xs text-heritage-red font-bold tabular-nums">
                      {t('passportWizard.stepProgress', { step: 2 })}
                    </span>
                    <h4 className="text-lg font-heading font-bold text-heritage-indigo">
                      {t('passportWizard.step2Heading')}
                    </h4>
                    <p className="text-xs text-heritage-subtext">{t('passportWizard.step2Desc')}</p>
                  </div>

                  {cameraError && (
                    <div
                      role="alert"
                      className="p-3 rounded-xl bg-heritage-danger/10 border border-heritage-danger/30 text-xs text-heritage-danger flex items-center gap-2"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{cameraError}</span>
                    </div>
                  )}

                  <ImageUploadDropzone
                    onFileReady={(compressedFile) => {
                      setCameraError(null);
                      const nextUrl = createManagedUrl(compressedFile);
                      revokeUrl(photoUrl);
                      setPhotoUrl(nextUrl);
                    }}
                    previewUrl={photoUrl}
                    onClearPreview={() => {
                      revokeUrl(photoUrl);
                      setPhotoUrl('');
                    }}
                    label={t('passportWizard.dropzoneLabel')}
                  />

                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <button
                      type="button"
                      onClick={() => cameraInputRef.current?.click()}
                      disabled={isCompressingCamera}
                      className="min-h-[48px] px-4 py-2.5 rounded-xl border border-heritage-border bg-heritage-surfaceElevated hover:bg-heritage-surface text-heritage-indigo font-bold text-base inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <Camera className="w-4 h-4 text-heritage-red" aria-hidden="true" />
                      <span>
                        {isCompressingCamera
                          ? t('passportWizard.compressing')
                          : t('passportWizard.cameraButton')}
                      </span>
                    </button>
                    <input
                      ref={cameraInputRef}
                      type="file"
                      accept="image/*"
                      capture="environment"
                      className="hidden"
                      onChange={handleCameraInputChange}
                    />
                  </div>
                </div>
              )}

              {currentStep === 3 && (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <span className="text-xs text-heritage-red font-bold tabular-nums">
                      {t('passportWizard.stepProgress', { step: 3 })}
                    </span>
                    <h4 className="text-lg font-heading font-bold text-heritage-indigo">
                      {t('passportWizard.step3Heading')}
                    </h4>
                    <p className="text-xs text-heritage-subtext">{t('passportWizard.step3Desc')}</p>
                  </div>

                  <div className="space-y-3 pt-1">
                    <label
                      htmlFor="wizard-video-url"
                      className="text-base font-bold text-heritage-inkDark block"
                    >
                      {t('passportWizard.videoLabel')}
                    </label>
                    <input
                      id="wizard-video-url"
                      type="text"
                      value={videoUrl}
                      onChange={(e) => setVideoUrl(e.target.value)}
                      className={`${inputClass} font-mono`}
                    />
                    <div className="p-3 bg-heritage-surface rounded-xl text-xs text-heritage-subtext flex items-center gap-2 border border-heritage-border">
                      <Video className="w-4 h-4 text-heritage-red shrink-0" aria-hidden="true" />
                      <span>{t('passportWizard.videoHint')}</span>
                    </div>
                  </div>
                </div>
              )}

              {currentStep === 4 && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-1">
                      <span className="text-xs text-heritage-red font-bold tabular-nums">
                        {t('passportWizard.stepProgress', { step: 4 })}
                      </span>
                      <h4 className="text-lg font-heading font-bold text-heritage-indigo">
                        {t('passportWizard.step4Heading')}
                      </h4>
                    </div>

                    <button
                      type="button"
                      onClick={toggleSpeech}
                      className={`min-h-[48px] px-4 py-2 rounded-xl text-base font-bold flex items-center gap-2 transition-colors cursor-pointer ${
                        isListening
                          ? 'bg-heritage-danger text-heritage-paper'
                          : 'bg-heritage-red hover:bg-heritage-hoverRed text-heritage-paper'
                      }`}
                    >
                      {isListening ? (
                        <MicOff className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Mic className="w-4 h-4 text-heritage-goldLight" aria-hidden="true" />
                      )}
                      <span>{isListening ? t('artisanStudio.voiceListen') : t('artisanStudio.voiceInput')}</span>
                    </button>
                  </div>

                  {!isSupported && (
                    <div
                      role="status"
                      className="p-3 rounded-xl bg-heritage-surface border border-heritage-border text-xs text-heritage-subtext flex items-center gap-2"
                    >
                      <AlertCircle className="w-4 h-4 text-heritage-bronze shrink-0" aria-hidden="true" />
                      <span>{t('artisanStudio.speechUnsupportedHint')}</span>
                    </div>
                  )}

                  {speechError && (
                    <div
                      role="alert"
                      className="p-3 rounded-xl bg-heritage-danger/10 border border-heritage-danger/30 text-xs text-heritage-danger flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>{t(speechError.messageKey)}</span>
                      </div>
                      <button
                        type="button"
                        onClick={clearError}
                        className="text-xs font-bold underline cursor-pointer shrink-0"
                      >
                        {t('artisanStudio.dismiss')}
                      </button>
                    </div>
                  )}

                  <textarea
                    aria-label={t('passportWizard.storyAriaLabel')}
                    rows={4}
                    value={artisanStory}
                    onChange={(e) => setArtisanStory(e.target.value)}
                    className="w-full p-4 rounded-xl border border-heritage-border text-base text-heritage-indigo focus:outline-none focus:border-heritage-indigo bg-heritage-surfaceElevated leading-relaxed"
                  />
                </div>
              )}

              {currentStep === 5 && (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <span className="text-xs text-heritage-red font-bold tabular-nums">
                      {t('passportWizard.stepProgress', { step: 5 })}
                    </span>
                    <h4 className="text-lg font-heading font-bold text-heritage-indigo">
                      {t('passportWizard.step5Heading')}
                    </h4>
                    <p className="text-xs text-heritage-subtext">{t('passportWizard.step5Desc')}</p>
                  </div>

                  <div className="space-y-3 pt-1">
                    <div>
                      <label
                        htmlFor="wizard-material"
                        className="text-base font-bold text-heritage-inkDark block mb-1"
                      >
                        {t('passportWizard.materialLabel')}
                      </label>
                      <input
                        id="wizard-material"
                        type="text"
                        value={material}
                        onChange={(e) => setMaterial(e.target.value)}
                        className={inputClass}
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor="wizard-dimensions"
                          className="text-base font-bold text-heritage-inkDark block mb-1"
                        >
                          {t('passportWizard.dimensionsLabel')}
                        </label>
                        <input
                          id="wizard-dimensions"
                          type="text"
                          value={dimensions}
                          onChange={(e) => setDimensions(e.target.value)}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="wizard-firing"
                          className="text-base font-bold text-heritage-inkDark block mb-1"
                        >
                          {t('passportWizard.firingLabel')}
                        </label>
                        <input
                          id="wizard-firing"
                          type="text"
                          value={firingTemp}
                          onChange={(e) => setFiringTemp(e.target.value)}
                          className={inputClass}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {currentStep === 6 && (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <span className="text-xs text-heritage-red font-bold tabular-nums">
                      {t('passportWizard.stepProgress', { step: 6 })}
                    </span>
                    <h4 className="text-lg font-heading font-bold text-heritage-indigo">
                      {t('passportWizard.step6Heading')}
                    </h4>
                    <p className="text-xs text-heritage-subtext">{t('passportWizard.step6Desc')}</p>
                  </div>

                  <div className="p-4 rounded-xl bg-heritage-surface border border-heritage-border flex flex-col sm:flex-row gap-4 items-center">
                    <img
                      src={photoUrl || VIETNAM_PRODUCT_IMAGES.BINH_GOM_MEN_LAM}
                      alt={t('passportWizard.photoAlt', { name: productName })}
                      className="w-24 h-24 rounded-xl object-cover border border-heritage-bronze shrink-0"
                    />
                    <div className="space-y-1.5 text-sm flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-heading font-bold text-base text-heritage-indigo">
                          {productName}
                        </span>
                        <span className="px-2.5 py-0.5 rounded bg-heritage-success/10 text-heritage-success text-xs font-bold">
                          {t('passportWizard.uniqueBadge')}
                        </span>
                      </div>
                      <p className="text-heritage-subtext line-clamp-2 italic text-xs">“{artisanStory}”</p>
                      <div className="flex items-center gap-4 text-xs flex-wrap tabular-nums">
                        <span>
                          {t('passportWizard.previewPrice')}{' '}
                          <strong className="text-heritage-red">
                            {Number(productPrice || 0).toLocaleString('vi-VN')} ₫
                          </strong>
                        </span>
                        <span>
                          {t('passportWizard.previewSpecs')} <strong>{dimensions}</strong>
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {currentStep === 7 && (
                <div className="space-y-4 text-center py-4">
                  <div className="w-16 h-16 rounded-full bg-heritage-surface border-2 border-heritage-gold flex items-center justify-center mx-auto">
                    <ShieldCheck className="w-8 h-8 text-heritage-red" aria-hidden="true" />
                  </div>

                  <div className="space-y-1.5 max-w-md mx-auto">
                    <h4 className="font-heading font-bold text-xl text-heritage-indigo">
                      {t('passportWizard.step7Heading')}
                    </h4>
                    <p className="text-xs text-heritage-subtext leading-relaxed">
                      {t('passportWizard.step7Desc')}
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-heritage-surface border border-heritage-border text-xs text-heritage-indigo max-w-md mx-auto font-semibold">
                    {t('passportWizard.pendingCodeLabel')}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="py-8 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-heritage-success/15 text-heritage-success flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
              </div>
              <div className="space-y-1.5">
                <h4 className="font-heading font-bold text-xl text-heritage-indigo">
                  {t('passportWizard.successTitle')}
                </h4>
                <p className="text-sm text-heritage-subtext max-w-md mx-auto">
                  {t('passportWizard.successDesc', { name: productName })}
                </p>
              </div>

              <div className="pt-4 flex justify-center">
                <Button variant="heritage" onClick={onClose}>
                  {t('passportWizard.doneButton')}
                </Button>
              </div>
            </div>
          )}

          {!isPublished && (
            <div className="pt-4 border-t border-heritage-border flex items-center justify-between gap-3">
              {currentStep > 1 ? (
                <Button variant="secondary" onClick={handleBack} className="min-h-[48px] text-base">
                  <ChevronLeft className="w-4 h-4 mr-1" aria-hidden="true" />
                  <span>{t('passportWizard.back')}</span>
                </Button>
              ) : (
                <Button variant="secondary" onClick={onClose} className="min-h-[48px] text-base">
                  {t('common.exit')}
                </Button>
              )}

              {currentStep < 7 ? (
                <Button variant="heritage" onClick={handleNext} className="min-h-[48px] text-base">
                  <span>{t('passportWizard.next')}</span>
                  <ChevronRight className="w-4 h-4 ml-1" aria-hidden="true" />
                </Button>
              ) : (
                <Button
                  variant="primary"
                  onClick={handlePublish}
                  disabled={isPublishing}
                  className="min-h-[48px] text-base"
                >
                  {isPublishing ? t('passportWizard.publishing') : t('passportWizard.publish')}
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    </HeritageModal>
  );
};
