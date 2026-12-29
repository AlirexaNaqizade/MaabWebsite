import { useEffect, useRef } from 'react';
import { Check } from 'lucide-react';
import { TRANSLATIONS } from '../data/i18n';
import type { Language, StepNumber } from '../types/security';
import { formatDigits } from '../utils/format';

interface StepperProps {
  lang: Language;
  activeStep: StepNumber;
  onSelectStep: (step: StepNumber) => void;
}

const STEP_LIST: StepNumber[] = [1, 2, 3, 4, 5, 6];

export function Stepper({ lang, activeStep, onSelectStep }: StepperProps) {
  const t = TRANSLATIONS[lang];
  const itemRefs = useRef<Record<number, HTMLButtonElement | null>>({});

  useEffect(() => {
    const activeEl = itemRefs.current[activeStep];
    if (activeEl) {
      activeEl.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
  }, [activeStep, lang]);

  return (
    <nav
      aria-label={lang === 'fa' ? 'مراحل گزارش شیفت' : 'Shift report steps'}
      className="bg-white border-b border-[#E8EDF2] py-3"
    >
      <div className="flex items-stretch overflow-x-auto no-scrollbar px-2">
        {STEP_LIST.map((step, index) => {
          const isActive = step === activeStep;
          const isCompleted = step < activeStep;
          const isFirst = index === 0;
          const isLast = index === STEP_LIST.length - 1;

          const leadingDone = step <= activeStep;
          const trailingDone = step < activeStep;

          return (
            <button
              key={step}
              ref={(el) => {
                itemRefs.current[step] = el;
              }}
              type="button"
              onClick={() => onSelectStep(step)}
              aria-current={isActive ? 'step' : undefined}
              className="min-w-[84px] min-h-[60px] flex flex-col items-center justify-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00895A] rounded-xl cursor-pointer group"
            >
              <span
                className={`text-xs mb-2 whitespace-nowrap px-1.5 transition-colors ${
                  isActive
                    ? 'font-bold text-[#00895A]'
                    : isCompleted
                      ? 'font-semibold text-slate-700'
                      : 'font-medium text-slate-400 group-hover:text-slate-600'
                }`}
              >
                {t.steps[step]}
              </span>

              <div className="w-full flex items-center">
                <span
                  aria-hidden="true"
                  className={`flex-1 border-t-2 border-dashed transition-colors ${
                    isFirst
                      ? 'border-transparent'
                      : leadingDone
                        ? 'border-[#00895A]'
                        : 'border-[#CBD5E1]'
                  }`}
                />

                <span
                  className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-xs font-bold tabular-nums transition-all ${
                    isActive
                      ? 'bg-[#00895A] text-white ring-4 ring-[#E6F4EF]'
                      : isCompleted
                        ? 'bg-[#00895A] text-white'
                        : 'bg-[#E2E8F0] text-slate-600'
                  }`}
                >
                  {isCompleted ? (
                    <Check className="w-3.5 h-3.5 stroke-[2.75]" />
                  ) : (
                    formatDigits(step, lang)
                  )}
                </span>

                <span
                  aria-hidden="true"
                  className={`flex-1 border-t-2 border-dashed transition-colors ${
                    isLast
                      ? 'border-transparent'
                      : trailingDone
                        ? 'border-[#00895A]'
                        : 'border-[#CBD5E1]'
                  }`}
                />
              </div>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
