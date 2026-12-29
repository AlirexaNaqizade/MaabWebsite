import { useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Camera, Plus, X } from 'lucide-react';
import { TRANSLATIONS } from '../data/i18n';
import type { Language, PhotoSlot } from '../types/security';
import { compressImageToDataUrl, formatDigits, getCurrentTimeHHMM } from '../utils/format';

interface UploadBoxProps {
  lang: Language;
  title: string;
  subtitle?: string;
  photos: (PhotoSlot | null)[];
  onChange: (nextPhotos: (PhotoSlot | null)[]) => void;
  maxSlots?: number;
  embedded?: boolean;
  headerContent?: ReactNode;
  disabled?: boolean;
  disabledHint?: string;
}

export function UploadBox({
  lang,
  title,
  subtitle,
  photos,
  onChange,
  maxSlots = 4,
  embedded = false,
  headerContent,
  disabled = false,
  disabledHint,
}: UploadBoxProps) {
  const t = TRANSLATIONS[lang];
  const fileInputRefs = useRef<Record<number, HTMLInputElement | null>>({});
  const [loadingIndex, setLoadingIndex] = useState<number | null>(null);

  const normalizedPhotos: (PhotoSlot | null)[] =
    photos.length >= 2 ? photos : [photos[0] ?? null, photos[1] ?? null];

  const handleFileChange = async (index: number, file: File | undefined) => {
    if (disabled || !file) return;
    setLoadingIndex(index);
    try {
      const dataUrl = await compressImageToDataUrl(file);
      const updated = [...normalizedPhotos];
      updated[index] = {
        id: `photo-${Date.now()}-${index}`,
        dataUrl,
        capturedAt: getCurrentTimeHHMM(),
      };
      onChange(updated);
    } catch {
      // Ignore unreadable file silently without breaking flow
    } finally {
      setLoadingIndex(null);
      const input = fileInputRefs.current[index];
      if (input) input.value = '';
    }
  };

  const handleRemove = (index: number) => {
    if (disabled) return;
    const updated = [...normalizedPhotos];
    updated[index] = null;
    onChange(updated);
  };

  const handleAddSlot = () => {
    if (disabled || normalizedPhotos.length >= maxSlots) return;
    onChange([...normalizedPhotos, null]);
  };

  const tileLabel = (idx: number) =>
    lang === 'fa'
      ? `${t.picPrefix} ${formatDigits(idx + 1, lang)}`
      : `${t.picPrefix}-${idx + 1}`;

  const containerClass = embedded
    ? 'rounded-xl border border-[#E8EDF2] bg-[#F8FAFC] p-3.5'
    : 'bg-white rounded-2xl border border-[#E8EDF2] shadow-[0_2px_10px_rgba(15,23,42,0.04)] p-4';

  return (
    <section className={containerClass}>
      <div className="flex items-start justify-between gap-2 mb-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900">{title}</h3>
          {subtitle && (
            <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{subtitle}</p>
          )}
        </div>

        {normalizedPhotos.length < maxSlots && (
          <button
            type="button"
            onClick={handleAddSlot}
            disabled={disabled}
            className={`min-h-[48px] px-2.5 rounded-xl border text-xs font-semibold flex items-center gap-1 shrink-0 transition-colors ${
              disabled
                ? 'border-[#E8EDF2] bg-[#EBEEF0] text-slate-400 cursor-not-allowed'
                : 'border-[#E8EDF2] bg-white hover:border-[#00895A] text-[#00895A] cursor-pointer'
            }`}
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>{t.addMorePhoto}</span>
          </button>
        )}
      </div>

      {headerContent && <div className="mb-3">{headerContent}</div>}

      {disabled && disabledHint && (
        <p className="mb-3 rounded-xl bg-[#F4F6F8] border border-[#E8EDF2] px-3 py-2 text-xs font-medium text-slate-600 leading-relaxed">
          {disabledHint}
        </p>
      )}

      <div className="grid grid-cols-2 gap-3">
        {normalizedPhotos.map((slot, index) => {
          const isLoading = loadingIndex === index;
          const label = tileLabel(index);

          return (
            <div key={index} className="min-w-0">
              <input
                ref={(el) => {
                  fileInputRefs.current[index] = el;
                }}
                type="file"
                accept="image/*"
                capture="environment"
                disabled={disabled}
                className="hidden"
                onChange={(e) => handleFileChange(index, e.target.files?.[0])}
              />

              {slot && !disabled ? (
                <div className="rounded-xl border border-[#00895A]/30 bg-white overflow-hidden">
                  <div className="h-24 w-full bg-slate-100 overflow-hidden">
                    <img
                      src={slot.dataUrl}
                      alt={label}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-1 px-2 border-t border-[#E8EDF2] bg-white">
                    <div className="min-w-0 py-1.5">
                      <div className="text-xs font-semibold text-slate-800">{label}</div>
                      <div className="text-[11px] text-slate-500 tabular-nums">
                        {formatDigits(slot.capturedAt, lang)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemove(index)}
                      aria-label={`${t.removePhoto} ${label}`}
                      className="min-h-[48px] min-w-[44px] flex items-center justify-center text-rose-600 hover:bg-rose-50 rounded-lg transition-colors shrink-0 cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    if (!disabled) fileInputRefs.current[index]?.click();
                  }}
                  disabled={disabled || isLoading}
                  className={`w-full min-h-[120px] rounded-xl border border-dashed p-3 flex flex-col items-center justify-center gap-2 transition-all ${
                    disabled
                      ? 'border-[#CBD5E1] bg-[#F4F6F8] opacity-60 cursor-not-allowed'
                      : 'border-[#CBD5E1] bg-white hover:border-[#00895A] hover:bg-[#E6F4EF]/40 active:scale-[0.99] cursor-pointer'
                  }`}
                >
                  <span
                    className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      disabled ? 'bg-[#EBEEF0] text-slate-400' : 'bg-[#E6F4EF] text-[#00895A]'
                    }`}
                  >
                    <Camera className="w-5 h-5" />
                  </span>
                  <div className="text-center">
                    <div className={`text-xs font-bold ${disabled ? 'text-slate-500' : 'text-slate-800'}`}>
                      {label}
                    </div>
                    <div
                      className={`text-[11px] font-medium mt-0.5 ${
                        disabled ? 'text-slate-400' : 'text-[#00895A]'
                      }`}
                    >
                      {isLoading ? '...' : t.capturePhoto}
                    </div>
                  </div>
                </button>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
