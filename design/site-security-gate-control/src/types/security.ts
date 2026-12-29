export type Language = 'fa' | 'en';

export type StepNumber = 1 | 2 | 3 | 4 | 5 | 6;

export type GateId = 'main_gate' | 'east_site_gate' | 'warehouse_gate';

export type ShiftType = 'morning' | 'night';

export type HandoverStatus = 'normal' | 'issue';

export type PersonnelCategory = 'contractor' | 'contractor_representative' | 'supervisor' | 'guest' | 'visitor';

export type PersonnelFilter = 'all' | PersonnelCategory;

export interface PhotoSlot {
  id: string;
  dataUrl: string;
  capturedAt: string;
}

export interface ProjectOption {
  id: string;
  nameFa: string;
  nameEn: string;
}

export interface ShiftInfoState {
  startTime: string;
  guardName: string;
  guardNameEn?: string;
  guardNameEdited?: boolean;
  gate: GateId;
  shiftType: ShiftType;
  handoverStatus: HandoverStatus;
  handoverNotes: string;
  handoverNotesEn?: string;
  handoverNotesEdited?: boolean;
  photos: (PhotoSlot | null)[];
}

export interface PersonnelEntry {
  id: string;
  fullName: string;
  fullNameEn?: string;
  category: PersonnelCategory;
  nationalIdOrPass: string;
  companyOrRole: string;
  companyOrRoleEn?: string;
  hostOrPurpose: string;
  hostOrPurposeEn?: string;
  entryTime: string;
  exitTime: string | null;
  photos: (PhotoSlot | null)[];
  isCustom?: boolean;
}

export interface VehicleEntry {
  id: string;
  vehicleType: string;
  vehicleTypeEn?: string;
  plateNumber: string;
  driverName: string;
  driverNameEn?: string;
  cargoOrPurpose: string;
  cargoOrPurposeEn?: string;
  entryTime: string;
  exitTime: string | null;
  photos: (PhotoSlot | null)[];
  isCustom?: boolean;
}

export interface EquipmentEntry {
  id: string;
  itemName: string;
  itemNameEn?: string;
  quantity: string;
  direction: 'in' | 'out';
  permitApproved: boolean;
  carrierName: string;
  carrierNameEn?: string;
  time: string;
  isCustom?: boolean;
}

export type EventType = 'accident' | 'technical' | 'theft' | 'financial';

export type EventStatus = 'in_progress' | 'resolved' | 'urgent_action' | 'closed';

export type EventImportance = 1 | 2 | 3 | 4 | 5;

export interface SpecialEventEntry {
  id: string;
  type: EventType;
  time: string;
  status: EventStatus;
  location: string;
  locationEn?: string;
  importance: EventImportance;
  description: string;
  descriptionEn?: string;
  photos: (PhotoSlot | null)[];
  isCustom?: boolean;
}

export interface HandoverFinalState {
  nextGuardName: string;
  keysDelivered: boolean;
  gateLockedChecked: boolean;
  radioChecked: boolean;
  finalNotes: string;
  submittedAt: string | null;
}

export interface SecurityGateState {
  lang: Language;
  activeStep: StepNumber;
  projectId: string;
  shiftInfo: ShiftInfoState;
  personnelSampleVersion: number;
  personnel: PersonnelEntry[];
  vehicles: VehicleEntry[];
  equipment: EquipmentEntry[];
  equipmentPhotos: (PhotoSlot | null)[];
  events: SpecialEventEntry[];
  handoverFinal: HandoverFinalState;
}
