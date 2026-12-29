import { useMemo, useState } from 'react';
import {
  Building2,
  Camera,
  Clock,
  IdCard,
  LogIn,
  LogOut,
  Minus,
  Pencil,
  Plus,
  Search,
  Trash2,
  User,
  Users,
  X,
} from 'lucide-react';
import { TRANSLATIONS } from '../data/i18n';
import type {
  Language,
  PersonnelCategory,
  PersonnelEntry,
  PersonnelFilter,
  PhotoSlot,
} from '../types/security';
import { formatDigits, getCurrentTimeHHMM, toLatinDigits } from '../utils/format';
import { UploadBox } from './UploadBox';
import { createGroupPersonnelEntries } from '../utils/personnel';

interface Step2PersonnelProps {
  lang: Language;
  personnel: PersonnelEntry[];
  onChange: (next: PersonnelEntry[]) => void;
}

const CATEGORIES: PersonnelCategory[] = ['contractor', 'contractor_representative', 'supervisor', 'guest', 'visitor'];
const FILTERS: PersonnelFilter[] = ['all', ...CATEGORIES];
const MIN_GROUP_COUNT = 2;
const MAX_GROUP_COUNT = 100;

interface PersonFormState {
  fullName: string;
  category: PersonnelCategory;
  nationalIdOrPass: string;
  companyOrRole: string;
  hostOrPurpose: string;
  entryTime: string;
  photos: (PhotoSlot | null)[];
}

function createEmptyForm(): PersonFormState {
  return {
    fullName: '',
    category: 'contractor',
    nationalIdOrPass: '',
    companyOrRole: '',
    hostOrPurpose: '',
    entryTime: getCurrentTimeHHMM(),
    photos: [null, null],
  };
}

export function Step2Personnel({ lang, personnel, onChange }: Step2PersonnelProps) {
  const t = TRANSLATIONS[lang];

  const [activeFilter, setActiveFilter] = useState<PersonnelFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<PersonFormState>(createEmptyForm);
  const [entryMode, setEntryMode] = useState<'single' | 'group'>('single');
  const [groupCount, setGroupCount] = useState(MIN_GROUP_COUNT);
  const [groupNames, setGroupNames] = useState<string[]>([]);
  const isGroupEntry = !editingId && entryMode === 'group';
  const [formError, setFormError] = useState<string | null>(null);
  const [isTimeFocused, setIsTimeFocused] = useState(false);

  const getDisplayText = (entry: PersonnelEntry) => {
    const useEn = lang === 'en' && !entry.isCustom;
    return {
      fullName: useEn && entry.fullNameEn ? entry.fullNameEn : entry.fullName,
      companyOrRole:
        useEn && entry.companyOrRoleEn ? entry.companyOrRoleEn : entry.companyOrRole,
      hostOrPurpose:
        useEn && entry.hostOrPurposeEn ? entry.hostOrPurposeEn : entry.hostOrPurpose,
    };
  };

  const currentlyInsideCount = useMemo(
    () => personnel.filter((p) => p.exitTime === null).length,
    [personnel]
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<PersonnelFilter, number> = {
      all: personnel.length,
      contractor: 0,
      contractor_representative: 0,
      supervisor: 0,
      guest: 0,
      visitor: 0,
    };
    for (const p of personnel) {
      counts[p.category] += 1;
    }
    return counts;
  }, [personnel]);

  const filteredPersonnel = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = personnel.filter((entry) => {
      if (activeFilter !== 'all' && entry.category !== activeFilter) {
        return false;
      }
      if (!q) return true;
      const d = getDisplayText(entry);
      return (
        d.fullName.toLowerCase().includes(q) ||
        d.companyOrRole.toLowerCase().includes(q) ||
        d.hostOrPurpose.toLowerCase().includes(q) ||
        entry.nationalIdOrPass.toLowerCase().includes(q)
      );
    });

    // Keep currently inside personnel on top
    return [...list].sort((a, b) => {
      const aInside = a.exitTime === null ? 0 : 1;
      const bInside = b.exitTime === null ? 0 : 1;
      return aInside - bInside;
    });
  }, [personnel, activeFilter, searchQuery, lang]);

  const openAddModal = () => {
    setEditingId(null);
    setForm(createEmptyForm());
    setEntryMode('single');
    setGroupCount(MIN_GROUP_COUNT);
    setGroupNames([]);
    setFormError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (entry: PersonnelEntry) => {
    const d = getDisplayText(entry);
    setEditingId(entry.id);
    setEntryMode('single');
    setForm({
      fullName: d.fullName,
      category: entry.category,
      nationalIdOrPass: entry.nationalIdOrPass,
      companyOrRole: d.companyOrRole,
      hostOrPurpose: d.hostOrPurpose,
      entryTime: entry.entryTime,
      photos:
        entry.photos && entry.photos.length >= 2
          ? entry.photos
          : [entry.photos?.[0] ?? null, entry.photos?.[1] ?? null],
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setFormError(null);
  };

  const handleSavePerson = (e: React.FormEvent) => {
    e.preventDefault();
    const normalizedEntryTime =
      toLatinDigits(form.entryTime).trim() || getCurrentTimeHHMM();

    if (isGroupEntry) {
      const names = Array.from({ length: groupCount }, (_, index) => groupNames[index] ?? '');
      const batchId = crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const newEntries = createGroupPersonnelEntries(
        names,
        {
          category: form.category,
          companyOrRole: form.companyOrRole.trim(),
          hostOrPurpose: form.hostOrPurpose.trim(),
          entryTime: normalizedEntryTime,
        },
        batchId,
      );
      if (!newEntries) {
        setFormError(t.groupRequiredNamesError);
        return;
      }
      onChange([...newEntries, ...personnel]);
      setActiveFilter(form.category);
      setSearchQuery('');
      closeModal();
      return;
    }

    const trimmedName = form.fullName.trim();
    if (!trimmedName) {
      setFormError(t.requiredNameError);
      return;
    }

    if (editingId) {
      const updated = personnel.map((item) =>
        item.id === editingId
          ? {
              ...item,
              fullName: trimmedName,
              category: form.category,
              nationalIdOrPass: form.nationalIdOrPass.trim(),
              companyOrRole: form.companyOrRole.trim(),
              hostOrPurpose: form.hostOrPurpose.trim(),
              entryTime: normalizedEntryTime,
              photos: form.photos,
              isCustom: true,
            }
          : item
      );
      onChange(updated);
    } else {
      const newEntry: PersonnelEntry = {
        id: `p-${Date.now()}`,
        fullName: trimmedName,
        category: form.category,
        nationalIdOrPass: form.nationalIdOrPass.trim(),
        companyOrRole: form.companyOrRole.trim(),
        hostOrPurpose: form.hostOrPurpose.trim(),
        entryTime: normalizedEntryTime,
        exitTime: null,
        photos: form.photos,
        isCustom: true,
      };
      onChange([newEntry, ...personnel]);
    }

    closeModal();
  };

  const handleToggleExit = (id: string) => {
    const now = getCurrentTimeHHMM();
    onChange(
      personnel.map((item) =>
        item.id === id
          ? {
              ...item,
              exitTime: item.exitTime === null ? now : null,
            }
          : item
      )
    );
  };

  const handleDelete = (id: string) => {
    onChange(personnel.filter((item) => item.id !== id));
  };

  return (
    <div className="space-y-4">
      {/* Top Live Summary Card + Add New Entry Button */}
      <section className="bg-white rounded-2xl border border-[#E8EDF2] shadow-[0_2px_10px_rgba(15,23,42,0.04)] p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900">{t.step2Title}</h2>
        </div>

        {/* Live Inside Summary Badge (#E6F4EF / #00895A) */}
        <div className="rounded-xl bg-[#E6F4EF] border border-[#00895A]/20 px-3.5 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-white text-[#00895A] flex items-center justify-center shrink-0 shadow-xs">
              <Users className="w-5 h-5" />
            </span>
            <span className="text-sm font-semibold text-[#00895A] leading-snug">
              {t.currentlyInsideLabel}
            </span>
          </div>

          <div className="flex items-baseline gap-1 shrink-0 tabular-nums">
            <span className="text-2xl font-bold text-[#00895A]">
              {formatDigits(currentlyInsideCount, lang)}
            </span>
            <span className="text-xs font-semibold text-[#00895A]">{t.personUnit}</span>
          </div>
        </div>

        {/* + Log New Entry Emerald Button */}
        <button
          type="button"
          onClick={openAddModal}
          className="w-full min-h-[48px] h-[50px] rounded-xl bg-[#00895A] hover:bg-[#00764d] active:scale-[0.98] text-white font-semibold text-base flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer"
        >
          <Plus className="w-5 h-5 shrink-0 stroke-[2.5]" />
          <span>{t.addNewEntry}</span>
        </button>
      </section>

      {/* Category Filter Pills & Quick Search */}
      <section className="space-y-2.5">
        <div
          role="tablist"
          aria-label={t.categoryLabel}
          className="flex flex-wrap items-center gap-2 pb-0.5"
        >
          {FILTERS.map((filter) => {
            const active = activeFilter === filter;
            const label = filter === 'all' ? t.filterAll : t.categories[filter];
            const count = categoryCounts[filter];
            return (
              <button
                key={filter}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveFilter(filter)}
                className={`min-h-[48px] px-3.5 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-all cursor-pointer tabular-nums ${
                  active
                    ? 'bg-[#00895A] text-white shadow-xs'
                    : 'bg-white border border-[#E8EDF2] text-slate-700 hover:border-[#00895A]/40'
                }`}
              >
                <span>{label}</span>
                <span
                  className={`text-xs px-1.5 py-0.5 rounded-md ${
                    active ? 'bg-white/20 text-white' : 'bg-[#EBEEF0] text-slate-600'
                  }`}
                >
                  {formatDigits(count, lang)}
                </span>
              </button>
            );
          })}
        </div>

        {/* Clean Flex Search Box (Zero absolute positioning) */}
        <div className="flex items-center justify-between gap-2 rounded-xl bg-white border border-[#CBD5E1] focus-within:border-[#00895A] focus-within:ring-2 focus-within:ring-[#00895A]/15 px-3.5 min-h-[48px] transition-colors">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            aria-label={t.searchPlaceholder}
            className="w-full min-w-0 bg-transparent text-base text-slate-900 placeholder:text-slate-400 outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label={t.cancel}
              className="min-h-[40px] min-w-[40px] flex items-center justify-center text-slate-400 hover:text-slate-700 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </section>

      {/* Personnel Cards List (2-row compact cards, zero truncated Persian labels) */}
      <section className="space-y-3">
        {filteredPersonnel.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#E8EDF2] p-6 text-center space-y-1.5">
            <p className="text-sm font-bold text-slate-800">{t.noPersonnelMatch}</p>
            <p className="text-xs text-slate-500">{t.noPersonnelHint}</p>
          </div>
        ) : (
          filteredPersonnel.map((entry) => {
            const isInside = entry.exitTime === null;
            const d = getDisplayText(entry);
            const attachedPhotos = (entry.photos ?? []).filter(Boolean).length;

            return (
              <article
                key={entry.id}
                className="bg-white rounded-2xl border border-[#E8EDF2] shadow-[0_2px_10px_rgba(15,23,42,0.04)] p-4 space-y-3"
              >
                {/* Row 1: Name + Category + Live Status */}
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <h3 className="text-[15px] font-bold text-slate-900 leading-snug">
                      {d.fullName}
                    </h3>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600">
                      <span className="font-semibold text-[#00895A]">
                        {t.categories[entry.category]}
                      </span>
                      {d.companyOrRole && (
                        <>
                          <span aria-hidden="true" className="text-slate-300">
                            ·
                          </span>
                          <span>{d.companyOrRole}</span>
                        </>
                      )}
                    </div>
                  </div>

                  <span
                    className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-bold whitespace-nowrap ${
                      isInside
                        ? 'bg-[#E6F4EF] text-[#00895A]'
                        : 'bg-[#EBEEF0] text-slate-600'
                    }`}
                  >
                    {isInside ? t.statusInside : t.statusExited}
                  </span>
                </div>

                {/* Row 2: Compact 2-column Metadata Grid */}
                <div className="rounded-xl bg-[#F8FAFC] border border-[#E8EDF2] p-3 grid grid-cols-2 gap-x-3 gap-y-2 text-xs">
                  <div className="min-w-0">
                    <span className="text-slate-500 block">{t.passIdLabel}</span>
                    <span className="font-semibold text-slate-800 tabular-nums block mt-0.5 break-words">
                      {entry.nationalIdOrPass
                        ? formatDigits(entry.nationalIdOrPass, lang)
                        : '—'}
                    </span>
                  </div>

                  <div className="min-w-0">
                    <span className="text-slate-500 block">
                      {t.entryTimeLabel} / {t.exitTimeLabel}
                    </span>
                    <span className="font-semibold text-slate-800 tabular-nums block mt-0.5">
                      {formatDigits(entry.entryTime, lang)}
                      {entry.exitTime ? ` ← ${formatDigits(entry.exitTime, lang)}` : ''}
                    </span>
                  </div>

                  {d.hostOrPurpose && (
                    <div className="col-span-2 min-w-0 pt-1 border-t border-[#E8EDF2]">
                      <span className="text-slate-500">{t.hostPurposeLabel}: </span>
                      <span className="font-medium text-slate-800">{d.hostOrPurpose}</span>
                    </div>
                  )}

                  {attachedPhotos > 0 && (
                    <div className="col-span-2 flex items-center gap-1.5 text-[#00895A] font-medium pt-0.5">
                      <Camera className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {formatDigits(attachedPhotos, lang)} {t.picPrefix}
                      </span>
                    </div>
                  )}
                </div>

                {/* Action Controls Row (all >= 48px) */}
                <div className="flex items-center gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={() => handleToggleExit(entry.id)}
                    className={`flex-1 min-h-[48px] px-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      isInside
                        ? 'bg-[#E6F4EF] border border-[#00895A]/30 text-[#00895A] hover:bg-[#d8eee6]'
                        : 'bg-[#EBEEF0] text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {isInside ? (
                      <>
                        <LogOut className="w-4 h-4 shrink-0" />
                        <span>{t.markExit}</span>
                      </>
                    ) : (
                      <>
                        <LogIn className="w-4 h-4 shrink-0" />
                        <span>{t.undoExit}</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => openEditModal(entry)}
                    className="min-h-[48px] px-3.5 rounded-xl bg-white border border-[#CBD5E1] hover:border-[#00895A] text-slate-700 text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0"
                  >
                    <Pencil className="w-4 h-4 shrink-0" />
                    <span>{t.edit}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(entry.id)}
                    aria-label={`${t.delete} ${d.fullName}`}
                    className="min-h-[48px] min-w-[48px] rounded-xl bg-white border border-[#CBD5E1] hover:border-rose-300 hover:bg-rose-50 text-rose-600 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4 shrink-0" />
                  </button>
                </div>
              </article>
            );
          })
        )}
      </section>

      {/* Clean Mobile Modal for Adding / Editing a Person */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/45 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="person-modal-title"
        >
          <div className="w-full max-w-[430px] max-h-[92vh] bg-white rounded-t-3xl shadow-2xl flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between gap-2 px-4 py-3.5 border-b border-[#E8EDF2]">
              <h3 id="person-modal-title" className="text-base font-bold text-slate-900">
                {editingId ? t.editPersonModalTitle : t.addPersonModalTitle}
              </h3>
              <button
                type="button"
                onClick={closeModal}
                aria-label={t.cancel}
                className="min-h-[48px] min-w-[48px] rounded-xl bg-[#F4F6F8] hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Form Body */}
            <form onSubmit={handleSavePerson} className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
              {!editingId && (
                <fieldset className="space-y-2">
                  <legend className="text-sm font-semibold text-slate-800">{t.entryModeLabel}</legend>
                  <div className="grid grid-cols-2 gap-2">
                    {(['single', 'group'] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        aria-pressed={entryMode === mode}
                        onClick={() => {
                          setEntryMode(mode);
                          setFormError(null);
                        }}
                        className={`min-h-[48px] rounded-xl border px-3 text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors ${entryMode === mode ? 'bg-[#E6F4EF] border-[#00895A] text-[#00895A]' : 'bg-white border-[#CBD5E1] text-slate-700'}`}
                      >
                        {mode === 'single' ? <User className="w-4 h-4" /> : <Users className="w-4 h-4" />}
                        {mode === 'single' ? t.singleEntryMode : t.groupEntryMode}
                      </button>
                    ))}
                  </div>
                </fieldset>
              )}

              {isGroupEntry ? (
                <section className="space-y-3">
                  <div className="rounded-xl border border-[#E8EDF2] bg-[#F4F6F8] p-3 flex flex-wrap items-center justify-between gap-2">
                    <span id="personnel-count-label" className="text-sm font-semibold text-slate-800">
                      {t.personnelCountLabel}
                    </span>
                    <div className="flex items-center gap-2" role="group" aria-labelledby="personnel-count-label">
                      <button type="button" aria-label={t.decreasePersonnelCount} disabled={groupCount <= MIN_GROUP_COUNT}
                        onClick={() => { setGroupCount((count) => Math.max(MIN_GROUP_COUNT, count - 1)); setFormError(null); }}
                        className="w-11 h-11 flex items-center justify-center rounded-xl border border-[#CBD5E1] bg-white text-slate-700 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed">
                        <Minus className="w-5 h-5" />
                      </button>
                      <output aria-live="polite" className="min-w-[36px] text-center text-lg font-bold tabular-nums text-slate-900">
                        {formatDigits(groupCount, lang)}
                      </output>
                      <button type="button" aria-label={t.increasePersonnelCount} disabled={groupCount >= MAX_GROUP_COUNT}
                        onClick={() => { setGroupCount((count) => Math.min(MAX_GROUP_COUNT, count + 1)); setFormError(null); }}
                        className="w-11 h-11 flex items-center justify-center rounded-xl border border-[#00895A]/30 bg-[#E6F4EF] text-[#00895A] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed">
                        <Plus className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                  {Array.from({ length: groupCount }, (_, index) => (
                    <div key={index}>
                      <label htmlFor={`group-person-${index}`} className="block text-sm font-semibold text-slate-800 mb-1.5">
                        {t.groupNameLabel.replace('{number}', formatDigits(index + 1, lang))}
                      </label>
                      <div className="flex items-center gap-2 rounded-xl bg-white border border-[#CBD5E1] px-3.5 min-h-[48px] focus-within:border-[#00895A] focus-within:ring-2 focus-within:ring-[#00895A]/15">
                        <User className="w-4 h-4 text-slate-400 shrink-0" />
                        <input
                          id={`group-person-${index}`}
                          type="text"
                          required
                          aria-invalid={Boolean(formError && !(groupNames[index] ?? '').trim())}
                          value={groupNames[index] ?? ''}
                          onChange={(e) => {
                            const name = e.target.value;
                            setGroupNames((prev) => Array.from({ length: Math.max(prev.length, index + 1) }, (_, i) => i === index ? name : prev[i] ?? ''));
                            setFormError(null);
                          }}
                          placeholder={t.fullNamePlaceholder}
                          className="w-full min-w-0 bg-transparent text-base text-slate-900 placeholder:text-slate-400 outline-none"
                        />
                      </div>
                    </div>
                  ))}
                  {formError && <p role="alert" className="text-xs font-medium text-rose-600">{formError}</p>}
                  <p className="text-xs leading-relaxed text-slate-500">{t.groupSharedDetails}</p>
                </section>
              ) : (
                <div>
                  <label
                    htmlFor="person-fullname"
                    className="block text-sm font-semibold text-slate-800 mb-1.5"
                  >
                    {t.fullNameLabel}
                  </label>
                  <div
                    className={`flex items-center justify-between gap-2 rounded-xl bg-white border px-3.5 min-h-[48px] transition-colors ${
                      formError
                        ? 'border-rose-500 ring-2 ring-rose-500/15'
                        : 'border-[#CBD5E1] focus-within:border-[#00895A] focus-within:ring-2 focus-within:ring-[#00895A]/15'
                    }`}
                  >
                    <User className="w-4 h-4 text-slate-400 shrink-0" />
                    <input
                      id="person-fullname"
                      type="text"
                      value={form.fullName}
                      onChange={(e) => {
                        setForm({ ...form, fullName: e.target.value });
                        if (formError) setFormError(null);
                      }}
                      placeholder={t.fullNamePlaceholder}
                      className="w-full min-w-0 bg-transparent text-base text-slate-900 placeholder:text-slate-400 outline-none"
                    />
                  </div>
                  {formError && (
                    <p className="text-xs font-medium text-rose-600 mt-1.5">{formError}</p>
                  )}
                </div>
              )}

              {/* Category Selector */}
              <div>
                <span className="block text-sm font-semibold text-slate-800 mb-1.5">
                  {t.categoryLabel}
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {CATEGORIES.map((cat) => {
                    const selected = form.category === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setForm({ ...form, category: cat })}
                        className={`min-h-[48px] rounded-xl border px-3 text-sm font-semibold flex items-center justify-center transition-all cursor-pointer ${
                          selected
                            ? 'bg-[#E6F4EF] border-[#00895A] text-[#00895A]'
                            : 'bg-white border-[#CBD5E1] text-slate-700 hover:border-slate-400'
                        }`}
                      >
                        {t.categories[cat]}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* National ID / Pass Number (individual entry only) */}
              {!isGroupEntry && (
                <div>
                  <label
                    htmlFor="person-id"
                    className="block text-sm font-semibold text-slate-800 mb-1.5"
                  >
                    {t.nationalIdLabel}
                  </label>
                  <div className="flex items-center justify-between gap-2 rounded-xl bg-white border border-[#CBD5E1] focus-within:border-[#00895A] focus-within:ring-2 focus-within:ring-[#00895A]/15 px-3.5 min-h-[48px] transition-colors">
                    <IdCard className="w-4 h-4 text-slate-400 shrink-0" />
                    <input
                      id="person-id"
                      type="text"
                      value={form.nationalIdOrPass}
                      onChange={(e) => setForm({ ...form, nationalIdOrPass: e.target.value })}
                      placeholder={t.nationalIdPlaceholder}
                      className="w-full min-w-0 bg-transparent text-base text-slate-900 placeholder:text-slate-400 outline-none tabular-nums"
                    />
                  </div>
                </div>
              )}

              {/* Company or Role */}
              <div>
                <label
                  htmlFor="person-company"
                  className="block text-sm font-semibold text-slate-800 mb-1.5"
                >
                  {t.companyRoleLabel}
                </label>
                <div className="flex items-center justify-between gap-2 rounded-xl bg-white border border-[#CBD5E1] focus-within:border-[#00895A] focus-within:ring-2 focus-within:ring-[#00895A]/15 px-3.5 min-h-[48px] transition-colors">
                  <Building2 className="w-4 h-4 text-slate-400 shrink-0" />
                  <input
                    id="person-company"
                    type="text"
                    value={form.companyOrRole}
                    onChange={(e) => setForm({ ...form, companyOrRole: e.target.value })}
                    placeholder={t.companyPlaceholder}
                    className="w-full min-w-0 bg-transparent text-base text-slate-900 placeholder:text-slate-400 outline-none"
                  />
                </div>
              </div>

              {/* Host / Purpose of Visit */}
              <div>
                <label
                  htmlFor="person-host"
                  className="block text-sm font-semibold text-slate-800 mb-1.5"
                >
                  {t.hostPurposeLabel}
                </label>
                <div className="flex items-center justify-between gap-2 rounded-xl bg-white border border-[#CBD5E1] focus-within:border-[#00895A] focus-within:ring-2 focus-within:ring-[#00895A]/15 px-3.5 min-h-[48px] transition-colors">
                  <input
                    id="person-host"
                    type="text"
                    value={form.hostOrPurpose}
                    onChange={(e) => setForm({ ...form, hostOrPurpose: e.target.value })}
                    placeholder={t.hostPlaceholder}
                    className="w-full min-w-0 bg-transparent text-base text-slate-900 placeholder:text-slate-400 outline-none"
                  />
                </div>
              </div>

              {/* Auto-filled Entry Time (Soft Gray editable box) */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label
                    htmlFor="person-entry-time"
                    className="text-sm font-semibold text-slate-800"
                  >
                    {t.entryTimeLabel}
                  </label>
                  <span className="text-xs text-slate-500">
                    {t.autoFilled} · {t.tapToEdit}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div
                    className={`flex-1 min-w-0 flex items-center justify-between gap-2 rounded-xl px-3.5 min-h-[48px] border transition-colors ${
                      isTimeFocused
                        ? 'bg-white border-[#00895A] ring-2 ring-[#00895A]/15'
                        : 'bg-[#EBEEF0] border-transparent'
                    }`}
                  >
                    <Clock className="w-4 h-4 text-[#00895A] shrink-0" />
                    <input
                      id="person-entry-time"
                      type="text"
                      inputMode="numeric"
                      value={formatDigits(form.entryTime, lang)}
                      onFocus={() => setIsTimeFocused(true)}
                      onBlur={() => setIsTimeFocused(false)}
                      onChange={(e) => {
                        const normalized = toLatinDigits(e.target.value)
                          .replace(/[^\d:]/g, '')
                          .slice(0, 5);
                        setForm({ ...form, entryTime: normalized });
                      }}
                      className="w-full min-w-0 bg-transparent text-base font-semibold text-slate-900 outline-none tabular-nums"
                    />
                    <Pencil className="w-4 h-4 text-slate-400 shrink-0" />
                  </div>

                  <button
                    type="button"
                    onClick={() => setForm({ ...form, entryTime: getCurrentTimeHHMM() })}
                    className="min-h-[48px] px-3.5 rounded-xl bg-[#E6F4EF] border border-[#00895A]/30 text-[#00895A] text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {t.setNow}
                  </button>
                </div>
              </div>

              {/* Optional ID / Permit Photo UploadBox */}
              {!isGroupEntry && <UploadBox
                lang={lang}
                title={t.idPhotosTitle}
                subtitle={t.idPhotosSubtitle}
                photos={form.photos}
                onChange={(nextPhotos) => setForm({ ...form, photos: nextPhotos })}
                maxSlots={2}
                embedded
              />}

              {/* Submit / Cancel Bar */}
              <div className="flex items-center gap-2.5 pt-2 pb-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="h-[52px] min-h-[48px] px-4 rounded-xl bg-white border border-[#CBD5E1] text-slate-700 font-semibold text-base cursor-pointer shrink-0"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className="flex-1 h-[52px] min-h-[48px] px-5 rounded-xl bg-[#00895A] hover:bg-[#00764d] active:scale-[0.98] text-white font-semibold text-base shadow-xs cursor-pointer transition-all"
                >
                  {editingId ? t.updateEntry : isGroupEntry ? t.saveGroupEntry.replace('{count}', formatDigits(groupCount, lang)) : t.saveEntry}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
