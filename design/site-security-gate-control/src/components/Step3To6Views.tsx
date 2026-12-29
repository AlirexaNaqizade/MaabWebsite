import { useRef, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Clock,
  FileDown,
  LogIn,
  LogOut,
  MapPin,
  Package,
  Pencil,
  Plus,
  RotateCcw,
  ShieldAlert,
  Trash2,
  Truck,
} from 'lucide-react';
import { TRANSLATIONS } from '../data/i18n';
import type {
  EquipmentEntry,
  HandoverFinalState,
  Language,
  PhotoSlot,
  SecurityGateState,
  VehicleEntry,
} from '../types/security';
import { downloadShiftReportHtml } from '../utils/exportHtmlReport';
import { formatDigits, getCurrentTimeHHMM } from '../utils/format';
import { getImportanceTheme } from './Step5SpecialEvents';
import { UploadBox } from './UploadBox';

/* ============================================================================
 * STEP 3 — MACHINERY & VEHICLES
 * ========================================================================== */
interface Step3Props {
  lang: Language;
  vehicles: VehicleEntry[];
  onChangeVehicles: (next: VehicleEntry[]) => void;
}

export function Step3Machinery({
  lang,
  vehicles,
  onChangeVehicles,
}: Step3Props) {
  const t = TRANSLATIONS[lang];
  const formSectionRef = useRef<HTMLElement | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [vehicleType, setVehicleType] = useState('');
  const [plateNumber, setPlateNumber] = useState('');
  const [driverName, setDriverName] = useState('');
  const [cargoOrPurpose, setCargoOrPurpose] = useState('');
  const [photos, setPhotos] = useState<(PhotoSlot | null)[]>([null, null]);

  const insideCount = vehicles.filter((v) => v.exitTime === null).length;

  const resetForm = () => {
    setEditingId(null);
    setVehicleType('');
    setPlateNumber('');
    setDriverName('');
    setCargoOrPurpose('');
    setPhotos([null, null]);
    setShowForm(false);
  };

  const handleToggleAddForm = () => {
    if (showForm && editingId === null) {
      resetForm();
      return;
    }
    setEditingId(null);
    setVehicleType('');
    setPlateNumber('');
    setDriverName('');
    setCargoOrPurpose('');
    setPhotos([null, null]);
    setShowForm(true);
  };

  const handleStartEdit = (v: VehicleEntry) => {
    const useEn = lang === 'en' && !v.isCustom;
    setEditingId(v.id);
    setVehicleType(useEn && v.vehicleTypeEn ? v.vehicleTypeEn : v.vehicleType);
    setPlateNumber(v.plateNumber);
    setDriverName(useEn && v.driverNameEn ? v.driverNameEn : v.driverName);
    setCargoOrPurpose(useEn && v.cargoOrPurposeEn ? v.cargoOrPurposeEn : v.cargoOrPurpose);
    setPhotos(
      Array.isArray(v.photos) && v.photos.length >= 2
        ? [...v.photos]
        : [v.photos?.[0] ?? null, v.photos?.[1] ?? null]
    );
    setShowForm(true);
    formSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vehicleType.trim() && !plateNumber.trim()) return;

    const cleanType = vehicleType.trim() || (lang === 'fa' ? 'خودرو کارگاهی' : 'Site Vehicle');
    const cleanPlate = plateNumber.trim() || '—';
    const cleanDriver = driverName.trim();
    const cleanCargo = cargoOrPurpose.trim();

    if (editingId) {
      onChangeVehicles(
        vehicles.map((item) =>
          item.id === editingId
            ? {
                ...item,
                vehicleType: cleanType,
                plateNumber: cleanPlate,
                driverName: cleanDriver,
                cargoOrPurpose: cleanCargo,
                photos,
                isCustom: true,
              }
            : item
        )
      );
    } else {
      const entry: VehicleEntry = {
        id: `v-${Date.now()}`,
        vehicleType: cleanType,
        plateNumber: cleanPlate,
        driverName: cleanDriver,
        cargoOrPurpose: cleanCargo,
        entryTime: getCurrentTimeHHMM(),
        exitTime: null,
        photos,
        isCustom: true,
      };
      onChangeVehicles([entry, ...vehicles]);
    }

    resetForm();
  };

  const handleDeleteVehicle = (id: string) => {
    onChangeVehicles(vehicles.filter((item) => item.id !== id));
    if (editingId === id) {
      resetForm();
    }
  };

  return (
    <div className="space-y-4">
      <section
        ref={formSectionRef}
        className="bg-white rounded-2xl border border-[#E8EDF2] shadow-[0_2px_10px_rgba(15,23,42,0.04)] p-4 space-y-3"
      >
        <h2 className="text-base font-bold text-slate-900">{t.step3Title}</h2>

        <div className="rounded-xl bg-[#E6F4EF] border border-[#00895A]/20 px-3.5 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="w-10 h-10 rounded-xl bg-white text-[#00895A] flex items-center justify-center shrink-0">
              <Truck className="w-5 h-5" />
            </span>
            <span className="text-sm font-semibold text-[#00895A]">{t.vehiclesInsideLabel}</span>
          </div>
          <div className="flex items-baseline gap-1 tabular-nums">
            <span className="text-2xl font-bold text-[#00895A]">
              {formatDigits(insideCount, lang)}
            </span>
            <span className="text-xs font-semibold text-[#00895A]">{t.vehicleUnit}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleToggleAddForm}
          className="w-full min-h-[48px] h-[50px] rounded-xl bg-[#00895A] hover:bg-[#00764d] text-white font-semibold text-base flex items-center justify-center gap-2 cursor-pointer transition-colors"
        >
          <Plus className="w-5 h-5 shrink-0" />
          <span>{t.addVehicle}</span>
        </button>

        {showForm && (
          <form onSubmit={handleSubmit} className="pt-2 space-y-3 border-t border-[#E8EDF2]">
            <div className="flex items-center rounded-xl bg-white border border-[#CBD5E1] focus-within:border-[#00895A] px-3.5 min-h-[48px]">
              <input
                type="text"
                value={vehicleType}
                onChange={(e) => setVehicleType(e.target.value)}
                placeholder={t.vehicleTypeLabel}
                className="w-full min-w-0 bg-transparent text-base outline-none"
              />
            </div>
            <div className="flex items-center rounded-xl bg-white border border-[#CBD5E1] focus-within:border-[#00895A] px-3.5 min-h-[48px]">
              <input
                type="text"
                value={plateNumber}
                onChange={(e) => setPlateNumber(e.target.value)}
                placeholder={t.plateLabel}
                className="w-full min-w-0 bg-transparent text-base outline-none tabular-nums"
              />
            </div>
            <div className="flex items-center rounded-xl bg-white border border-[#CBD5E1] focus-within:border-[#00895A] px-3.5 min-h-[48px]">
              <input
                type="text"
                value={driverName}
                onChange={(e) => setDriverName(e.target.value)}
                placeholder={t.driverLabel}
                className="w-full min-w-0 bg-transparent text-base outline-none"
              />
            </div>
            <div className="flex items-center rounded-xl bg-white border border-[#CBD5E1] focus-within:border-[#00895A] px-3.5 min-h-[48px]">
              <input
                type="text"
                value={cargoOrPurpose}
                onChange={(e) => setCargoOrPurpose(e.target.value)}
                placeholder={t.cargoLabel}
                className="w-full min-w-0 bg-transparent text-base outline-none"
              />
            </div>

            <UploadBox
              lang={lang}
              title={t.vehiclePhotosTitle}
              subtitle={t.vehiclePhotosSubtitle}
              photos={photos}
              onChange={setPhotos}
              embedded
            />

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={resetForm}
                className="min-h-[48px] px-4 rounded-xl bg-white border border-[#CBD5E1] text-slate-700 font-semibold text-sm cursor-pointer"
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                className="flex-1 min-h-[48px] rounded-xl bg-[#00895A] text-white font-semibold text-sm cursor-pointer"
              >
                {editingId ? t.updateEntry : t.saveEntry}
              </button>
            </div>
          </form>
        )}
      </section>

      <section className="space-y-3">
        {vehicles.map((v) => {
          const isInside = v.exitTime === null;
          const useEn = lang === 'en' && !v.isCustom;
          const vType = useEn && v.vehicleTypeEn ? v.vehicleTypeEn : v.vehicleType;
          const driver = useEn && v.driverNameEn ? v.driverNameEn : v.driverName;
          const cargo = useEn && v.cargoOrPurposeEn ? v.cargoOrPurposeEn : v.cargoOrPurpose;
          const attachedPhotos = (v.photos ?? []).filter(
            (slot): slot is PhotoSlot => Boolean(slot)
          );

          return (
            <article
              key={v.id}
              className="bg-white rounded-2xl border border-[#E8EDF2] shadow-[0_2px_10px_rgba(15,23,42,0.04)] p-4 space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="text-[15px] font-bold text-slate-900">{vType}</h3>
                  <p className="text-xs font-semibold text-[#00895A] mt-0.5 tabular-nums">
                    {formatDigits(v.plateNumber, lang)}
                  </p>
                </div>
                <span
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                    isInside
                      ? 'bg-[#E6F4EF] text-[#00895A]'
                      : 'bg-[#EBEEF0] text-slate-600'
                  }`}
                >
                  {isInside ? t.statusInside : t.statusExited}
                </span>
              </div>

              <div className="rounded-xl bg-[#F8FAFC] border border-[#E8EDF2] p-3 grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-slate-500 block">{t.driverLabel}</span>
                  <span className="font-semibold text-slate-800">{driver || '—'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">
                    {t.entryTimeLabel} / {t.exitTimeLabel}
                  </span>
                  <span className="font-semibold text-slate-800 tabular-nums">
                    {formatDigits(v.entryTime, lang)}
                    {v.exitTime ? ` ← ${formatDigits(v.exitTime, lang)}` : ''}
                  </span>
                </div>
                {cargo && (
                  <div className="col-span-2 pt-1 border-t border-[#E8EDF2]">
                    <span className="text-slate-500">{t.cargoLabel}: </span>
                    <span className="font-medium text-slate-800">{cargo}</span>
                  </div>
                )}
              </div>

              {attachedPhotos.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  {attachedPhotos.map((photo, idx) => (
                    <div
                      key={photo.id}
                      className="w-16 h-16 rounded-xl border border-[#E8EDF2] bg-slate-100 overflow-hidden shrink-0"
                    >
                      <img
                        src={photo.dataUrl}
                        alt={`${vType} ${formatDigits(idx + 1, lang)}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onChangeVehicles(
                      vehicles.map((item) =>
                        item.id === v.id
                          ? { ...item, exitTime: item.exitTime === null ? getCurrentTimeHHMM() : null }
                          : item
                      )
                    )
                  }
                  className={`flex-1 min-h-[48px] px-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    isInside
                      ? 'bg-[#E6F4EF] border border-[#00895A]/30 text-[#00895A] hover:bg-[#d8eee6]'
                      : 'bg-[#EBEEF0] text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {isInside ? <LogOut className="w-4 h-4 shrink-0" /> : <LogIn className="w-4 h-4 shrink-0" />}
                  <span>{isInside ? t.markExit : t.undoExit}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleStartEdit(v)}
                  className="min-h-[48px] px-3.5 rounded-xl bg-white border border-[#CBD5E1] hover:border-[#00895A] text-slate-700 text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0"
                >
                  <Pencil className="w-4 h-4 shrink-0" />
                  <span>{t.edit}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteVehicle(v.id)}
                  aria-label={t.delete}
                  className="min-h-[48px] min-w-[48px] rounded-xl bg-white border border-[#CBD5E1] hover:border-rose-300 hover:bg-rose-50 text-rose-600 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                >
                  <Trash2 className="w-4 h-4 shrink-0" />
                </button>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}

/* ============================================================================
 * STEP 4 — EQUIPMENT & MATERIALS
 * ========================================================================== */
interface Step4Props {
  lang: Language;
  equipment: EquipmentEntry[];
  photos: (PhotoSlot | null)[];
  onChangeEquipment: (next: EquipmentEntry[]) => void;
  onChangePhotos: (next: (PhotoSlot | null)[]) => void;
}

export function Step4Equipment({
  lang,
  equipment,
  photos,
  onChangeEquipment,
  onChangePhotos,
}: Step4Props) {
  const t = TRANSLATIONS[lang];
  const [showForm, setShowForm] = useState(false);
  const [itemName, setItemName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [carrierName, setCarrierName] = useState('');
  const [direction, setDirection] = useState<'in' | 'out'>('in');
  const [permitApproved, setPermitApproved] = useState(true);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemName.trim()) return;
    const entry: EquipmentEntry = {
      id: `e-${Date.now()}`,
      itemName: itemName.trim(),
      quantity: quantity.trim() || '1',
      direction,
      permitApproved,
      carrierName: carrierName.trim(),
      time: getCurrentTimeHHMM(),
      isCustom: true,
    };
    onChangeEquipment([entry, ...equipment]);
    setItemName('');
    setQuantity('');
    setCarrierName('');
    setShowForm(false);
  };

  return (
    <div className="space-y-4">
      <section className="bg-white rounded-2xl border border-[#E8EDF2] shadow-[0_2px_10px_rgba(15,23,42,0.04)] p-4 space-y-3">
        <h2 className="text-base font-bold text-slate-900">{t.step4Title}</h2>
        <button
          type="button"
          onClick={() => setShowForm((s) => !s)}
          className="w-full min-h-[48px] h-[50px] rounded-xl bg-[#00895A] hover:bg-[#00764d] text-white font-semibold text-base flex items-center justify-center gap-2 cursor-pointer"
        >
          <Plus className="w-5 h-5 shrink-0" />
          <span>{t.addEquipment}</span>
        </button>

        {showForm && (
          <form onSubmit={handleAdd} className="pt-2 space-y-3 border-t border-[#E8EDF2]">
            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-white border border-[#00895A]">
              {(['in', 'out'] as const).map((dir) => (
                <button
                  key={dir}
                  type="button"
                  onClick={() => setDirection(dir)}
                  className={`min-h-[48px] rounded-lg text-sm font-semibold cursor-pointer transition-colors ${
                    direction === dir ? 'bg-[#00895A] text-white' : 'text-slate-700'
                  }`}
                >
                  {dir === 'in' ? t.directionIn : t.directionOut}
                </button>
              ))}
            </div>
            <div className="flex items-center rounded-xl bg-white border border-[#CBD5E1] focus-within:border-[#00895A] px-3.5 min-h-[48px]">
              <input
                type="text"
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                placeholder={t.itemNameLabel}
                className="w-full min-w-0 bg-transparent text-base outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="flex items-center rounded-xl bg-white border border-[#CBD5E1] focus-within:border-[#00895A] px-3 min-h-[48px]">
                <input
                  type="text"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder={t.quantityLabel}
                  className="w-full min-w-0 bg-transparent text-base outline-none"
                />
              </div>
              <div className="flex items-center rounded-xl bg-white border border-[#CBD5E1] focus-within:border-[#00895A] px-3 min-h-[48px]">
                <input
                  type="text"
                  value={carrierName}
                  onChange={(e) => setCarrierName(e.target.value)}
                  placeholder={t.carrierLabel}
                  className="w-full min-w-0 bg-transparent text-base outline-none"
                />
              </div>
            </div>
            <button
              type="button"
              onClick={() => setPermitApproved((p) => !p)}
              className={`w-full min-h-[48px] rounded-xl border px-3.5 flex items-center gap-2.5 text-sm font-semibold cursor-pointer ${
                permitApproved
                  ? 'bg-[#E6F4EF] border-[#00895A] text-[#00895A]'
                  : 'bg-white border-[#CBD5E1] text-slate-700'
              }`}
            >
              <span
                className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                  permitApproved
                    ? 'bg-[#00895A] border-[#00895A] text-white'
                    : 'border-[#CBD5E1] bg-white'
                }`}
              >
                {permitApproved && <Check className="w-3.5 h-3.5" />}
              </span>
              <span>{permitApproved ? t.permitApproved : t.permitPending}</span>
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="min-h-[48px] px-4 rounded-xl bg-white border border-[#CBD5E1] text-slate-700 font-semibold text-sm cursor-pointer"
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                className="flex-1 min-h-[48px] rounded-xl bg-[#00895A] text-white font-semibold text-sm cursor-pointer"
              >
                {t.saveEntry}
              </button>
            </div>
          </form>
        )}
      </section>

      <section className="space-y-3">
        {equipment.map((eq) => {
          const useEn = lang === 'en' && !eq.isCustom;
          const title = useEn && eq.itemNameEn ? eq.itemNameEn : eq.itemName;
          const carrier = useEn && eq.carrierNameEn ? eq.carrierNameEn : eq.carrierName;

          return (
            <article
              key={eq.id}
              className="bg-white rounded-2xl border border-[#E8EDF2] shadow-[0_2px_10px_rgba(15,23,42,0.04)] p-4 space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5 min-w-0">
                  <span className="w-9 h-9 rounded-xl bg-[#E6F4EF] text-[#00895A] flex items-center justify-center shrink-0 mt-0.5">
                    {eq.direction === 'in' ? (
                      <ArrowDownLeft className="w-4 h-4" />
                    ) : (
                      <ArrowUpRight className="w-4 h-4" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-slate-900">{title}</h3>
                    <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                      {eq.direction === 'in' ? t.directionIn : t.directionOut} ·{' '}
                      {formatDigits(eq.quantity, lang)} · {formatDigits(eq.time, lang)}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onChangeEquipment(equipment.filter((item) => item.id !== eq.id))}
                  aria-label={t.delete}
                  className="min-h-[48px] min-w-[48px] rounded-xl bg-white border border-[#E8EDF2] text-rose-600 flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-2 border-t border-[#E8EDF2]">
                <span className="text-slate-600">
                  <Package className="w-3.5 h-3.5 inline me-1 text-slate-400" />
                  {carrier || '—'}
                </span>
                <span
                  className={`font-semibold ${
                    eq.permitApproved ? 'text-[#00895A]' : 'text-amber-700'
                  }`}
                >
                  {eq.permitApproved ? t.permitApproved : t.permitPending}
                </span>
              </div>
            </article>
          );
        })}
      </section>

      <UploadBox
        lang={lang}
        title={t.equipmentPhotosTitle}
        subtitle={t.equipmentPhotosSubtitle}
        photos={photos}
        onChange={onChangePhotos}
      />
    </div>
  );
}

/* ============================================================================
 * STEP 6 — SHIFT HANDOVER SUMMARY
 * ========================================================================== */
interface Step6Props {
  state: SecurityGateState;
  onChangeHandover: (next: HandoverFinalState) => void;
  onResetShift: () => void;
}

export function Step6Handover({ state, onChangeHandover, onResetShift }: Step6Props) {
  const { lang, handoverFinal } = state;
  const t = TRANSLATIONS[lang];
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [exportedRecently, setExportedRecently] = useState(false);

  const handleExportHtml = () => {
    downloadShiftReportHtml(state);
    setExportedRecently(true);
    window.setTimeout(() => setExportedRecently(false), 2200);
  };

  const peopleInside = state.personnel.filter((p) => p.exitTime === null).length;
  const vehiclesInside = state.vehicles.filter((v) => v.exitTime === null).length;

  const summaryRows = [
    { label: t.totalLoggedPeople, value: state.personnel.length },
    { label: t.peopleStillInside, value: peopleInside, highlight: true },
    { label: t.vehiclesInsideCount, value: vehiclesInside },
    { label: t.equipmentMovesCount, value: state.equipment.length },
    { label: t.incidentsCount, value: state.events.length },
  ];

  const checklistItems: {
    key: keyof Pick<HandoverFinalState, 'keysDelivered' | 'gateLockedChecked' | 'radioChecked'>;
    label: string;
  }[] = [
    { key: 'keysDelivered', label: t.checkKeys },
    { key: 'gateLockedChecked', label: t.checkGates },
    { key: 'radioChecked', label: t.checkRadio },
  ];

  return (
    <div className="space-y-4">
      {handoverFinal.submittedAt && (
        <section className="rounded-2xl bg-[#E6F4EF] border border-[#00895A] p-4 flex items-start gap-3">
          <CheckCircle2 className="w-6 h-6 text-[#00895A] shrink-0 mt-0.5" />
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-[#00895A]">{t.submittedBannerTitle}</h3>
            <p className="text-xs text-slate-700 mt-1 tabular-nums">
              {t.submittedAtLabel}: {formatDigits(handoverFinal.submittedAt, lang)}
            </p>
          </div>
        </section>
      )}

      {/* Live Shift Summary Card */}
      <section className="bg-white rounded-2xl border border-[#E8EDF2] shadow-[0_2px_10px_rgba(15,23,42,0.04)] p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900">{t.shiftSummaryTitle}</h2>
          <button
            type="button"
            onClick={handleExportHtml}
            className="min-h-[48px] px-3 rounded-xl bg-[#E6F4EF] border border-[#00895A]/30 text-[#00895A] hover:bg-[#d8eee6] active:scale-[0.98] text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer transition-all"
          >
            {exportedRecently ? (
              <Check className="w-4 h-4 shrink-0 stroke-[2.5]" />
            ) : (
              <FileDown className="w-4 h-4 shrink-0" />
            )}
            <span>{exportedRecently ? t.reportDownloaded : t.printReportPdf}</span>
          </button>
        </div>

        <div className="divide-y divide-[#E8EDF2]">
          {summaryRows.map((row) => (
            <div key={row.label} className="py-2.5 flex items-center justify-between gap-2 text-sm">
              <span className="text-slate-600 font-medium">{row.label}</span>
              <span
                className={`font-bold tabular-nums px-2.5 py-0.5 rounded-lg ${
                  row.highlight
                    ? 'bg-[#E6F4EF] text-[#00895A]'
                    : 'bg-[#EBEEF0] text-slate-800'
                }`}
              >
                {formatDigits(row.value, lang)}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Special Events Summary Card (Synced with Step 5) */}
      <section className="bg-white rounded-2xl border border-[#E8EDF2] shadow-[0_2px_10px_rgba(15,23,42,0.04)] p-4 space-y-3">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-[#00895A] shrink-0" />
          <h3 className="text-base font-bold text-slate-900">{t.loggedEventsSectionTitle}</h3>
        </div>

        {state.events.length === 0 ? (
          <p className="text-xs text-slate-500">{t.noEventsSummary}</p>
        ) : (
          <div className="space-y-2.5">
            {state.events.map((ev, idx) => {
              const theme = getImportanceTheme(ev.importance);
              const useEnSeed = lang === 'en' && !ev.isCustom;
              const loc = useEnSeed && ev.locationEn !== undefined ? ev.locationEn : ev.location;
              const desc =
                useEnSeed && ev.descriptionEn !== undefined
                  ? ev.descriptionEn
                  : ev.description;

              return (
                <article
                  key={ev.id}
                  className="rounded-xl bg-[#F8FAFC] border border-[#E8EDF2] p-3 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        dir="ltr"
                        className="rounded-md bg-[#E6F4EF] px-2 py-0.5 text-[11px] font-bold text-[#00895A] tabular-nums"
                      >
                        {t.eventPrefix}-{formatDigits(idx + 1, lang)}
                      </span>
                      <span className="text-sm font-bold text-slate-900">
                        {t.eventTypes[ev.type]}
                      </span>
                    </div>

                    <span
                      className={`rounded-lg px-2 py-0.5 text-xs font-bold tabular-nums whitespace-nowrap ${theme.softBg} ${theme.text}`}
                    >
                      {formatDigits(ev.importance, lang)} / {formatDigits(5, lang)} ·{' '}
                      {t.importanceLevels[ev.importance]}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{formatDigits(ev.time, lang)}</span>
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span className="font-semibold text-slate-700">
                      {t.eventStatuses[ev.status]}
                    </span>
                  </div>

                  {loc && (
                    <div className="flex items-start gap-1.5 text-xs text-slate-700">
                      <MapPin className="w-3.5 h-3.5 text-[#00895A] shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{loc}</span>
                    </div>
                  )}

                  {desc && (
                    <p className="text-xs text-slate-600 leading-relaxed pt-1 border-t border-[#E8EDF2]">
                      {desc}
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Handover Checklist & Incoming Guard */}
      <section className="bg-white rounded-2xl border border-[#E8EDF2] shadow-[0_2px_10px_rgba(15,23,42,0.04)] p-4 space-y-3.5">
        <h3 className="text-base font-bold text-slate-900">{t.handoverChecklistTitle}</h3>

        <div>
          <label htmlFor="next-guard" className="block text-sm font-semibold text-slate-800 mb-1.5">
            {t.nextGuardLabel}
          </label>
          <div className="flex items-center rounded-xl bg-white border border-[#CBD5E1] focus-within:border-[#00895A] px-3.5 min-h-[48px]">
            <input
              id="next-guard"
              type="text"
              value={handoverFinal.nextGuardName}
              onChange={(e) =>
                onChangeHandover({ ...handoverFinal, nextGuardName: e.target.value })
              }
              placeholder={t.nextGuardPlaceholder}
              className="w-full min-w-0 bg-transparent text-base outline-none"
            />
          </div>
        </div>

        <div className="space-y-2">
          {checklistItems.map((item) => {
            const checked = handoverFinal[item.key];
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onChangeHandover({ ...handoverFinal, [item.key]: !checked })}
                className={`w-full min-h-[52px] rounded-xl border p-3 flex items-center gap-3 text-start cursor-pointer transition-colors ${
                  checked
                    ? 'bg-[#E6F4EF] border-[#00895A] text-slate-900'
                    : 'bg-white border-[#CBD5E1] text-slate-700'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                    checked
                      ? 'bg-[#00895A] border-[#00895A] text-white'
                      : 'border-[#CBD5E1] bg-white'
                  }`}
                >
                  {checked && <Check className="w-3.5 h-3.5" />}
                </span>
                <span className="text-xs font-semibold leading-relaxed">{item.label}</span>
              </button>
            );
          })}
        </div>

        <div>
          <label htmlFor="final-notes" className="block text-sm font-semibold text-slate-800 mb-1.5">
            {t.finalNotesLabel}
          </label>
          <div className="flex items-start rounded-xl bg-white border border-[#CBD5E1] focus-within:border-[#00895A] px-3.5 py-2.5">
            <textarea
              id="final-notes"
              rows={3}
              value={handoverFinal.finalNotes}
              onChange={(e) =>
                onChangeHandover({ ...handoverFinal, finalNotes: e.target.value })
              }
              placeholder={t.finalNotesPlaceholder}
              className="w-full min-w-0 bg-transparent text-base outline-none resize-none"
            />
          </div>
        </div>
      </section>

      {/* Start New Shift Inline Confirmation */}
      <section className="bg-white rounded-2xl border border-[#E8EDF2] p-4">
        {!confirmingReset ? (
          <button
            type="button"
            onClick={() => setConfirmingReset(true)}
            className="w-full min-h-[48px] rounded-xl bg-white border border-[#CBD5E1] hover:border-slate-400 text-slate-700 font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{t.startNewShift}</span>
          </button>
        ) : (
          <div className="space-y-3">
            <p className="text-xs font-semibold text-slate-700 leading-relaxed">
              {t.confirmResetPrompt}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmingReset(false)}
                className="min-h-[48px] px-4 rounded-xl bg-white border border-[#CBD5E1] text-slate-700 font-semibold text-sm cursor-pointer"
              >
                {t.cancel}
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetShift();
                  setConfirmingReset(false);
                }}
                className="flex-1 min-h-[48px] rounded-xl bg-[#00895A] text-white font-semibold text-sm cursor-pointer"
              >
                {t.confirmResetYes}
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
