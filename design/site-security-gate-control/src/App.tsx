import { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { BottomNav } from './components/BottomNav';
import { Header } from './components/Header';
import { Step1ShiftInfo } from './components/Step1ShiftInfo';
import { Step2Personnel } from './components/Step2Personnel';
import {
  Step3Machinery,
  Step4Equipment,
  Step6Handover,
} from './components/Step3To6Views';
import { Step5SpecialEvents } from './components/Step5SpecialEvents';
import { Stepper } from './components/Stepper';
import { TRANSLATIONS } from './data/i18n';
import { createInitialState, loadSavedState, STORAGE_KEY } from './data/initialState';
import type { SecurityGateState, StepNumber } from './types/security';
import { formatDigits, getCurrentTimeHHMM } from './utils/format';

export default function App() {
  const [state, setState] = useState<SecurityGateState>(() => loadSavedState());
  const [isSaved, setIsSaved] = useState(true);
  const [hasExitedWizard, setHasExitedWizard] = useState(false);

  // Sync HTML direction and language attribute cleanly on FA/EN toggle
  useEffect(() => {
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === 'fa' ? 'rtl' : 'ltr';
  }, [state.lang]);

  // Auto-save every state change to localStorage under civil_security_gate_v1
  useEffect(() => {
    setIsSaved(false);
    const timer = window.setTimeout(() => {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch {
        // Ignore quota exceeded gracefully
      }
      setIsSaved(true);
    }, 180);

    return () => window.clearTimeout(timer);
  }, [state]);

  const setActiveStep = (step: StepNumber) => {
    setState((prev) => ({ ...prev, activeStep: step }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePrev = () => {
    if (state.activeStep > 1) {
      setActiveStep((state.activeStep - 1) as StepNumber);
    }
  };

  const handleNext = () => {
    if (state.activeStep < 6) {
      setActiveStep((state.activeStep + 1) as StepNumber);
    }
  };

  const handleConfirmExit = () => {
    const confirmedAt = getCurrentTimeHHMM();
    const updatedState: SecurityGateState = {
      ...state,
      handoverFinal: {
        ...state.handoverFinal,
        submittedAt: confirmedAt,
      },
    };
    setState(updatedState);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedState));
    } catch {
      // Ignore quota exceeded gracefully
    }
    setIsSaved(true);
    setHasExitedWizard(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFinalize = () => {
    setState((prev) => ({
      ...prev,
      handoverFinal: {
        ...prev.handoverFinal,
        submittedAt: getCurrentTimeHHMM(),
      },
    }));
  };

  const handleResetShift = () => {
    const fresh = createInitialState();
    setState({
      ...fresh,
      lang: state.lang,
      projectId: state.projectId,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const t = TRANSLATIONS[state.lang];

  return (
    <div
      dir={state.lang === 'fa' ? 'rtl' : 'ltr'}
      className="min-h-screen bg-[#E9EEF2] sm:py-0"
    >
      {/* Centered mobile container (max-w-[430px] mx-auto min-h-screen), zero horizontal overflow */}
      <div className="max-w-[430px] mx-auto min-h-screen bg-[#F4F6F8] flex flex-col shadow-[0_0_32px_rgba(15,23,42,0.06)] overflow-x-hidden">
        <Header
          lang={state.lang}
          projectId={state.projectId}
          isSaved={isSaved}
          onChangeProject={(projectId) => setState((prev) => ({ ...prev, projectId }))}
          onToggleLang={() =>
            setState((prev) => ({ ...prev, lang: prev.lang === 'fa' ? 'en' : 'fa' }))
          }
        />

        {hasExitedWizard ? (
          <main className="flex-1 px-4 py-8 flex items-center justify-center">
            <section className="w-full bg-white rounded-2xl border border-[#E8EDF2] shadow-[0_2px_10px_rgba(15,23,42,0.04)] p-6 text-center space-y-4">
              <div className="w-14 h-14 mx-auto rounded-full bg-[#E6F4EF] text-[#00895A] flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-base font-bold text-slate-900">{t.exitConfirmedTitle}</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{t.exitConfirmedDesc}</p>
                {state.handoverFinal.submittedAt && (
                  <p className="text-xs font-semibold text-[#00895A] pt-1 tabular-nums">
                    {t.submittedAtLabel}: {formatDigits(state.handoverFinal.submittedAt, state.lang)}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setHasExitedWizard(false)}
                className="w-full h-[52px] min-h-[48px] rounded-xl bg-[#00895A] hover:bg-[#00764d] active:scale-[0.98] text-white font-semibold text-base transition-all cursor-pointer"
              >
                {t.returnToForm}
              </button>
            </section>
          </main>
        ) : (
          <>
            <Stepper
              lang={state.lang}
              activeStep={state.activeStep}
              onSelectStep={setActiveStep}
            />

            <main className="flex-1 px-4 py-4 pb-6">
          {state.activeStep === 1 && (
            <Step1ShiftInfo
              lang={state.lang}
              shiftInfo={state.shiftInfo}
              onChange={(shiftInfo) => setState((prev) => ({ ...prev, shiftInfo }))}
            />
          )}

          {state.activeStep === 2 && (
            <Step2Personnel
              lang={state.lang}
              personnel={state.personnel}
              onChange={(personnel) => setState((prev) => ({ ...prev, personnel }))}
            />
          )}

          {state.activeStep === 3 && (
            <Step3Machinery
              lang={state.lang}
              vehicles={state.vehicles}
              onChangeVehicles={(vehicles) => setState((prev) => ({ ...prev, vehicles }))}
            />
          )}

          {state.activeStep === 4 && (
            <Step4Equipment
              lang={state.lang}
              equipment={state.equipment}
              photos={state.equipmentPhotos}
              onChangeEquipment={(equipment) => setState((prev) => ({ ...prev, equipment }))}
              onChangePhotos={(equipmentPhotos) =>
                setState((prev) => ({ ...prev, equipmentPhotos }))
              }
            />
          )}

          {state.activeStep === 5 && (
            <Step5SpecialEvents
              lang={state.lang}
              events={state.events}
              onChangeEvents={(events) => setState((prev) => ({ ...prev, events }))}
            />
          )}

          {state.activeStep === 6 && (
            <Step6Handover
              state={state}
              onChangeHandover={(handoverFinal) => setState((prev) => ({ ...prev, handoverFinal }))}
              onResetShift={handleResetShift}
            />
          )}
            </main>

            <BottomNav
              lang={state.lang}
              activeStep={state.activeStep}
              onPrev={handlePrev}
              onConfirm={handleConfirmExit}
              onNext={handleNext}
              onFinalize={handleFinalize}
              isFinalized={Boolean(state.handoverFinal.submittedAt)}
            />
          </>
        )}
      </div>
    </div>
  );
}
