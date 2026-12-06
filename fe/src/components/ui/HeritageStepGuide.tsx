import React, { useState } from 'react';
import { Steps } from 'antd';
import { ChevronDown, ChevronUp, Compass } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export interface StepGuideItem {
  stepNumber?: number;
  title: string;
  description: string;
}

export interface HeritageStepGuideProps {
  title?: string;
  steps: StepGuideItem[];
  currentStep?: number;
  defaultOpen?: boolean;
  storageKey?: string;
}

export const HeritageStepGuide: React.FC<HeritageStepGuideProps> = ({
  title,
  steps,
  currentStep = 0,
  defaultOpen = true,
}) => {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const resolvedTitle = title ?? t('stepGuide.defaultTitle');

  return (
    <div className="bg-heritage-surface border border-heritage-border rounded-lg px-4 py-3 mb-5">
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full flex items-center justify-between gap-3 text-left cursor-pointer select-none rounded-md py-0.5 transition-colors hover:text-heritage-red active:scale-[0.995]"
      >
        <span className="flex items-center gap-2 text-heritage-indigo font-bold text-[13px] min-w-0">
          <Compass className="w-4 h-4 text-heritage-red shrink-0" aria-hidden="true" />
          <span className="truncate">{resolvedTitle}</span>
        </span>
        <span className="text-xs font-semibold text-heritage-red flex items-center gap-1 shrink-0 whitespace-nowrap">
          <span>{isOpen ? t('stepGuide.collapse') : t('stepGuide.expand')}</span>
          {isOpen ? (
            <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
          )}
        </span>
      </button>

      {isOpen && (
        <div className="mt-3 pt-3 border-t border-heritage-border">
          <Steps
            size="small"
            current={currentStep}
            items={steps.map((s) => ({
              title: <span className="font-bold text-heritage-ink text-[13px]">{s.title}</span>,
              description: <span className="text-xs text-heritage-subtext">{s.description}</span>,
            }))}
          />
        </div>
      )}
    </div>
  );
};

export default HeritageStepGuide;
