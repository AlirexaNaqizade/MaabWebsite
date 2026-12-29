import type {
  EventImportance,
  EventStatus,
  EventType,
  PhotoSlot,
  PersonnelEntry,
  ProjectOption,
  SecurityGateState,
  SpecialEventEntry,
} from '../types/security';

export const STORAGE_KEY = 'civil_security_gate_v1';
const PERSONNEL_SAMPLE_VERSION = 1;

function createContractorRepresentativeSample(): PersonnelEntry {
  return {
    id: 'p-demo-contractor-representative',
    fullName: 'علی رضایی (نمونه)',
    fullNameEn: 'Ali Rezaei (Demo)',
    category: 'contractor_representative',
    nationalIdOrPass: 'DEMO-005',
    companyOrRole: 'شرکت نمونه — نماینده پیمانکار',
    companyOrRoleEn: 'Demo Company — Contractor representative',
    hostOrPurpose: 'هماهنگی اجرای کار و پیگیری برنامه روزانه',
    hostOrPurposeEn: 'Coordinate site work and follow up on the daily schedule',
    entryTime: '09:00',
    exitTime: null,
    photos: [null, null],
  };
}

export const PROJECTS: ProjectOption[] = [
  {
    id: 'sepehr_tower',
    nameFa: 'برج اداری سپهر (فاز ۲)',
    nameEn: 'Sepehr Office Tower (Ph. 2)',
  },
  {
    id: 'east_interchange',
    nameFa: 'تقاطع غیرهمسطح شرقی',
    nameEn: 'East Highway Interchange',
  },
  {
    id: 'arghavan_complex',
    nameFa: 'مجتمع مسکونی ارغوان',
    nameEn: 'Arghavan Residential Complex',
  },
];

export function createInitialState(): SecurityGateState {
  return {
    lang: 'fa',
    activeStep: 1,
    projectId: PROJECTS[0].id,
    shiftInfo: {
      startTime: '07:00',
      guardName: 'رضا محمدی',
      guardNameEn: 'Reza Mohammadi',
      guardNameEdited: false,
      gate: 'main_gate',
      shiftType: 'morning',
      handoverStatus: 'normal',
      handoverNotes: 'تعداد ۶ عدد کلید انبار و درب شرقی سالم تحویل گرفته شد.',
      handoverNotesEn: '6 warehouse and east-gate keys received in order.',
      handoverNotesEdited: false,
      photos: [null, null],
    },
    personnelSampleVersion: PERSONNEL_SAMPLE_VERSION,
    personnel: [
      {
        id: 'p-1',
        fullName: 'مهندس سعید کریمی',
        fullNameEn: 'Eng. Saeed Karimi',
        category: 'contractor',
        nationalIdOrPass: 'کارت ۱۰۴',
        companyOrRole: 'سازه گستر — سرپرست اسکلت',
        companyOrRoleEn: 'Sazeh Gostar — Structural Lead',
        hostOrPurpose: 'نظارت بر آرماتوربندی طبقه ۴',
        hostOrPurposeEn: 'Floor 4 rebar supervision',
        entryTime: '07:15',
        exitTime: null,
        photos: [null, null],
      },
      createContractorRepresentativeSample(),
      {
        id: 'p-2',
        fullName: 'مهندس مریم شریفی',
        fullNameEn: 'Eng. Maryam Sharifi',
        category: 'supervisor',
        nationalIdOrPass: 'DEMO-002',
        companyOrRole: 'مشاور طرح — ناظر مقیم سازه',
        companyOrRoleEn: 'Design Consultant — Resident Inspector',
        hostOrPurpose: 'بازدید بتن‌ریزی ستون‌های زون B',
        hostOrPurposeEn: 'Zone B column pour inspection',
        entryTime: '07:45',
        exitTime: null,
        photos: [null, null],
      },
      {
        id: 'p-3',
        fullName: 'امیرحسین مرادی',
        fullNameEn: 'Amirhossein Moradi',
        category: 'guest',
        nationalIdOrPass: 'کارت ۲۰۹',
        companyOrRole: 'بتن آماده البرز — نماینده فروش',
        companyOrRoleEn: 'Alborz Ready-Mix — Account Rep',
        hostOrPurpose: 'جلسه با مهندس رحیمی (دفتر کارگاه)',
        hostOrPurposeEn: 'Meeting with Eng. Rahimi (Site Office)',
        entryTime: '08:20',
        exitTime: null,
        photos: [null, null],
      },
      {
        id: 'p-4',
        fullName: 'حسین نجفی',
        fullNameEn: 'Hossein Najafi',
        category: 'visitor',
        nationalIdOrPass: 'DEMO-004',
        companyOrRole: 'بازرس ایمنی HSE منطقه',
        companyOrRoleEn: 'District HSE Safety Inspector',
        hostOrPurpose: 'بازرسی داربست و ایمنی کارگاه',
        hostOrPurposeEn: 'Scaffolding & site safety audit',
        entryTime: '07:30',
        exitTime: '09:10',
        photos: [null, null],
      },
    ],
    vehicles: [
      {
        id: 'v-1',
        vehicleType: 'تراک میکسر بتن',
        vehicleTypeEn: 'Concrete Mixer Truck',
        plateNumber: '48 ع 612 - 21',
        driverName: 'مسعود جلالی',
        driverNameEn: 'Masoud Jalali',
        cargoOrPurpose: 'بتن عیار ۴۰۰ (۸ مترمکعب)',
        cargoOrPurposeEn: 'C400 Concrete (8 m³)',
        entryTime: '07:50',
        exitTime: null,
        photos: [null, null],
      },
      {
        id: 'v-2',
        vehicleType: 'کامیون کمپرسی ۱۰ چرخ',
        vehicleTypeEn: '10-Wheel Dump Truck',
        plateNumber: '72 ع 309 - 11',
        driverName: 'اکبر قاسمی',
        driverNameEn: 'Akbar Ghasemi',
        cargoOrPurpose: 'تخلیه نخاله خاکبرداری',
        cargoOrPurposeEn: 'Excavation soil haul-out',
        entryTime: '07:10',
        exitTime: '08:05',
        photos: [null, null],
      },
    ],
    equipment: [
      {
        id: 'e-1',
        itemName: 'بندیل میلگرد سایز ۱۸ (اصفهان)',
        itemNameEn: '18mm Rebar Bundles (Isfahan)',
        quantity: '4 تن',
        direction: 'in',
        permitApproved: true,
        carrierName: 'انباردار — کاظمی',
        carrierNameEn: 'Storekeeper — Kazemi',
        time: '07:40',
      },
      {
        id: 'e-2',
        itemName: 'دستگاه هیلتی تخریب TE-1000',
        itemNameEn: 'Hilti TE-1000 Breaker',
        quantity: '2 دستگاه',
        direction: 'out',
        permitApproved: true,
        carrierName: 'پیمانکار تاسیسات — رضوی',
        carrierNameEn: 'MEP Contractor — Razavi',
        time: '08:35',
      },
    ],
    equipmentPhotos: [null, null],
    events: [
      {
        id: 'ev-1',
        type: 'technical',
        time: '09:15',
        status: 'in_progress',
        location: 'ورودی گیت شرقی — تابلوی برق موقت',
        locationEn: 'East Site Gate — Temporary Power Panel',
        importance: 3,
        description:
          'قطع مقطعی برق روشنایی محوطه گیت شرقی گزارش شد. به واحد تأسیسات کارگاه اطلاع داده شد و تا رفع کامل، پروژکتور اضطراری فعال است.',
        descriptionEn:
          'Intermittent power outage reported on East Gate perimeter lighting. Site electrical team notified; emergency floodlight active pending repair.',
        photos: [null, null],
      },
    ],
    handoverFinal: {
      nextGuardName: '',
      keysDelivered: true,
      gateLockedChecked: true,
      radioChecked: true,
      finalNotes: '',
      submittedAt: null,
    },
  };
}

const VALID_EVENT_TYPES: EventType[] = ['accident', 'technical', 'theft', 'financial'];
const VALID_EVENT_STATUSES: EventStatus[] = [
  'in_progress',
  'resolved',
  'urgent_action',
  'closed',
];

function sanitizePhotoSlots(raw: unknown): (PhotoSlot | null)[] {
  if (!Array.isArray(raw) || raw.length === 0) {
    return [null, null];
  }
  const cleaned = raw.map((slot) => {
    if (
      slot &&
      typeof slot === 'object' &&
      typeof (slot as PhotoSlot).id === 'string' &&
      typeof (slot as PhotoSlot).dataUrl === 'string'
    ) {
      return {
        id: (slot as PhotoSlot).id,
        dataUrl: (slot as PhotoSlot).dataUrl,
        capturedAt:
          typeof (slot as PhotoSlot).capturedAt === 'string'
            ? (slot as PhotoSlot).capturedAt
            : '00:00',
      };
    }
    return null;
  });
  return cleaned.length >= 2 ? cleaned : [cleaned[0] ?? null, null];
}

function sanitizeImportance(val: unknown): EventImportance {
  const num = Number(val);
  if (num === 1 || num === 2 || num === 3 || num === 4 || num === 5) {
    return num;
  }
  return 3;
}

function migrateOrLoadEvents(
  parsed: Record<string, unknown>,
  fallbackEvents: SpecialEventEntry[]
): SpecialEventEntry[] {
  // New schema: parsed.events
  if (Array.isArray(parsed.events) && parsed.events.length > 0) {
    const normalized: SpecialEventEntry[] = parsed.events
      .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
      .map((item, idx) => {
        const rawType = item.type === 'administrative' ? 'theft' : (item.type as EventType);
        const rawStatus = item.status as EventStatus;
        return {
          id: typeof item.id === 'string' && item.id ? item.id : `ev-${Date.now()}-${idx}`,
          type: VALID_EVENT_TYPES.includes(rawType) ? rawType : 'technical',
          time: typeof item.time === 'string' && item.time ? item.time : '09:00',
          status: VALID_EVENT_STATUSES.includes(rawStatus) ? rawStatus : 'in_progress',
          location: typeof item.location === 'string' ? item.location : '',
          locationEn: typeof item.locationEn === 'string' ? item.locationEn : undefined,
          importance: sanitizeImportance(item.importance),
          description: typeof item.description === 'string' ? item.description : '',
          descriptionEn: typeof item.descriptionEn === 'string' ? item.descriptionEn : undefined,
          photos: sanitizePhotoSlots(item.photos),
          isCustom: typeof item.isCustom === 'boolean' ? item.isCustom : undefined,
        };
      });

    if (normalized.length > 0) {
      return normalized;
    }
  }

  // Legacy schema migration: old `incidents` + `incidentPhotos`
  if (Array.isArray(parsed.incidents) && parsed.incidents.length > 0) {
    const legacyPhotos = sanitizePhotoSlots(parsed.incidentPhotos);
    const migrated: SpecialEventEntry[] = parsed.incidents
      .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
      .map((item, idx) => {
        const sev = item.severity;
        const importance: EventImportance = sev === 'high' ? 5 : sev === 'low' ? 2 : 3;
        const title = typeof item.title === 'string' ? item.title.trim() : '';
        const desc = typeof item.description === 'string' ? item.description.trim() : '';
        const combinedDesc = title && desc ? `${title} — ${desc}` : title || desc;
        return {
          id: typeof item.id === 'string' && item.id ? item.id : `ev-migrated-${idx}`,
          type: sev === 'high' ? 'accident' : 'technical',
          time: typeof item.time === 'string' && item.time ? item.time : '09:00',
          status: sev === 'high' ? 'urgent_action' : 'in_progress',
          location: '',
          importance,
          description: combinedDesc,
          photos: idx === 0 ? legacyPhotos : [null, null],
          isCustom: true,
        };
      });

    if (migrated.length > 0) {
      return migrated;
    }
  }

  return fallbackEvents;
}

function sanitizeVehicles(
  rawVehicles: unknown,
  fallbackVehicles: SecurityGateState['vehicles'],
  legacyPhotosById: unknown,
  legacySharedPhotos: unknown
): SecurityGateState['vehicles'] {
  if (!Array.isArray(rawVehicles)) {
    return fallbackVehicles;
  }

  const byIdMap =
    legacyPhotosById && typeof legacyPhotosById === 'object' && !Array.isArray(legacyPhotosById)
      ? (legacyPhotosById as Record<string, unknown>)
      : null;

  const sharedSlots = Array.isArray(legacySharedPhotos)
    ? sanitizePhotoSlots(legacySharedPhotos)
    : null;
  const hasSharedPhotos = Boolean(sharedSlots?.some(Boolean));

  return rawVehicles
    .filter((v): v is Record<string, unknown> => Boolean(v && typeof v === 'object'))
    .map((v, idx) => {
      const id = typeof v.id === 'string' && v.id ? v.id : `v-${Date.now()}-${idx}`;
      const ownPhotos = Array.isArray(v.photos) ? sanitizePhotoSlots(v.photos) : null;
      const migratedById = byIdMap && id in byIdMap ? sanitizePhotoSlots(byIdMap[id]) : null;
      const photos =
        ownPhotos ??
        migratedById ??
        (idx === 0 && hasSharedPhotos && sharedSlots ? sharedSlots : [null, null]);

      return {
        id,
        vehicleType: typeof v.vehicleType === 'string' ? v.vehicleType : '',
        vehicleTypeEn: typeof v.vehicleTypeEn === 'string' ? v.vehicleTypeEn : undefined,
        plateNumber: typeof v.plateNumber === 'string' ? v.plateNumber : '—',
        driverName: typeof v.driverName === 'string' ? v.driverName : '',
        driverNameEn: typeof v.driverNameEn === 'string' ? v.driverNameEn : undefined,
        cargoOrPurpose: typeof v.cargoOrPurpose === 'string' ? v.cargoOrPurpose : '',
        cargoOrPurposeEn:
          typeof v.cargoOrPurposeEn === 'string' ? v.cargoOrPurposeEn : undefined,
        entryTime: typeof v.entryTime === 'string' ? v.entryTime : '00:00',
        exitTime: typeof v.exitTime === 'string' ? v.exitTime : null,
        photos,
        isCustom: typeof v.isCustom === 'boolean' ? v.isCustom : undefined,
      };
    });
}

export function loadSavedState(): SecurityGateState {
  const fallback = createInitialState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') return fallback;

    const parsedShift =
      parsed.shiftInfo && typeof parsed.shiftInfo === 'object'
        ? (parsed.shiftInfo as Partial<SecurityGateState['shiftInfo']>)
        : {};
    const parsedHandover =
      parsed.handoverFinal && typeof parsed.handoverFinal === 'object'
        ? (parsed.handoverFinal as Partial<SecurityGateState['handoverFinal']>)
        : {};

    const personnel = Array.isArray(parsed.personnel)
      ? (parsed.personnel as PersonnelEntry[])
      : fallback.personnel;
    const representativeSample = createContractorRepresentativeSample();
    const needsRepresentativeSample =
      parsed.personnelSampleVersion !== PERSONNEL_SAMPLE_VERSION &&
      !personnel.some((entry) => entry?.id === representativeSample.id);

    return {
      lang: parsed.lang === 'en' ? 'en' : 'fa',
      activeStep:
        typeof parsed.activeStep === 'number' && parsed.activeStep >= 1 && parsed.activeStep <= 6
          ? (parsed.activeStep as SecurityGateState['activeStep'])
          : fallback.activeStep,
      projectId:
        typeof parsed.projectId === 'string' && parsed.projectId
          ? parsed.projectId
          : fallback.projectId,
      shiftInfo: {
        ...fallback.shiftInfo,
        ...parsedShift,
        shiftType: parsedShift.shiftType === 'night' ? 'night' : 'morning',
        photos: sanitizePhotoSlots(parsedShift.photos),
      },
      // Seed the added demo record once for existing previews without replacing user records.
      personnelSampleVersion: PERSONNEL_SAMPLE_VERSION,
      personnel: needsRepresentativeSample ? [...personnel, representativeSample] : personnel,
      vehicles: sanitizeVehicles(
        parsed.vehicles,
        fallback.vehicles,
        parsed.vehiclePhotosById,
        parsed.vehiclePhotos
      ),
      equipment: Array.isArray(parsed.equipment)
        ? (parsed.equipment as SecurityGateState['equipment'])
        : fallback.equipment,
      equipmentPhotos: sanitizePhotoSlots(parsed.equipmentPhotos),
      events: migrateOrLoadEvents(parsed, fallback.events),
      handoverFinal: {
        ...fallback.handoverFinal,
        ...parsedHandover,
      },
    };
  } catch {
    return fallback;
  }
}
