import { useState } from 'react';
import {
  ChevronDown,
  Clock,
  DoorOpen,
  Moon,
  Pencil,
  Sun,
  UserCheck,
} from 'lucide-react';
import { TRANSLATIONS } from '../data/i18n';
import type { GateId, HandoverStatus, Language, ShiftInfoState, ShiftType } from '../types/security';
import { formatDigits, getCurrentTimeHHMM, toLatinDigits } from '../utils/format';
import { UploadBox } from './UploadBox';

interface Step1ShiftInfoProps {
  lang: Language;
  shiftInfo: ShiftInfoState;
  onChange: (next: ShiftInfoState) => void;
}

const GATES: GateId[] = ['main_gate', 'east_site_gate', 'warehouse_gate'];
const SHIFTS: ShiftType[] = ['morning', 'night'];

export function Step1ShiftInfo({ lang, shiftInfo, onChange }: Step1ShiftInfoProps) {
  const t = TRANSLATIONS[lang];
  const [editingField, setEditingField] = useState<'time' | 'guard' | null>(null);

  const displayedGuardName =
    lang === 'en' && !shiftInfo.guardNameEdited && shiftInfo.guardNameEn
      ? shiftInfo.guardNameEn
      : shiftInfo.guardName;

  const displayedNotes =
    lang === 'en' && !shiftInfo.handoverNotesEdited && shiftInfo.handoverNotesEn
      ? shiftInfo.handoverNotesEn
      : shiftInfo.handoverNotes;

  const updateShift = (patch: Partial<ShiftInfoState>) => {
    onChange({ ...shiftInfo, ...patch });
  };

  const renderShiftIcon = (type: ShiftType) => {
    if (type === 'morning') return <Sun className="w-4 h-4 shrink-0" />;
    return <Moon className="w-4 h-4 shrink-0" />;
  };

  const handoverOptions: {
    value: HandoverStatus;
    title: string;
    desc: string;
  }[] = [
    {
      value: 'normal',
      title: t.handoverNormal,
      desc: t.handoverNormalDesc,
    },
    {
      value: 'issue',
      title: t.handoverIssue,
      desc: t.handoverIssueDesc,
    },
  ];

  return (
    <div className="space-y-4">
      {/* Main Shift & Gate Details Card */}
      <section className="bg-white rounded-2xl border border-[#E8EDF2] shadow-[0_2px_10px_rgba(15,23,42,0.04)] p-4 space-y-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">{t.step1Title}</h2>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">{t.step1Subtitle}</p>
        </div>

        {/* Soft gray auto-filled editable field: Shift Start Time */}
        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <label htmlFor="shift-start-time" className="text-sm font-semibold text-slate-800">
              {t.shiftStartTime}
            </label>
            <span className="text-xs text-slate-500">
              {t.autoFilled} · {t.tapToEdit}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div
              className={`flex-1 min-w-0 flex items-center justify-between gap-2 rounded-xl px-3.5 min-h-[48px] border transition-colors ${
                editingField === 'time'
                  ? 'bg-white border-[#00895A] ring-2 ring-[#00895A]/15'
                  : 'bg-[#EBEEF0] border-transparent'
              }`}
            >
              <Clock className="w-4 h-4 text-[#00895A] shrink-0" />
              <input
                id="shift-start-time"
                type="text"
                inputMode="numeric"
                value={formatDigits(shiftInfo.startTime, lang)}
                onFocus={() => setEditingField('time')}
                onBlur={() => setEditingField(null)}
                onChange={(e) => {
                  const normalized = toLatinDigits(e.target.value).replace(/[^\d:]/g, '').slice(0, 5);
                  updateShift({ startTime: normalized });
                }}
                placeholder="07:00"
                className="w-full min-w-0 bg-transparent text-base font-semibold text-slate-900 outline-none tabular-nums"
              />
              <Pencil className="w-4 h-4 text-slate-400 shrink-0" />
            </div>

            <button
              type="button"
              onClick={() => updateShift({ startTime: getCurrentTimeHHMM() })}
              className="min-h-[48px] px-3.5 rounded-xl bg-[#E6F4EF] border border-[#00895A]/30 text-[#00895A] hover:bg-[#d8eee6] active:scale-[0.98] text-xs font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer"
            >
              {t.setNow}
            </button>
          </div>
        </div>

        {/* Soft gray auto-filled editable field: Guard Name */}
        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <label htmlFor="guard-name" className="text-sm font-semibold text-slate-800">
              {t.guardName}
            </label>
            <span className="text-xs text-slate-500">
              {t.autoFilled} · {t.tapToEdit}
            </span>
          </div>

          <div
            className={`flex items-center justify-between gap-2 rounded-xl px-3.5 min-h-[48px] border transition-colors ${
              editingField === 'guard'
                ? 'bg-white border-[#00895A] ring-2 ring-[#00895A]/15'
                : 'bg-[#EBEEF0] border-transparent'
            }`}
          >
            <UserCheck className="w-4 h-4 text-[#00895A] shrink-0" />
            <input
              id="guard-name"
              type="text"
              value={displayedGuardName}
              onFocus={() => setEditingField('guard')}
              onBlur={() => setEditingField(null)}
              onChange={(e) =>
                updateShift({
                  guardName: e.target.value,
                  guardNameEdited: true,
                })
              }
              className="w-full min-w-0 bg-transparent text-base font-medium text-slate-900 outline-none"
            />
            <Pencil className="w-4 h-4 text-slate-400 shrink-0" />
          </div>
        </div>

        {/* White emerald-bordered selector: Gate / Entrance */}
        <div>
          <label htmlFor="gate-select" className="block text-sm font-semibold text-slate-800 mb-1.5">
            {t.gateLabel}
          </label>
          <div className="flex items-center justify-between gap-2 rounded-xl bg-white border border-[#00895A] focus-within:ring-2 focus-within:ring-[#00895A]/15 px-3.5 min-h-[48px] transition-shadow">
            <DoorOpen className="w-4 h-4 text-[#00895A] shrink-0" />
            <select
              id="gate-select"
              value={shiftInfo.gate}
              onChange={(e) => updateShift({ gate: e.target.value as GateId })}
              className="w-full min-w-0 appearance-none bg-transparent text-base font-semibold text-slate-900 outline-none cursor-pointer"
            >
              {GATES.map((gateId) => (
                <option key={gateId} value={gateId}>
                  {t.gates[gateId]}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-[#00895A] shrink-0 pointer-events-none" />
          </div>
        </div>

        {/* White emerald-bordered selector: Shift Type (2 segmented pills) */}
        <div>
          <span className="block text-sm font-semibold text-slate-800 mb-1.5">
            {t.shiftTypeLabel}
          </span>
          <div
            role="radiogroup"
            aria-label={t.shiftTypeLabel}
            className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-white border border-[#00895A]"
          >
            {SHIFTS.map((shift) => {
              const active = shiftInfo.shiftType === shift;
              return (
                <button
                  key={shift}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => updateShift({ shiftType: shift })}
                  className={`min-h-[48px] rounded-lg px-2 text-sm font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#00895A] text-white shadow-sm'
                      : 'bg-white text-slate-700 hover:bg-[#E6F4EF]/60'
                  }`}
                >
                  {renderShiftIcon(shift)}
                  <span>{t.shifts[shift]}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Handover from Previous Shift Card */}
      <section className="bg-white rounded-2xl border border-[#E8EDF2] shadow-[0_2px_10px_rgba(15,23,42,0.04)] p-4 space-y-3.5">
        <h3 className="text-base font-bold text-slate-900">{t.handoverCardTitle}</h3>

        <div role="radiogroup" aria-label={t.handoverCardTitle} className="space-y-2.5">
          {handoverOptions.map((option) => {
            const isSelected = shiftInfo.handoverStatus === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => updateShift({ handoverStatus: option.value })}
                className={`w-full min-h-[56px] rounded-xl border p-3.5 flex items-start gap-3 text-start transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#E6F4EF] border-[#00895A]'
                    : 'bg-white border-[#CBD5E1] hover:border-slate-400'
                }`}
              >
                {/* Double-ring #00895A radio indicator */}
                <span
                  aria-hidden="true"
                  className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                    isSelected ? 'border-[#00895A] bg-white' : 'border-[#CBD5E1] bg-white'
                  }`}
                >
                  {isSelected && <span className="w-2.5 h-2.5 rounded-full bg-[#00895A]" />}
                </span>

                <div className="min-w-0 flex-1">
                  <div
                    className={`text-sm font-bold ${
                      isSelected ? 'text-[#00895A]' : 'text-slate-900'
                    }`}
                  >
                    {option.title}
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{option.desc}</p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="pt-1">
          <label
            htmlFor="handover-notes"
            className="block text-sm font-semibold text-slate-800 mb-1.5"
          >
            {t.handoverNotesLabel}
          </label>
          <div className="flex items-start rounded-xl bg-white border border-[#CBD5E1] focus-within:border-[#00895A] focus-within:ring-2 focus-within:ring-[#00895A]/15 px-3.5 py-2.5 transition-colors">
            <textarea
              id="handover-notes"
              rows={3}
              value={displayedNotes}
              onChange={(e) =>
                updateShift({
                  handoverNotes: e.target.value,
                  handoverNotesEdited: true,
                })
              }
              placeholder={t.handoverNotesPlaceholder}
              className="w-full min-w-0 bg-transparent text-base text-slate-900 placeholder:text-slate-400 outline-none resize-none leading-relaxed"
            />
          </div>
        </div>
      </section>

      {/* Reusable UploadBox for Gate Condition & Shift Handover */}
      <UploadBox
        lang={lang}
        title={t.gatePhotosTitle}
        subtitle={t.gatePhotosSubtitle}
        photos={shiftInfo.photos}
        onChange={(nextPhotos) => updateShift({ photos: nextPhotos })}
      />
    </div>
  );
}
