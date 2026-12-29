import { Check, CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react';
import { TRANSLATIONS } from '../data/i18n';
import type { Language, StepNumber } from '../types/security';

interface BottomNavProps {
  lang: Language;
  activeStep: StepNumber;
  onPrev: () => void;
  onConfirm: () => void;
  onNext: () => void;
  onFinalize: () => void;
  isFinalized: boolean;
}

export function BottomNav({
  lang,
  activeStep,
  onPrev,
  onConfirm,
  onNext,
  onFinalize,
  isFinalized,
}: BottomNavProps) {
  const t = TRANSLATIONS[lang];
  const isRtl = lang === 'fa';
  const NextIcon = isRtl ? ChevronLeft : ChevronRight;
  const PrevIcon = isRtl ? ChevronRight : ChevronLeft;

  return (
    <div className="sticky bottom-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#E8EDF2] px-4 py-3 shadow-[0_-4px_16px_rgba(15,23,42,0.04)]">
      <div className="flex items-center gap-2">
        {activeStep > 1 && (
          <button
            type="button"
            onClick={onPrev}
            className="flex-1 min-w-0 h-[52px] min-h-[48px] px-2 rounded-xl bg-white border border-[#CBD5E1] hover:border-slate-400 active:scale-[0.98] text-slate-700 font-semibold text-sm sm:text-[15px] whitespace-nowrap flex items-center justify-center gap-1 transition-all cursor-pointer"
          >
            <PrevIcon className="w-4 h-4 shrink-0" />
            <span>{t.prevStep}</span>
          </button>
        )}

        <button
          type="button"
          onClick={onConfirm}
          className={`${
            activeStep > 1 ? 'flex-[0.85]' : 'flex-1'
          } min-w-0 h-[52px] min-h-[48px] px-2.5 rounded-xl bg-[#E6F4EF] border border-[#00895A]/30 hover:bg-[#d8eee6] active:scale-[0.98] text-[#00895A] font-semibold text-sm sm:text-[15px] whitespace-nowrap flex items-center justify-center gap-1 transition-all cursor-pointer`}
        >
          <Check className="w-4 h-4 shrink-0 stroke-[2.5]" />
          <span>{t.confirmStep}</span>
        </button>

        {activeStep < 6 ? (
          <button
            type="button"
            onClick={onNext}
            className={`${
              activeStep > 1 ? 'flex-1' : 'flex-[1.25]'
            } min-w-0 h-[52px] min-h-[48px] px-2 rounded-xl bg-[#00895A] hover:bg-[#00764d] active:scale-[0.98] text-white font-semibold text-sm sm:text-[15px] whitespace-nowrap flex items-center justify-center gap-1 shadow-sm transition-all cursor-pointer`}
          >
            <span>{t.nextStep}</span>
            <NextIcon className="w-4 h-4 shrink-0" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onFinalize}
            className="flex-1 min-w-0 h-[52px] min-h-[48px] px-2 rounded-xl bg-[#00895A] hover:bg-[#00764d] active:scale-[0.98] text-white font-semibold text-sm sm:text-[15px] whitespace-nowrap flex items-center justify-center gap-1 shadow-sm transition-all cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{isFinalized ? t.shiftFinalized : t.finalizeShift}</span>
          </button>
        )}
      </div>
    </div>
  );
}
