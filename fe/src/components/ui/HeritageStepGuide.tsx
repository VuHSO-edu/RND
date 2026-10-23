import React, { useState } from 'react';
import { Steps } from 'antd';
import { ChevronDown, ChevronUp, Compass } from 'lucide-react';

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
  title = 'Hướng Dẫn Quy Trình Thao Tác Chuẩn Di Sản Số',
  steps,
  currentStep = 0,
  defaultOpen = true,
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="bg-[#F4EFE6] border border-[#E5DCCB] rounded-lg px-4 py-3 mb-5">
      <div
        className="flex items-center justify-between cursor-pointer select-none"
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <div className="flex items-center gap-2 text-[#1A365D] font-bold text-[13px]">
          <Compass className="w-4 h-4 text-[#8B1E1E]" />
          <span>{title}</span>
        </div>
        <button
          type="button"
          className="text-xs font-semibold text-[#8B1E1E] flex items-center gap-1 hover:underline"
        >
          <span>{isOpen ? 'Thu gọn chỉ dẫn' : 'Xem 3 bước hướng dẫn'}</span>
          {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {isOpen && (
        <div className="mt-3 pt-3 border-t border-[#E5DCCB]">
          <Steps
            size="small"
            current={currentStep}
            items={steps.map((s) => ({
              title: <span className="font-bold text-[#1F2937] text-[13px]">{s.title}</span>,
              description: <span className="text-xs text-[#4B5563]">{s.description}</span>,
            }))}
          />
        </div>
      )}
    </div>
  );
};
export default HeritageStepGuide;
