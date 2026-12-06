import React, { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  Check,
  ChevronRight,
  ChevronLeft,
  Send,
  CheckCircle2,
} from 'lucide-react';
import { HeritageModal } from '../../../components/ui/HeritageModal';
import { ImageUploadDropzone } from '../../../components/ui/ImageUploadDropzone';
import { useMediaLifecycle } from '../../../hooks/useMediaLifecycle';
import { apiClient } from '../../../services/apiClient';
import { productApi } from '../../../services/productApi';

interface CustomOrderWorkflowModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultCraft?: string;
}

export const CustomOrderWorkflowModal: React.FC<CustomOrderWorkflowModalProps> = ({
  isOpen,
  onClose,
  defaultCraft,
}) => {
  const { t } = useTranslation('commerce');
  const { createManagedUrl, revokeUrl } = useMediaLifecycle();

  const crafts = [
    {
      key: 'ceramic',
      name: t('customOrder.crafts.ceramic.name'),
      village: t('customOrder.crafts.ceramic.village'),
    },
    {
      key: 'silk',
      name: t('customOrder.crafts.silk.name'),
      village: t('customOrder.crafts.silk.village'),
    },
    {
      key: 'wood',
      name: t('customOrder.crafts.wood.name'),
      village: t('customOrder.crafts.wood.village'),
    },
    {
      key: 'bronze',
      name: t('customOrder.crafts.bronze.name'),
      village: t('customOrder.crafts.bronze.village'),
    },
  ];

  const budgets = [
    {
      id: '<5tr',
      label: t('customOrder.budgets.under5m.label'),
      amount: 4000000,
      sub: t('customOrder.budgets.under5m.sub'),
    },
    {
      id: '5-15tr',
      label: t('customOrder.budgets.5to15m.label'),
      amount: 10000000,
      sub: t('customOrder.budgets.5to15m.sub'),
    },
    {
      id: '15-50tr',
      label: t('customOrder.budgets.15to50m.label'),
      amount: 30000000,
      sub: t('customOrder.budgets.15to50m.sub'),
    },
    {
      id: '>50tr',
      label: t('customOrder.budgets.over50m.label'),
      amount: 65000000,
      sub: t('customOrder.budgets.over50m.sub'),
    },
  ];

  const artisans = [
    {
      id: 1,
      name: t('customOrder.artisans.a1.name'),
      title: t('customOrder.artisans.a1.title'),
      craft: t('customOrder.artisans.a1.craft'),
      exp: t('customOrder.artisans.a1.exp'),
    },
    {
      id: 2,
      name: t('customOrder.artisans.a2.name'),
      title: t('customOrder.artisans.a2.title'),
      craft: t('customOrder.artisans.a2.craft'),
      exp: t('customOrder.artisans.a2.exp'),
    },
    {
      id: 8,
      name: t('customOrder.artisans.a3.name'),
      title: t('customOrder.artisans.a3.title'),
      craft: t('customOrder.artisans.a3.craft'),
      exp: t('customOrder.artisans.a3.exp'),
    },
  ];

  const [currentStep, setCurrentStep] = useState<number>(1);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isUploadingImage, setIsUploadingImage] = useState<boolean>(false);
  const [isDirty, setIsDirty] = useState<boolean>(false);
  const [stepError, setStepError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Form states
  const [selectedCraft, setSelectedCraft] = useState<string>(defaultCraft || crafts[0].name);
  const [ideaDescription, setIdeaDescription] = useState<string>('');
  const [referenceFile, setReferenceFile] = useState<File | null>(null);
  const [referencePreviewUrl, setReferencePreviewUrl] = useState<string | null>(null);
  const [selectedBudget, setSelectedBudget] = useState<string>('15-50tr');
  const [selectedArtisan, setSelectedArtisan] = useState<string>(artisans[0].name);

  const ideaTextareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!isOpen) {
      setCurrentStep(1);
      setIsSubmitted(false);
      setIsDirty(false);
      setStepError(null);
      setSubmitError(null);
      setIdeaDescription('');
      setReferenceFile(null);
      setReferencePreviewUrl((prev) => {
        if (prev) revokeUrl(prev);
        return null;
      });
    }
  }, [isOpen, revokeUrl]);

  const handleSafeClose = () => {
    if (isDirty && !isSubmitted) {
      // Route through HeritageModal's built-in isDirty confirm dialog (z-[10010])
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      return;
    }
    setStepError(null);
    setSubmitError(null);
    onClose();
  };

  const handleNext = () => {
    if (currentStep === 2 && !ideaDescription.trim()) {
      setStepError(t('customOrder.step2Required'));
      ideaTextareaRef.current?.focus();
      return;
    }
    setStepError(null);
    if (currentStep < 6) setCurrentStep((prev) => prev + 1);
  };

  const handleBack = () => {
    setStepError(null);
    if (currentStep > 1) setCurrentStep((prev) => prev - 1);
  };

  const handleReferenceFileReady = (compressedFile: File) => {
    if (referencePreviewUrl) {
      revokeUrl(referencePreviewUrl);
    }
    const nextUrl = createManagedUrl(compressedFile);
    setReferenceFile(compressedFile);
    setReferencePreviewUrl(nextUrl);
    setIsDirty(true);
  };

  const handleClearReferenceFile = () => {
    if (referencePreviewUrl) {
      revokeUrl(referencePreviewUrl);
    }
    setReferenceFile(null);
    setReferencePreviewUrl(null);
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setStepError(null);
    setSubmitError(null);
    const chosenArtisan = artisans.find((a) => a.name === selectedArtisan) || artisans[0];
    const chosenBudget = budgets.find((b) => b.id === selectedBudget) || budgets[2];

    let uploadedReferenceUrl: string | undefined;
    if (referenceFile) {
      try {
        setIsUploadingImage(true);
        const uploadRes = (await productApi.uploadMedia(referenceFile)) as {
          data?: { publicUrl?: string };
          publicUrl?: string;
        };
        uploadedReferenceUrl = uploadRes?.data?.publicUrl || uploadRes?.publicUrl;
      } catch {
        // Ảnh mẫu là tùy chọn — tiếp tục gửi hồ sơ nếu dịch vụ media chưa khả dụng
      } finally {
        setIsUploadingImage(false);
      }
    }

    try {
      await apiClient.post('/commissions', {
        artisanId: chosenArtisan.id,
        title: `${t('customOrder.modalTitle')}: ${selectedCraft}`,
        craftCategory: selectedCraft,
        description: ideaDescription.trim() || t('customOrder.summaryDefaultIdea'),
        estimatedBudget: chosenBudget.amount,
        referenceImageUrl: uploadedReferenceUrl,
      });
      setIsSubmitted(true);
      setIsDirty(false);
    } catch {
      const msg = t('customOrder.submitError');
      setSubmitError(msg);
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const stepLabels: Record<number, string> = {
    1: t('customOrder.steps.1'),
    2: t('customOrder.steps.2'),
    3: t('customOrder.steps.3'),
    4: t('customOrder.steps.4'),
    5: t('customOrder.steps.5'),
    6: t('customOrder.steps.6'),
  };

  return (
    <HeritageModal
      isOpen={isOpen}
      onClose={onClose}
      title={t('customOrder.modalTitle')}
      subtitle={t('customOrder.modalSubtitle')}
      isDirty={isDirty && !isSubmitted}
      maxWidth="2xl"
    >
      <div className="space-y-6">
        {/* 6-Step Stepper Progress Bar */}
        <div className="bg-heritage-surface border border-heritage-border rounded-xl px-4 py-3">
          <div className="flex items-center justify-between relative">
            {[1, 2, 3, 4, 5, 6].map((step) => (
              <div key={step} className="flex flex-col items-center relative z-10">
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold tabular-nums transition-colors ${
                    currentStep === step
                      ? 'bg-heritage-red text-heritage-paper ring-2 ring-heritage-bronze'
                      : currentStep > step
                      ? 'bg-heritage-celadon text-heritage-paper'
                      : 'bg-heritage-surfaceElevated text-heritage-subtext border border-heritage-border'
                  }`}
                >
                  {currentStep > step ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : step}
                </div>
                <span className="text-xs font-semibold text-heritage-subtext mt-1 hidden sm:block">
                  {stepLabels[step]}
                </span>
              </div>
            ))}
            <div className="absolute top-3.5 left-4 right-4 h-0.5 bg-heritage-border z-0" aria-hidden="true" />
          </div>
        </div>

        {/* Step Contents */}
        <div className="min-h-[280px] flex flex-col justify-between space-y-6">
          {!isSubmitted ? (
            <>
              {currentStep === 1 && (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-heritage-red tabular-nums">
                      {t('customOrder.stepProgress', { step: 1 })}
                    </span>
                    <h4 className="text-lg font-heading font-bold text-heritage-indigo">
                      {t('customOrder.step1Heading')}{' '}
                      <span className="text-heritage-danger" aria-hidden="true">*</span>
                    </h4>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    {crafts.map((craft) => {
                      const isSelected = selectedCraft === craft.name;
                      return (
                        <button
                          key={craft.key}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => {
                            setSelectedCraft(craft.name);
                            setIsDirty(true);
                          }}
                          className={`p-4 rounded-xl border-2 text-left cursor-pointer transition-colors ${
                            isSelected
                              ? 'bg-heritage-surfaceElevated border-heritage-red'
                              : 'bg-heritage-surfaceElevated border-heritage-border hover:bg-heritage-surface'
                          }`}
                        >
                          <strong className="text-sm font-bold text-heritage-indigo block">
                            {craft.name}
                          </strong>
                          <span className="text-xs text-heritage-subtext">{craft.village}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {currentStep === 2 && (
                <div className="space-y-3">
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-heritage-red tabular-nums">
                      {t('customOrder.stepProgress', { step: 2 })}
                    </span>
                    <label
                      htmlFor="custom-order-idea"
                      className="block text-lg font-heading font-bold text-heritage-indigo"
                    >
                      {t('customOrder.step2Heading')}{' '}
                      <span className="text-heritage-danger" aria-hidden="true">*</span>
                    </label>
                  </div>

                  <textarea
                    id="custom-order-idea"
                    ref={ideaTextareaRef}
                    rows={5}
                    value={ideaDescription}
                    aria-required="true"
                    aria-invalid={Boolean(stepError)}
                    onChange={(e) => {
                      setIdeaDescription(e.target.value);
                      setIsDirty(true);
                      if (stepError && e.target.value.trim()) {
                        setStepError(null);
                      }
                    }}
                    placeholder={t('customOrder.step2Placeholder')}
                    className="w-full p-4 rounded-xl border border-heritage-border text-sm text-heritage-indigo focus:outline-none focus:border-heritage-red bg-heritage-surfaceElevated"
                  />

                  {stepError && (
                    <p role="alert" className="text-xs font-semibold text-heritage-danger">
                      {stepError}
                    </p>
                  )}
                </div>
              )}

              {currentStep === 3 && (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-heritage-red tabular-nums">
                      {t('customOrder.stepProgress', { step: 3 })}
                    </span>
                    <h4 className="text-lg font-heading font-bold text-heritage-indigo">
                      {t('customOrder.step3Heading')}
                    </h4>
                  </div>

                  <ImageUploadDropzone
                    label={t('customOrder.step3Label')}
                    helperText={t('customOrder.step3Helper')}
                    previewUrl={referencePreviewUrl || undefined}
                    onFileReady={handleReferenceFileReady}
                    onClearPreview={handleClearReferenceFile}
                    isUploading={isUploadingImage}
                  />
                </div>
              )}

              {currentStep === 4 && (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-heritage-red tabular-nums">
                      {t('customOrder.stepProgress', { step: 4 })}
                    </span>
                    <h4 className="text-lg font-heading font-bold text-heritage-indigo">
                      {t('customOrder.step4Heading')}{' '}
                      <span className="text-heritage-danger" aria-hidden="true">*</span>
                    </h4>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    {budgets.map((b) => {
                      const isSelected = selectedBudget === b.id;
                      return (
                        <button
                          key={b.id}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => {
                            setSelectedBudget(b.id);
                            setIsDirty(true);
                          }}
                          className={`p-4 rounded-xl border-2 text-left cursor-pointer transition-colors ${
                            isSelected
                              ? 'bg-heritage-surfaceElevated border-heritage-red'
                              : 'bg-heritage-surfaceElevated border-heritage-border hover:bg-heritage-surface'
                          }`}
                        >
                          <strong className="text-sm font-bold text-heritage-red block tabular-nums">
                            {b.label}
                          </strong>
                          <span className="text-xs text-heritage-subtext">{b.sub}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {currentStep === 5 && (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-heritage-red tabular-nums">
                      {t('customOrder.stepProgress', { step: 5 })}
                    </span>
                    <h4 className="text-lg font-heading font-bold text-heritage-indigo">
                      {t('customOrder.step5Heading')}{' '}
                      <span className="text-heritage-danger" aria-hidden="true">*</span>
                    </h4>
                  </div>

                  <div className="space-y-2.5 pt-1">
                    {artisans.map((artisan) => {
                      const isSelected = selectedArtisan === artisan.name;
                      return (
                        <button
                          key={artisan.id}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => {
                            setSelectedArtisan(artisan.name);
                            setIsDirty(true);
                          }}
                          className={`w-full p-4 rounded-xl border-2 text-left cursor-pointer transition-colors flex items-center justify-between gap-3 ${
                            isSelected
                              ? 'bg-heritage-surfaceElevated border-heritage-red'
                              : 'bg-heritage-surfaceElevated border-heritage-border hover:bg-heritage-surface'
                          }`}
                        >
                          <div>
                            <strong className="text-sm font-bold text-heritage-indigo block">
                              {artisan.name}
                            </strong>
                            <div className="flex flex-wrap items-center gap-2 text-xs text-heritage-bronze font-semibold mt-0.5">
                              <span>{artisan.title}</span>
                              <span className="border-l border-heritage-border pl-2 text-heritage-indigo">
                                {artisan.craft}
                              </span>
                            </div>
                            <span className="text-xs text-heritage-subtext block mt-0.5">
                              {artisan.exp}
                            </span>
                          </div>
                          {isSelected && (
                            <CheckCircle2 className="w-5 h-5 text-heritage-red shrink-0" aria-hidden="true" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {currentStep === 6 && (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-heritage-red tabular-nums">
                      {t('customOrder.stepProgress', { step: 6 })}
                    </span>
                    <h4 className="text-lg font-heading font-bold text-heritage-indigo">
                      {t('customOrder.step6Heading')}
                    </h4>
                  </div>

                  <div className="p-4 rounded-xl bg-heritage-surfaceElevated border border-heritage-border space-y-2.5 text-xs">
                    <div className="flex justify-between gap-3 py-1.5 border-b border-heritage-border">
                      <span className="text-heritage-subtext">{t('customOrder.summaryCraft')}</span>
                      <strong className="text-heritage-indigo text-right">{selectedCraft}</strong>
                    </div>
                    <div className="flex justify-between gap-3 py-1.5 border-b border-heritage-border">
                      <span className="text-heritage-subtext">{t('customOrder.summaryArtisan')}</span>
                      <strong className="text-heritage-red text-right">{selectedArtisan}</strong>
                    </div>
                    <div className="flex justify-between gap-3 py-1.5 border-b border-heritage-border">
                      <span className="text-heritage-subtext">{t('customOrder.summaryBudget')}</span>
                      <strong className="text-heritage-indigo tabular-nums text-right">
                        {budgets.find((b) => b.id === selectedBudget)?.label}
                      </strong>
                    </div>
                    {referenceFile && (
                      <div className="flex justify-between gap-3 py-1.5 border-b border-heritage-border">
                        <span className="text-heritage-subtext">{t('customOrder.summaryImage')}</span>
                        <strong className="text-heritage-celadon text-right">
                          {t('customOrder.summaryImageAttached')}
                        </strong>
                      </div>
                    )}
                    <div className="py-1">
                      <span className="text-heritage-subtext block">{t('customOrder.summaryIdea')}</span>
                      <p className="italic text-heritage-ink mt-1 leading-relaxed">
                        {ideaDescription.trim() || t('customOrder.summaryDefaultIdea')}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="py-6 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-heritage-success/10 text-heritage-success border border-heritage-success/30 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <h4 className="font-heading font-bold text-xl text-heritage-indigo">
                  {t('customOrder.successTitle')}
                </h4>
                <p className="text-xs text-heritage-subtext max-w-md mx-auto leading-relaxed">
                  {t('customOrder.successDesc', { artisan: selectedArtisan })}
                </p>
              </div>
              <div className="pt-2 flex justify-center">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-2.5 rounded-lg bg-heritage-indigo hover:bg-heritage-indigoInk text-heritage-paper text-base font-bold transition-colors cursor-pointer"
                >
                  {t('common.button.cancel')}
                </button>
              </div>
            </div>
          )}

          {!isSubmitted && (
            <div className="space-y-3">
              {submitError && (
                <div
                  role="alert"
                  className="p-3 rounded-lg bg-heritage-dangerTint border border-heritage-dangerBorder text-xs font-semibold text-heritage-danger"
                >
                  {submitError}
                </div>
              )}
              <div className="pt-5 border-t border-heritage-border flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSafeClose}
                  className="px-5 py-2.5 rounded-lg border border-heritage-border bg-heritage-surfaceElevated hover:bg-heritage-surface text-heritage-inkDark text-base font-semibold transition-colors cursor-pointer"
                >
                  {t('common.button.cancel')}
                </button>
                {currentStep > 1 && (
                  <button
                    type="button"
                    onClick={handleBack}
                    className="px-4 py-2.5 rounded-lg border border-heritage-border bg-heritage-surface hover:bg-heritage-surfaceElevated text-heritage-indigo text-sm font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    <span>{t('customOrder.backStep')}</span>
                  </button>
                )}
              </div>

              {currentStep < 6 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="px-6 py-2.5 rounded-lg bg-heritage-indigo hover:bg-heritage-indigoInk text-heritage-paper text-sm font-bold inline-flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <span>{t('customOrder.nextStep')}</span>
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleSubmit}
                  className="px-7 py-2.5 rounded-lg bg-heritage-red hover:bg-heritage-hoverRed text-heritage-paper text-base font-bold inline-flex items-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  <Send className="w-4 h-4 text-heritage-goldLight" aria-hidden="true" />
                  <span>{isSubmitting ? t('modal.saving') : t('common.button.save')}</span>
                </button>
              )}
              </div>
            </div>
          )}
        </div>
      </div>
    </HeritageModal>
  );
};
