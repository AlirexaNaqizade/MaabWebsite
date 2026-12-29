import { Calendar, Check, ChevronDown, ShieldCheck } from 'lucide-react';
import { TRANSLATIONS } from '../data/i18n';
import { PROJECTS } from '../data/initialState';
import type { Language } from '../types/security';
import { getFormattedToday } from '../utils/format';

interface HeaderProps {
  lang: Language;
  projectId: string;
  isSaved: boolean;
  onChangeProject: (projectId: string) => void;
  onToggleLang: () => void;
}

export function Header({
  lang,
  projectId,
  isSaved,
  onChangeProject,
  onToggleLang,
}: HeaderProps) {
  const t = TRANSLATIONS[lang];
  const todayLabel = getFormattedToday(lang);

  return (
    <header className="bg-white border-b border-[#E8EDF2] px-4 pt-3 pb-3">
      {/* Row 1: Centered bold title with subtle saved badge */}
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 min-h-[36px]">
        <div className="flex items-center justify-start">
          <span
            className="inline-flex items-center gap-1 rounded-lg bg-[#E6F4EF] px-2 py-1 text-[11px] font-medium text-[#00895A] whitespace-nowrap"
            aria-live="polite"
          >
            <Check className="w-3.5 h-3.5 shrink-0 stroke-[2.5]" />
            <span>{isSaved ? t.saved : t.saving}</span>
          </span>
        </div>

        <div className="flex items-center justify-center gap-1.5">
          <ShieldCheck className="w-5 h-5 text-[#00895A] shrink-0" />
          <h1 className="text-[17px] font-bold tracking-tight text-slate-900 whitespace-nowrap">
            {t.appTitle}
          </h1>
        </div>

        <div className="flex items-center justify-end" />
      </div>

      {/* Row 2: Compact Date pill (#EBEEF0), Project dropdown, and FA/EN toggle */}
      <div className="mt-2.5 flex items-center gap-2">
        <div
          className="flex items-center gap-1.5 rounded-xl bg-[#EBEEF0] px-2.5 min-h-[48px] text-xs font-semibold text-slate-700 shrink-0 tabular-nums"
          aria-label="Date"
        >
          <Calendar className="w-3.5 h-3.5 text-[#00895A] shrink-0" />
          <span className="whitespace-nowrap">{todayLabel}</span>
        </div>

        <label className="flex-1 min-w-0 flex items-center justify-between gap-1.5 rounded-xl bg-white border border-[#CBD5E1] focus-within:border-[#00895A] focus-within:ring-2 focus-within:ring-[#00895A]/15 px-2.5 min-h-[48px] transition-colors">
          <span className="sr-only">{t.selectProject}</span>
          <select
            value={projectId}
            onChange={(e) => onChangeProject(e.target.value)}
            aria-label={t.selectProject}
            className="w-full min-w-0 appearance-none bg-transparent text-base font-medium text-slate-800 outline-none truncate cursor-pointer"
          >
            {PROJECTS.map((project) => (
              <option key={project.id} value={project.id}>
                {lang === 'fa' ? project.nameFa : project.nameEn}
              </option>
            ))}
          </select>
          <ChevronDown className="w-4 h-4 text-slate-500 shrink-0 pointer-events-none" />
        </label>

        <button
          type="button"
          onClick={onToggleLang}
          aria-label={lang === 'fa' ? 'Switch to English' : 'تغییر زبان به فارسی'}
          className="shrink-0 min-h-[48px] min-w-[54px] px-2.5 rounded-xl bg-[#E6F4EF] border border-[#00895A]/30 text-[#00895A] hover:bg-[#d8eee6] active:scale-[0.98] transition-all text-xs font-bold flex items-center justify-center whitespace-nowrap cursor-pointer"
        >
          {lang === 'fa' ? 'EN' : 'FA'}
        </button>
      </div>
    </header>
  );
}
