import { TRANSLATIONS } from '../data/i18n';
import { PROJECTS } from '../data/initialState';
import type { EventImportance, PhotoSlot, SecurityGateState } from '../types/security';
import { formatDigits, getCurrentTimeHHMM, getFormattedToday } from './format';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isSafeImageDataUrl(url: string): boolean {
  return /^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(url);
}

function getImportanceBadgeStyle(level: EventImportance): { bg: string; color: string } {
  if (level <= 2) return { bg: '#E6F4EF', color: '#00895A' };
  if (level === 3) return { bg: '#FEF3C7', color: '#B45309' };
  return { bg: '#FEE2E2', color: '#DC2626' };
}

function renderPhotosGrid(
  photos: (PhotoSlot | null)[] | undefined,
  captionPrefix: string,
  lang: 'fa' | 'en'
): string {
  const valid = (photos ?? []).filter(
    (slot): slot is PhotoSlot => Boolean(slot && isSafeImageDataUrl(slot.dataUrl))
  );
  if (valid.length === 0) return '';

  const items = valid
    .map(
      (slot, idx) => `
      <figure class="photo-card">
        <img src="${slot.dataUrl}" alt="${escapeHtml(captionPrefix)} ${escapeHtml(formatDigits(idx + 1, lang))}" />
        <figcaption>${escapeHtml(captionPrefix)} ${escapeHtml(formatDigits(idx + 1, lang))} · ${escapeHtml(formatDigits(slot.capturedAt, lang))}</figcaption>
      </figure>`
    )
    .join('');

  return `<div class="photo-grid">${items}</div>`;
}

export function buildShiftReportHtml(state: SecurityGateState): string {
  const { lang } = state;
  const isFa = lang === 'fa';
  const dir = isFa ? 'rtl' : 'ltr';
  const t = TRANSLATIONS[lang];
  const todayLabel = getFormattedToday(lang);
  const generatedTime = getCurrentTimeHHMM();

  const projectObj = PROJECTS.find((p) => p.id === state.projectId);
  const projectName = projectObj
    ? isFa
      ? projectObj.nameFa
      : projectObj.nameEn
    : state.projectId;

  const guardName =
    lang === 'en' && !state.shiftInfo.guardNameEdited && state.shiftInfo.guardNameEn
      ? state.shiftInfo.guardNameEn
      : state.shiftInfo.guardName;

  const handoverNotes =
    lang === 'en' && !state.shiftInfo.handoverNotesEdited && state.shiftInfo.handoverNotesEn
      ? state.shiftInfo.handoverNotesEn
      : state.shiftInfo.handoverNotes;

  const peopleInside = state.personnel.filter((p) => p.exitTime === null).length;
  const vehiclesInside = state.vehicles.filter((v) => v.exitTime === null).length;

  // Personnel table rows
  const personnelRows =
    state.personnel.length === 0
      ? `<tr><td colspan="9" class="empty-cell">${escapeHtml(isFa ? 'موردی ثبت نشده است.' : 'No personnel records.')}</td></tr>`
      : state.personnel
          .map((p, i) => {
            const useEn = lang === 'en' && !p.isCustom;
            const fullName = useEn && p.fullNameEn ? p.fullNameEn : p.fullName;
            const company = useEn && p.companyOrRoleEn ? p.companyOrRoleEn : p.companyOrRole;
            const host = useEn && p.hostOrPurposeEn ? p.hostOrPurposeEn : p.hostOrPurpose;
            const isInside = p.exitTime === null;
            return `
            <tr>
              <td class="num">${escapeHtml(formatDigits(i + 1, lang))}</td>
              <td><strong>${escapeHtml(fullName)}</strong></td>
              <td>${escapeHtml(t.categories[p.category])}</td>
              <td class="num">${escapeHtml(p.nationalIdOrPass ? formatDigits(p.nationalIdOrPass, lang) : '—')}</td>
              <td>${escapeHtml(company || '—')}</td>
              <td>${escapeHtml(host || '—')}</td>
              <td class="num">${escapeHtml(formatDigits(p.entryTime, lang))}</td>
              <td class="num">${escapeHtml(p.exitTime ? formatDigits(p.exitTime, lang) : '—')}</td>
              <td><span class="badge ${isInside ? 'badge-emerald' : 'badge-gray'}">${escapeHtml(isInside ? t.statusInside : t.statusExited)}</span></td>
            </tr>`;
          })
          .join('');

  // Vehicles table rows + per-vehicle photos
  const vehicleRows =
    state.vehicles.length === 0
      ? `<tr><td colspan="8" class="empty-cell">${escapeHtml(isFa ? 'موردی ثبت نشده است.' : 'No vehicle records.')}</td></tr>`
      : state.vehicles
          .map((v, i) => {
            const useEn = lang === 'en' && !v.isCustom;
            const vType = useEn && v.vehicleTypeEn ? v.vehicleTypeEn : v.vehicleType;
            const driver = useEn && v.driverNameEn ? v.driverNameEn : v.driverName;
            const cargo = useEn && v.cargoOrPurposeEn ? v.cargoOrPurposeEn : v.cargoOrPurpose;
            const isInside = v.exitTime === null;
            return `
            <tr>
              <td class="num">${escapeHtml(formatDigits(i + 1, lang))}</td>
              <td><strong>${escapeHtml(vType)}</strong></td>
              <td class="num">${escapeHtml(formatDigits(v.plateNumber, lang))}</td>
              <td>${escapeHtml(driver || '—')}</td>
              <td>${escapeHtml(cargo || '—')}</td>
              <td class="num">${escapeHtml(formatDigits(v.entryTime, lang))}</td>
              <td class="num">${escapeHtml(v.exitTime ? formatDigits(v.exitTime, lang) : '—')}</td>
              <td><span class="badge ${isInside ? 'badge-emerald' : 'badge-gray'}">${escapeHtml(isInside ? t.statusInside : t.statusExited)}</span></td>
            </tr>`;
          })
          .join('');

  const vehiclePhotoBlocks = state.vehicles
    .map((v) => {
      const useEn = lang === 'en' && !v.isCustom;
      const vType = useEn && v.vehicleTypeEn ? v.vehicleTypeEn : v.vehicleType;
      const grid = renderPhotosGrid(
        v.photos,
        `${vType} (${formatDigits(v.plateNumber, lang)})`,
        lang
      );
      return grid;
    })
    .filter(Boolean)
    .join('');

  // Equipment table rows
  const equipmentRows =
    state.equipment.length === 0
      ? `<tr><td colspan="7" class="empty-cell">${escapeHtml(isFa ? 'موردی ثبت نشده است.' : 'No equipment records.')}</td></tr>`
      : state.equipment
          .map((eq, i) => {
            const useEn = lang === 'en' && !eq.isCustom;
            const itemName = useEn && eq.itemNameEn ? eq.itemNameEn : eq.itemName;
            const carrier = useEn && eq.carrierNameEn ? eq.carrierNameEn : eq.carrierName;
            return `
            <tr>
              <td class="num">${escapeHtml(formatDigits(i + 1, lang))}</td>
              <td><strong>${escapeHtml(itemName)}</strong></td>
              <td>${escapeHtml(eq.direction === 'in' ? t.directionIn : t.directionOut)}</td>
              <td class="num">${escapeHtml(formatDigits(eq.quantity, lang))}</td>
              <td>${escapeHtml(carrier || '—')}</td>
              <td class="num">${escapeHtml(formatDigits(eq.time, lang))}</td>
              <td><span class="badge ${eq.permitApproved ? 'badge-emerald' : 'badge-amber'}">${escapeHtml(eq.permitApproved ? t.permitApproved : t.permitPending)}</span></td>
            </tr>`;
          })
          .join('');

  const equipmentPhotosBlock = renderPhotosGrid(
    state.equipmentPhotos,
    t.equipmentPhotosTitle,
    lang
  );

  // Special Events cards
  const eventBlocks =
    state.events.length === 0
      ? `<p class="empty-note">${escapeHtml(t.noEventsSummary)}</p>`
      : state.events
          .map((ev, idx) => {
            const useEn = lang === 'en' && !ev.isCustom;
            const loc = useEn && ev.locationEn !== undefined ? ev.locationEn : ev.location;
            const desc =
              useEn && ev.descriptionEn !== undefined ? ev.descriptionEn : ev.description;
            const impStyle = getImportanceBadgeStyle(ev.importance);
            const evPhotos = renderPhotosGrid(
              ev.photos,
              `${t.eventPrefix}-${formatDigits(idx + 1, lang)}`,
              lang
            );
            return `
            <div class="event-card">
              <div class="event-head">
                <div class="event-title-group">
                  <span class="badge badge-emerald" dir="ltr">${escapeHtml(t.eventPrefix)}-${escapeHtml(formatDigits(idx + 1, lang))}</span>
                  <strong class="event-type">${escapeHtml(t.eventTypes[ev.type])}</strong>
                </div>
                <span class="badge" style="background:${impStyle.bg};color:${impStyle.color};">
                  ${escapeHtml(formatDigits(ev.importance, lang))} / ${escapeHtml(formatDigits(5, lang))} · ${escapeHtml(t.importanceLevels[ev.importance])}
                </span>
              </div>
              <div class="event-meta">
                <span><strong>${escapeHtml(t.eventTimeLabel)}:</strong> ${escapeHtml(formatDigits(ev.time, lang))}</span>
                <span><strong>${escapeHtml(t.eventStatusLabel)}:</strong> ${escapeHtml(t.eventStatuses[ev.status])}</span>
                ${loc ? `<span><strong>${escapeHtml(t.eventLocationLabel)}:</strong> ${escapeHtml(loc)}</span>` : ''}
              </div>
              ${desc ? `<p class="event-desc">${escapeHtml(desc)}</p>` : ''}
              ${evPhotos}
            </div>`;
          })
          .join('');

  const shiftPhotosBlock = renderPhotosGrid(state.shiftInfo.photos, t.gatePhotosTitle, lang);

  const checkMark = (ok: boolean) =>
    ok
      ? `<span class="check-yes">✓</span>`
      : `<span class="check-no">✕</span>`;

  const reportTitle = isFa
    ? 'گزارش نهایی شیفت حراست و انتظامات کارگاه'
    : 'Civil Site Security — Final Shift Report';

  const printBtnText = isFa ? 'چاپ / ذخیره PDF' : 'Print / Save PDF';

  return `<!doctype html>
<html lang="${lang}" dir="${dir}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(reportTitle)} — ${escapeHtml(projectName)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    @page { size: A4; margin: 14mm; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 24px 16px 40px;
      background: #F4F6F8;
      color: #0F172A;
      font-family: 'Vazirmatn', system-ui, -apple-system, 'Segoe UI', sans-serif;
      line-height: 1.65;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .page {
      max-width: 920px;
      margin: 0 auto;
      background: #FFFFFF;
      border: 1px solid #E2E8F0;
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 4px 20px rgba(15, 23, 42, 0.05);
    }
    .toolbar {
      max-width: 920px;
      margin: 0 auto 14px;
      display: flex;
      justify-content: flex-end;
    }
    .print-btn {
      background: #00895A;
      color: #FFFFFF;
      border: none;
      border-radius: 10px;
      padding: 10px 18px;
      font-family: inherit;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
    }
    .print-btn:hover { background: #00744C; }
    .report-header {
      background: #00895A;
      color: #FFFFFF;
      padding: 22px 26px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .report-header h1 {
      margin: 0;
      font-size: 19px;
      font-weight: 700;
    }
    .report-header .project-sub {
      margin: 4px 0 0;
      font-size: 13px;
      opacity: 0.92;
    }
    .header-meta {
      background: rgba(255, 255, 255, 0.14);
      border: 1px solid rgba(255, 255, 255, 0.25);
      border-radius: 10px;
      padding: 8px 14px;
      font-size: 12px;
      font-variant-numeric: tabular-nums;
      text-align: end;
    }
    .content { padding: 22px 26px 28px; }
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(5, minmax(0, 1fr));
      gap: 10px;
      margin-bottom: 22px;
    }
    .kpi-card {
      background: #F8FAFC;
      border: 1px solid #E2E8F0;
      border-radius: 12px;
      padding: 12px 10px;
      text-align: center;
    }
    .kpi-card.highlight {
      background: #E6F4EF;
      border-color: #00895A40;
    }
    .kpi-val {
      font-size: 20px;
      font-weight: 700;
      color: #00895A;
      font-variant-numeric: tabular-nums;
    }
    .kpi-label {
      font-size: 11px;
      color: #475569;
      margin-top: 2px;
      font-weight: 600;
    }
    .section {
      margin-bottom: 22px;
      page-break-inside: avoid;
    }
    .section-title {
      margin: 0 0 10px;
      padding-bottom: 6px;
      border-bottom: 2px solid #E6F4EF;
      font-size: 15px;
      font-weight: 700;
      color: #0F172A;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .info-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 10px;
    }
    .info-box {
      background: #F8FAFC;
      border: 1px solid #E8EDF2;
      border-radius: 10px;
      padding: 10px 12px;
    }
    .info-label {
      display: block;
      font-size: 11px;
      color: #64748B;
      margin-bottom: 2px;
    }
    .info-value {
      font-size: 13px;
      font-weight: 700;
      color: #0F172A;
      font-variant-numeric: tabular-nums;
    }
    .note-box {
      margin-top: 10px;
      background: #F8FAFC;
      border: 1px solid #E8EDF2;
      border-radius: 10px;
      padding: 10px 12px;
      font-size: 12.5px;
      color: #334155;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 12px;
      border: 1px solid #E2E8F0;
      border-radius: 10px;
      overflow: hidden;
    }
    thead th {
      background: #F1F5F9;
      color: #334155;
      font-weight: 700;
      padding: 9px 8px;
      text-align: start;
      border-bottom: 1px solid #CBD5E1;
      white-space: nowrap;
    }
    tbody td {
      padding: 8px;
      border-bottom: 1px solid #E8EDF2;
      vertical-align: top;
      color: #1E293B;
    }
    tbody tr:last-child td { border-bottom: none; }
    .num { font-variant-numeric: tabular-nums; white-space: nowrap; }
    .empty-cell, .empty-note {
      text-align: center;
      color: #64748B;
      padding: 14px;
      font-size: 12.5px;
    }
    .badge {
      display: inline-block;
      padding: 2px 8px;
      border-radius: 6px;
      font-size: 11px;
      font-weight: 700;
      white-space: nowrap;
    }
    .badge-emerald { background: #E6F4EF; color: #00895A; }
    .badge-gray { background: #EBEEF0; color: #475569; }
    .badge-amber { background: #FEF3C7; color: #B45309; }
    .event-card {
      background: #F8FAFC;
      border: 1px solid #E2E8F0;
      border-radius: 12px;
      padding: 12px 14px;
      margin-bottom: 10px;
    }
    .event-head {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 8px;
    }
    .event-title-group {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .event-type { font-size: 13.5px; }
    .event-meta {
      display: flex;
      flex-wrap: wrap;
      gap: 14px;
      font-size: 12px;
      color: #475569;
      margin-bottom: 6px;
      font-variant-numeric: tabular-nums;
    }
    .event-desc {
      margin: 6px 0 0;
      padding-top: 8px;
      border-top: 1px solid #E2E8F0;
      font-size: 12.5px;
      color: #1E293B;
    }
    .photo-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 10px;
      margin-top: 10px;
    }
    .photo-card {
      margin: 0;
      border: 1px solid #E2E8F0;
      border-radius: 10px;
      overflow: hidden;
      background: #FFFFFF;
    }
    .photo-card img {
      width: 100%;
      height: 110px;
      object-fit: cover;
      display: block;
    }
    .photo-card figcaption {
      padding: 5px 8px;
      font-size: 10.5px;
      color: #475569;
      border-top: 1px solid #E8EDF2;
      font-variant-numeric: tabular-nums;
    }
    .checklist {
      list-style: none;
      margin: 0;
      padding: 0;
      display: grid;
      gap: 6px;
    }
    .checklist li {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 12.5px;
      padding: 8px 10px;
      border-radius: 8px;
      background: #F8FAFC;
      border: 1px solid #E8EDF2;
    }
    .check-yes {
      width: 20px;
      height: 20px;
      border-radius: 6px;
      background: #00895A;
      color: #FFFFFF;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      font-weight: 700;
      flex-shrink: 0;
    }
    .check-no {
      width: 20px;
      height: 20px;
      border-radius: 6px;
      background: #E2E8F0;
      color: #64748B;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      font-weight: 700;
      flex-shrink: 0;
    }
    .sign-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 16px;
      margin-top: 18px;
    }
    .sign-box {
      border: 1px dashed #CBD5E1;
      border-radius: 12px;
      padding: 14px 16px;
      min-height: 96px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .sign-role {
      font-size: 12px;
      font-weight: 700;
      color: #00895A;
    }
    .sign-name {
      font-size: 13px;
      font-weight: 600;
      color: #0F172A;
      margin-top: 4px;
    }
    .sign-line {
      margin-top: 22px;
      border-top: 1px solid #CBD5E1;
      padding-top: 4px;
      font-size: 11px;
      color: #64748B;
    }
    .report-footer {
      border-top: 1px solid #E8EDF2;
      background: #F8FAFC;
      padding: 12px 26px;
      display: flex;
      justify-content: space-between;
      font-size: 11px;
      color: #64748B;
      font-variant-numeric: tabular-nums;
    }
    @media (max-width: 680px) {
      .kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .info-grid { grid-template-columns: 1fr; }
      .photo-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .sign-grid { grid-template-columns: 1fr; }
    }
    @media print {
      body { background: #FFFFFF; padding: 0; }
      .toolbar { display: none; }
      .page { border: none; border-radius: 0; box-shadow: none; max-width: 100%; }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <button type="button" class="print-btn" onclick="window.print()">${escapeHtml(printBtnText)}</button>
  </div>

  <div class="page">
    <header class="report-header">
      <div>
        <h1>${escapeHtml(reportTitle)}</h1>
        <p class="project-sub">${escapeHtml(projectName)}</p>
      </div>
      <div class="header-meta">
        <div>${escapeHtml(isFa ? 'تاریخ گزارش' : 'Report Date')}: <strong>${escapeHtml(todayLabel)}</strong></div>
        <div>${escapeHtml(isFa ? 'زمان صدور' : 'Generated')}: <strong>${escapeHtml(formatDigits(state.handoverFinal.submittedAt ?? generatedTime, lang))}</strong></div>
      </div>
    </header>

    <div class="content">
      <!-- Executive KPI Summary -->
      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-val">${escapeHtml(formatDigits(state.personnel.length, lang))}</div>
          <div class="kpi-label">${escapeHtml(t.totalLoggedPeople)}</div>
        </div>
        <div class="kpi-card highlight">
          <div class="kpi-val">${escapeHtml(formatDigits(peopleInside, lang))}</div>
          <div class="kpi-label">${escapeHtml(t.peopleStillInside)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-val">${escapeHtml(formatDigits(vehiclesInside, lang))} / ${escapeHtml(formatDigits(state.vehicles.length, lang))}</div>
          <div class="kpi-label">${escapeHtml(t.vehiclesInsideCount)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-val">${escapeHtml(formatDigits(state.equipment.length, lang))}</div>
          <div class="kpi-label">${escapeHtml(t.equipmentMovesCount)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-val">${escapeHtml(formatDigits(state.events.length, lang))}</div>
          <div class="kpi-label">${escapeHtml(t.incidentsCount)}</div>
        </div>
      </div>

      <!-- 1. Shift & Gate Info -->
      <section class="section">
        <h2 class="section-title">${escapeHtml(t.step1Title)}</h2>
        <div class="info-grid">
          <div class="info-box">
            <span class="info-label">${escapeHtml(t.guardName)}</span>
            <span class="info-value">${escapeHtml(guardName || '—')}</span>
          </div>
          <div class="info-box">
            <span class="info-label">${escapeHtml(t.gateLabel)}</span>
            <span class="info-value">${escapeHtml(t.gates[state.shiftInfo.gate])}</span>
          </div>
          <div class="info-box">
            <span class="info-label">${escapeHtml(t.shiftTypeLabel)} / ${escapeHtml(t.shiftStartTime)}</span>
            <span class="info-value">${escapeHtml(t.shifts[state.shiftInfo.shiftType])} · ${escapeHtml(formatDigits(state.shiftInfo.startTime, lang))}</span>
          </div>
          <div class="info-box" style="grid-column: span 3;">
            <span class="info-label">${escapeHtml(t.handoverCardTitle)}</span>
            <span class="badge ${state.shiftInfo.handoverStatus === 'normal' ? 'badge-emerald' : 'badge-amber'}">
              ${escapeHtml(state.shiftInfo.handoverStatus === 'normal' ? t.handoverNormal : t.handoverIssue)}
            </span>
          </div>
        </div>
        ${handoverNotes ? `<div class="note-box"><strong>${escapeHtml(t.handoverNotesLabel)}:</strong> ${escapeHtml(handoverNotes)}</div>` : ''}
        ${shiftPhotosBlock}
      </section>

      <!-- 2. Personnel -->
      <section class="section">
        <h2 class="section-title">${escapeHtml(t.step2Title)}</h2>
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>${escapeHtml(isFa ? 'نام و نام خانوادگی' : 'Full Name')}</th>
              <th>${escapeHtml(t.categoryLabel)}</th>
              <th>${escapeHtml(t.passIdLabel)}</th>
              <th>${escapeHtml(t.companyRoleLabel)}</th>
              <th>${escapeHtml(t.hostPurposeLabel)}</th>
              <th>${escapeHtml(t.entryTimeLabel)}</th>
              <th>${escapeHtml(t.exitTimeLabel)}</th>
              <th>${escapeHtml(isFa ? 'وضعیت' : 'Status')}</th>
            </tr>
          </thead>
          <tbody>${personnelRows}</tbody>
        </table>
      </section>

      <!-- 3. Machinery & Vehicles -->
      <section class="section">
        <h2 class="section-title">${escapeHtml(t.step3Title)}</h2>
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>${escapeHtml(t.vehicleTypeLabel)}</th>
              <th>${escapeHtml(t.plateLabel)}</th>
              <th>${escapeHtml(t.driverLabel)}</th>
              <th>${escapeHtml(t.cargoLabel)}</th>
              <th>${escapeHtml(t.entryTimeLabel)}</th>
              <th>${escapeHtml(t.exitTimeLabel)}</th>
              <th>${escapeHtml(isFa ? 'وضعیت' : 'Status')}</th>
            </tr>
          </thead>
          <tbody>${vehicleRows}</tbody>
        </table>
        ${vehiclePhotoBlocks}
      </section>

      <!-- 4. Equipment & Materials -->
      <section class="section">
        <h2 class="section-title">${escapeHtml(t.step4Title)}</h2>
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>${escapeHtml(t.itemNameLabel)}</th>
              <th>${escapeHtml(isFa ? 'جهت' : 'Direction')}</th>
              <th>${escapeHtml(t.quantityLabel)}</th>
              <th>${escapeHtml(t.carrierLabel)}</th>
              <th>${escapeHtml(t.eventTimeLabel)}</th>
              <th>${escapeHtml(isFa ? 'مجوز' : 'Permit')}</th>
            </tr>
          </thead>
          <tbody>${equipmentRows}</tbody>
        </table>
        ${equipmentPhotosBlock}
      </section>

      <!-- 5. Special Events -->
      <section class="section">
        <h2 class="section-title">${escapeHtml(t.loggedEventsSectionTitle)}</h2>
        ${eventBlocks}
      </section>

      <!-- 6. Handover Checklist & Signatures -->
      <section class="section">
        <h2 class="section-title">${escapeHtml(t.handoverChecklistTitle)}</h2>
        <ul class="checklist">
          <li>${checkMark(state.handoverFinal.keysDelivered)}<span>${escapeHtml(t.checkKeys)}</span></li>
          <li>${checkMark(state.handoverFinal.gateLockedChecked)}<span>${escapeHtml(t.checkGates)}</span></li>
          <li>${checkMark(state.handoverFinal.radioChecked)}<span>${escapeHtml(t.checkRadio)}</span></li>
        </ul>
        ${state.handoverFinal.finalNotes.trim() ? `<div class="note-box"><strong>${escapeHtml(t.finalNotesLabel)}:</strong> ${escapeHtml(state.handoverFinal.finalNotes.trim())}</div>` : ''}

        <div class="sign-grid">
          <div class="sign-box">
            <div>
              <div class="sign-role">${escapeHtml(isFa ? 'تحویل‌دهنده (نگهبان / سرشیفت فعلی)' : 'Outgoing Guard / Shift Lead')}</div>
              <div class="sign-name">${escapeHtml(guardName || '—')}</div>
            </div>
            <div class="sign-line">${escapeHtml(isFa ? 'امضا و تایید' : 'Signature & Confirmation')}</div>
          </div>
          <div class="sign-box">
            <div>
              <div class="sign-role">${escapeHtml(isFa ? 'تحویل‌گیرنده (نگهبان شیفت بعدی)' : 'Incoming Guard / Next Shift Lead')}</div>
              <div class="sign-name">${escapeHtml(state.handoverFinal.nextGuardName.trim() || '—')}</div>
            </div>
            <div class="sign-line">${escapeHtml(isFa ? 'امضا و تایید' : 'Signature & Confirmation')}</div>
          </div>
        </div>
      </section>
    </div>

    <footer class="report-footer">
      <span>${escapeHtml(t.appTitle)} — ${escapeHtml(projectName)}</span>
      <span>${escapeHtml(todayLabel)} · ${escapeHtml(formatDigits(generatedTime, lang))}</span>
    </footer>
  </div>
</body>
</html>`;
}

export function downloadShiftReportHtml(state: SecurityGateState): void {
  const htmlContent = buildShiftReportHtml(state);
  const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const dateSlug = new Date().toISOString().slice(0, 10);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `security-shift-report-${dateSlug}.html`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
