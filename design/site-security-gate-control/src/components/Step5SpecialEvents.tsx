import { Fragment, useEffect, useState } from 'react';
import {
  Banknote,
  ChevronDown,
  Clock,
  FileText,
  MapPin,
  Plus,
  ShieldAlert,
  Siren,
  Wrench,
  X,
} from 'lucide-react';
import { TRANSLATIONS } from '../data/i18n';
import type {
  EventImportance,
  EventStatus,
  EventType,
  Language,
  SpecialEventEntry,
} from '../types/security';
import { formatDigits, getCurrentTimeHHMM, toLatinDigits } from '../utils/format';
import { UploadBox } from './UploadBox';

interface Step5SpecialEventsProps {
  lang: Language;
  events: SpecialEventEntry[];
  onChangeEvents: (next: SpecialEventEntry[]) => void;
}

const EVENT_TYPE_OPTIONS: {
  id: EventType;
  Icon: typeof ShieldAlert;
}[] = [
  { id: 'accident', Icon: ShieldAlert },
  { id: 'technical', Icon: Wrench },
  { id: 'theft', Icon: Siren },
  { id: 'financial', Icon: Banknote },
];

const EVENT_STATUS_OPTIONS: EventStatus[] = [
  'in_progress',
  'resolved',
  'urgent_action',
  'closed',
];

const IMPORTANCE_STEPS: EventImportance[] = [1, 2, 3, 4, 5];

export function getImportanceTheme(level: EventImportance) {
  if (level <= 2) {
    return {
      text: 'text-[#00895A]',
      bg: 'bg-[#00895A]',
      softBg: 'bg-[#E6F4EF]',
      border: 'border-[#00895A]',
      ring: 'ring-4 ring-[#00895A]/25',
    };
  }
  if (level === 3) {
    return {
      text: 'text-[#D97706]',
      bg: 'bg-[#D97706]',
      softBg: 'bg-amber-50',
      border: 'border-[#D97706]',
      ring: 'ring-4 ring-[#D97706]/25',
    };
  }
  return {
    text: 'text-[#DC2626]',
    bg: 'bg-[#DC2626]',
    softBg: 'bg-red-50',
    border: 'border-[#DC2626]',
    ring: 'ring-4 ring-[#DC2626]/25',
  };
}

function createBlankEvent(): SpecialEventEntry {
  return {
    id: `ev-${Date.now()}`,
    type: 'accident',
    time: getCurrentTimeHHMM(),
    status: 'in_progress',
    location: '',
    importance: 3,
    description: '',
    photos: [null, null],
    isCustom: true,
  };
}

export function Step5SpecialEvents({
  lang,
  events,
  onChangeEvents,
}: Step5SpecialEventsProps) {
  const t = TRANSLATIONS[lang];
  const [activeEventId, setActiveEventId] = useState<string>(() => events[0]?.id ?? '');

  // Ensure there is always at least one active event to display cleanly
  useEffect(() => {
    if (events.length === 0) {
      const fresh = createBlankEvent();
      onChangeEvents([fresh]);
      setActiveEventId(fresh.id);
      return;
    }
    if (!events.some((ev) => ev.id === activeEventId)) {
      setActiveEventId(events[0].id);
    }
  }, [events, activeEventId, onChangeEvents]);

  const activeIndex = Math.max(
    0,
    events.findIndex((ev) => ev.id === activeEventId)
  );
  const activeEvent = events[activeIndex] ?? events[0];

  if (!activeEvent) {
    return null;
  }

  const updateActiveEvent = (patch: Partial<SpecialEventEntry>) => {
    onChangeEvents(
      events.map((ev) => (ev.id === activeEvent.id ? { ...ev, ...patch } : ev))
    );
  };

  const handleAddEvent = () => {
    const nextEvent = createBlankEvent();
    onChangeEvents([...events, nextEvent]);
    setActiveEventId(nextEvent.id);
  };

  const handleDeleteEvent = (idToDelete: string) => {
    if (events.length <= 1) return;
    const targetIdx = events.findIndex((ev) => ev.id === idToDelete);
    const remaining = events.filter((ev) => ev.id !== idToDelete);
    onChangeEvents(remaining);
    if (activeEventId === idToDelete) {
      const nextFallback = remaining[Math.max(0, targetIdx - 1)] ?? remaining[0];
      if (nextFallback) {
        setActiveEventId(nextFallback.id);
      }
    }
  };

  const useEnSeed = lang === 'en' && !activeEvent.isCustom;
  const displayedLocation =
    useEnSeed && activeEvent.locationEn !== undefined
      ? activeEvent.locationEn
      : activeEvent.location;
  const displayedDescription =
    useEnSeed && activeEvent.descriptionEn !== undefined
      ? activeEvent.descriptionEn
      : activeEvent.description;

  const importanceTheme = getImportanceTheme(activeEvent.importance);

  const formatEventPillLabel = (idx: number) =>
    `${t.eventPrefix}-${formatDigits(idx + 1, lang)}`;

  const importanceStatusText =
    lang === 'fa'
      ? `${formatDigits(activeEvent.importance, lang)} / ${formatDigits(5, lang)} · ${t.importanceLevels[activeEvent.importance]}`
      : `${activeEvent.importance} / 5 · ${t.importanceLevels[activeEvent.importance]}`;

  return (
    <div className="space-y-4">
      {/* ====================================================================
          CARD 1: Event Type (نوع واقعه)
         ==================================================================== */}
      <section className="bg-white rounded-2xl border border-[#E8EDF2] shadow-[0_2px_10px_rgba(15,23,42,0.04)] p-4 space-y-3.5">
        {/* Card Header Row */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <ShieldAlert className="w-5 h-5 text-[#00895A] shrink-0" />
            <h2 className="text-base font-bold text-slate-900 whitespace-nowrap">
              {t.eventTypeCardTitle}
            </h2>
            <span
              dir="ltr"
              className="rounded-full bg-[#E6F4EF] px-2.5 py-0.5 text-xs font-bold text-[#00895A] whitespace-nowrap tabular-nums"
            >
              {formatEventPillLabel(activeIndex)}
            </span>
          </div>

          <button
            type="button"
            onClick={handleAddEvent}
            className="min-h-[48px] px-3 rounded-xl bg-[#00895A] hover:bg-[#00764d] active:scale-[0.98] text-white text-xs font-bold flex items-center justify-center gap-1 shrink-0 whitespace-nowrap shadow-xs transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 shrink-0 stroke-[2.5]" />
            <span>{t.addEvent}</span>
          </button>
        </div>

        {/* Multi-event Horizontal Pill Switcher (shown when > 1 event exists) */}
        {events.length > 1 && (
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
            {events.map((ev, idx) => {
              const isSelected = ev.id === activeEvent.id;
              return (
                <div
                  key={ev.id}
                  className={`flex items-center rounded-xl border shrink-0 transition-colors ${
                    isSelected
                      ? 'bg-[#E6F4EF] border-[#00895A] text-[#00895A]'
                      : 'bg-[#F8FAFC] border-[#E8EDF2] text-slate-600'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveEventId(ev.id)}
                    dir="ltr"
                    className="min-h-[48px] ps-3 pe-1.5 text-xs font-bold whitespace-nowrap tabular-nums cursor-pointer"
                  >
                    {formatEventPillLabel(idx)}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteEvent(ev.id)}
                    aria-label={`${t.delete} ${formatEventPillLabel(idx)}`}
                    className="min-h-[48px] min-w-[36px] flex items-center justify-center rounded-e-xl text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* 2x2 Selectable Event Type Grid */}
        <div role="radiogroup" aria-label={t.eventTypeCardTitle} className="grid grid-cols-2 gap-2.5">
          {EVENT_TYPE_OPTIONS.map(({ id, Icon }) => {
            const isSelected = activeEvent.type === id;
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => updateActiveEvent({ type: id })}
                className={`rounded-xl p-3.5 min-h-[88px] flex flex-col justify-between gap-3 text-start transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#E6F4EF] border-[1.5px] border-[#00895A]'
                    : 'bg-white border border-[#E8EDF2] hover:border-slate-300'
                }`}
              >
                {/* Top row: Icon square (start) + Double-ring radio (end) */}
                <div className="w-full flex items-center justify-between gap-2">
                  <span
                    className={`w-9 h-9 rounded-lg border bg-white flex items-center justify-center shrink-0 transition-colors ${
                      isSelected
                        ? 'border-[#00895A]/30 text-[#00895A]'
                        : 'border-[#E8EDF2] text-slate-500'
                    }`}
                  >
                    <Icon className="w-[18px] h-[18px]" />
                  </span>

                  <span
                    aria-hidden="true"
                    className={`w-5 h-5 rounded-full border-2 bg-white flex items-center justify-center shrink-0 transition-colors ${
                      isSelected ? 'border-[#00895A]' : 'border-[#CBD5E1]'
                    }`}
                  >
                    {isSelected && <span className="w-2.5 h-2.5 rounded-full bg-[#00895A]" />}
                  </span>
                </div>

                {/* Bottom row: Bold label */}
                <span
                  className={`text-sm font-bold leading-snug ${
                    isSelected ? 'text-[#00895A]' : 'text-slate-800'
                  }`}
                >
                  {t.eventTypes[id]}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* ====================================================================
          CARD 2: Event Specifications & 1-to-5 Importance Scale
         ==================================================================== */}
      <section className="bg-white rounded-2xl border border-[#E8EDF2] shadow-[0_2px_10px_rgba(15,23,42,0.04)] p-4 space-y-3.5">
        {/* Row 1: Time Box (col-span-5) + Follow-up Status Box (col-span-7) */}
        <div className="grid grid-cols-12 gap-3">
          {/* Time Box (Soft Gray #EBEEF0) */}
          <div className="col-span-5 rounded-xl bg-[#EBEEF0] border border-transparent focus-within:bg-white focus-within:border-[#00895A] focus-within:ring-2 focus-within:ring-[#00895A]/15 px-3 py-2.5 transition-colors">
            <label
              htmlFor="event-time-input"
              className="block text-xs font-semibold text-slate-600 mb-1"
            >
              {t.eventTimeLabel}
            </label>
            <div className="flex items-center justify-between gap-1.5 min-h-[30px]">
              <input
                id="event-time-input"
                type="text"
                inputMode="numeric"
                value={formatDigits(activeEvent.time, lang)}
                onChange={(e) => {
                  const normalized = toLatinDigits(e.target.value)
                    .replace(/[^\d:]/g, '')
                    .slice(0, 5);
                  updateActiveEvent({ time: normalized });
                }}
                placeholder="09:15"
                className="w-full min-w-0 bg-transparent text-base font-bold text-slate-900 outline-none tabular-nums"
              />
              <Clock className="w-4 h-4 text-slate-500 shrink-0" />
            </div>
          </div>

          {/* Follow-up Status Box (White with #CBD5E1 border) */}
          <div className="col-span-7 rounded-xl bg-white border border-[#CBD5E1] focus-within:border-[#00895A] focus-within:ring-2 focus-within:ring-[#00895A]/15 px-3 py-2.5 transition-colors">
            <label
              htmlFor="event-status-select"
              className="block text-xs font-semibold text-slate-600 mb-1"
            >
              {t.eventStatusLabel}
            </label>
            <div className="flex items-center justify-between gap-1.5 min-h-[30px]">
              <select
                id="event-status-select"
                value={activeEvent.status}
                onChange={(e) =>
                  updateActiveEvent({ status: e.target.value as EventStatus })
                }
                className="w-full min-w-0 appearance-none bg-transparent text-base font-semibold text-slate-900 outline-none cursor-pointer"
              >
                {EVENT_STATUS_OPTIONS.map((statusKey) => (
                  <option key={statusKey} value={statusKey}>
                    {t.eventStatuses[statusKey]}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-slate-500 shrink-0 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Row 2: Full-width Location Box (Soft Gray #EBEEF0) */}
        <div className="rounded-xl bg-[#EBEEF0] border border-transparent focus-within:bg-white focus-within:border-[#00895A] focus-within:ring-2 focus-within:ring-[#00895A]/15 px-3.5 py-2.5 transition-colors">
          <label
            htmlFor="event-location-input"
            className="block text-xs font-semibold text-slate-600 mb-1"
          >
            {t.eventLocationLabel}
          </label>
          <div className="flex items-center justify-between gap-2 min-h-[30px]">
            <input
              id="event-location-input"
              type="text"
              value={displayedLocation}
              onChange={(e) =>
                updateActiveEvent({
                  location: e.target.value,
                  isCustom: true,
                })
              }
              placeholder={t.eventLocationPlaceholder}
              className="w-full min-w-0 bg-transparent text-base font-medium text-slate-900 placeholder:text-slate-400 outline-none"
            />
            <MapPin className="w-4 h-4 text-slate-500 shrink-0" />
          </div>
        </div>

        {/* Row 3: Interactive 1-to-5 Importance Step Scale */}
        <div className="pt-2.5 border-t border-[#E8EDF2]">
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-sm font-semibold text-slate-700">
              {t.eventImportanceLabel}
            </span>
            <span
              className={`text-xs font-bold tabular-nums whitespace-nowrap ${importanceTheme.text}`}
            >
              {importanceStatusText}
            </span>
          </div>

          {/* 5-Node Connected Horizontal Scale (1 -> 5 right-to-left in RTL, left-to-right in LTR) */}
          <div
            role="radiogroup"
            aria-label={t.eventImportanceLabel}
            className="flex items-center w-full py-1"
          >
            {IMPORTANCE_STEPS.map((level, index) => {
              const isReached = level <= activeEvent.importance;
              const isSelected = level === activeEvent.importance;
              const isLast = index === IMPORTANCE_STEPS.length - 1;
              const connectorActive = level < activeEvent.importance;

              return (
                <Fragment key={level}>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    aria-label={`${formatDigits(level, lang)} / ${formatDigits(5, lang)} - ${t.importanceLevels[level]}`}
                    onClick={() => updateActiveEvent({ importance: level })}
                    className="min-h-[48px] flex items-center justify-center shrink-0 focus-visible:outline-none cursor-pointer group"
                  >
                    <span
                      className={`w-10 h-10 rounded-full text-base font-bold flex items-center justify-center tabular-nums transition-all ${
                        isReached
                          ? `${importanceTheme.bg} text-white ${isSelected ? importanceTheme.ring : ''}`
                          : 'bg-[#E2E8F0] text-[#475569] group-hover:bg-slate-300'
                      }`}
                    >
                      {formatDigits(level, lang)}
                    </span>
                  </button>

                  {!isLast && (
                    <span
                      aria-hidden="true"
                      className={`flex-1 transition-colors ${
                        connectorActive
                          ? `border-t-2 ${importanceTheme.border}`
                          : 'border-t-2 border-dashed border-slate-300'
                      }`}
                    />
                  )}
                </Fragment>
              );
            })}
          </div>
        </div>
      </section>

      {/* ====================================================================
          CARD 3: Event / Accident Description (شرح حادثه یا واقعه)
         ==================================================================== */}
      <section className="bg-white rounded-2xl border border-[#E8EDF2] shadow-[0_2px_10px_rgba(15,23,42,0.04)] p-4">
        <div className="rounded-xl border-[1.5px] border-[#00895A] bg-white p-3.5 focus-within:ring-2 focus-within:ring-[#00895A]/15 transition-shadow">
          <div className="flex items-center justify-between gap-2 mb-2">
            <label
              htmlFor="event-description-textarea"
              className="text-sm font-bold text-[#00895A]"
            >
              {t.eventDescriptionLabel}
            </label>
            <FileText className="w-4 h-4 text-[#00895A] shrink-0" />
          </div>

          <textarea
            id="event-description-textarea"
            rows={4}
            value={displayedDescription}
            onChange={(e) =>
              updateActiveEvent({
                description: e.target.value,
                isCustom: true,
              })
            }
            placeholder={t.eventDescriptionPlaceholder}
            className="w-full min-w-0 bg-transparent text-base leading-relaxed text-slate-900 placeholder:text-slate-400 outline-none resize-y"
          />
        </div>
      </section>

      {/* ====================================================================
          CARD 4: Existing Photo Documentation Box (تصاویر مستندات واقعه)
         ==================================================================== */}
      <UploadBox
        lang={lang}
        title={t.incidentPhotosTitle}
        subtitle={t.incidentPhotosSubtitle}
        photos={activeEvent.photos}
        onChange={(nextPhotos) => updateActiveEvent({ photos: nextPhotos })}
      />
    </div>
  );
}
