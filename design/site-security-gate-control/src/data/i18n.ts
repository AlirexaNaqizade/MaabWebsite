import type {
  EventImportance,
  EventStatus,
  EventType,
  GateId,
  Language,
  PersonnelCategory,
  ShiftType,
  StepNumber,
} from '../types/security';

export interface Translations {
  appTitle: string;
  saved: string;
  saving: string;
  selectProject: string;
  steps: Record<StepNumber, string>;
  nextStep: string;
  prevStep: string;
  confirmStep: string;
  finalizeShift: string;
  shiftFinalized: string;
  exitConfirmedTitle: string;
  exitConfirmedDesc: string;
  returnToForm: string;
  // Step 1
  step1Title: string;
  step1Subtitle: string;
  shiftStartTime: string;
  guardName: string;
  tapToEdit: string;
  autoFilled: string;
  setNow: string;
  gateLabel: string;
  gates: Record<GateId, string>;
  shiftTypeLabel: string;
  shifts: Record<ShiftType, string>;
  handoverCardTitle: string;
  handoverNormal: string;
  handoverNormalDesc: string;
  handoverIssue: string;
  handoverIssueDesc: string;
  handoverNotesLabel: string;
  handoverNotesPlaceholder: string;
  gatePhotosTitle: string;
  gatePhotosSubtitle: string;
  // UploadBox
  picPrefix: string;
  capturePhoto: string;
  removePhoto: string;
  addMorePhoto: string;
  // Step 2
  step2Title: string;
  currentlyInsideLabel: string;
  personUnit: string;
  addNewEntry: string;
  searchPlaceholder: string;
  filterAll: string;
  categories: Record<PersonnelCategory, string>;
  statusInside: string;
  statusExited: string;
  entryTimeLabel: string;
  exitTimeLabel: string;
  passIdLabel: string;
  companyRoleLabel: string;
  hostPurposeLabel: string;
  markExit: string;
  undoExit: string;
  edit: string;
  delete: string;
  noPersonnelMatch: string;
  noPersonnelHint: string;
  // Add/Edit Personnel Modal
  addPersonModalTitle: string;
  editPersonModalTitle: string;
  entryModeLabel: string;
  singleEntryMode: string;
  groupEntryMode: string;
  personnelCountLabel: string;
  increasePersonnelCount: string;
  decreasePersonnelCount: string;
  groupNameLabel: string;
  groupSharedDetails: string;
  groupRequiredNamesError: string;
  saveGroupEntry: string;
  fullNameLabel: string;
  fullNamePlaceholder: string;
  categoryLabel: string;
  nationalIdLabel: string;
  nationalIdPlaceholder: string;
  companyPlaceholder: string;
  hostPlaceholder: string;
  idPhotosTitle: string;
  idPhotosSubtitle: string;
  saveEntry: string;
  updateEntry: string;
  cancel: string;
  requiredNameError: string;
  // Step 3
  step3Title: string;
  vehiclesInsideLabel: string;
  vehicleUnit: string;
  addVehicle: string;
  vehicleTypeLabel: string;
  plateLabel: string;
  driverLabel: string;
  cargoLabel: string;
  vehiclePhotosTitle: string;
  vehiclePhotosSubtitle: string;
  selectVehicleLabel: string;
  selectVehiclePlaceholder: string;
  selectVehicleToUploadHint: string;
  noVehiclesAvailableHint: string;
  // Step 4
  step4Title: string;
  addEquipment: string;
  itemNameLabel: string;
  quantityLabel: string;
  directionIn: string;
  directionOut: string;
  permitApproved: string;
  permitPending: string;
  carrierLabel: string;
  equipmentPhotosTitle: string;
  equipmentPhotosSubtitle: string;
  // Step 5 (Special Events)
  eventTypeCardTitle: string;
  addEvent: string;
  eventPrefix: string;
  eventTypes: Record<EventType, string>;
  eventTimeLabel: string;
  eventStatusLabel: string;
  eventStatuses: Record<EventStatus, string>;
  eventLocationLabel: string;
  eventLocationPlaceholder: string;
  eventImportanceLabel: string;
  importanceLevels: Record<EventImportance, string>;
  eventDescriptionLabel: string;
  eventDescriptionPlaceholder: string;
  incidentPhotosTitle: string;
  incidentPhotosSubtitle: string;
  // Step 6
  step6Title: string;
  shiftSummaryTitle: string;
  totalLoggedPeople: string;
  peopleStillInside: string;
  vehiclesInsideCount: string;
  equipmentMovesCount: string;
  incidentsCount: string;
  loggedEventsSectionTitle: string;
  noEventsSummary: string;
  printReportPdf: string;
  reportDownloaded: string;
  handoverChecklistTitle: string;
  nextGuardLabel: string;
  nextGuardPlaceholder: string;
  checkKeys: string;
  checkGates: string;
  checkRadio: string;
  finalNotesLabel: string;
  finalNotesPlaceholder: string;
  submittedBannerTitle: string;
  submittedAtLabel: string;
  startNewShift: string;
  confirmResetPrompt: string;
  confirmResetYes: string;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  fa: {
    appTitle: 'حراست کارگاه',
    saved: 'ذخیره شد',
    saving: 'در حال ذخیره...',
    selectProject: 'انتخاب پروژه',
    steps: {
      1: 'اطلاعات شیفت',
      2: 'افراد',
      3: 'ماشین‌آلات',
      4: 'تجهیزات',
      5: 'وقایع',
      6: 'تحویل شیفت',
    },
    nextStep: 'مرحله بعد',
    prevStep: 'مرحله قبل',
    confirmStep: 'تایید',
    finalizeShift: 'ثبت نهایی',
    shiftFinalized: 'ثبت شد',
    exitConfirmedTitle: 'اطلاعات تایید و ذخیره شد',
    exitConfirmedDesc: 'تمامی اطلاعات ثبت‌شده تا این لحظه با موفقیت ذخیره گردید و از فرآیند مراحل خارج شدید.',
    returnToForm: 'بازگشت به فرم',
    // Step 1
    step1Title: 'اطلاعات شیفت و گیت',
    step1Subtitle: 'مشخصات سرشیفت، درب فعال و وضعیت تحویل از شیفت قبل',
    shiftStartTime: 'ساعت شروع شیفت',
    guardName: 'نام نگهبان / سرشیفت',
    tapToEdit: 'لمس برای ویرایش',
    autoFilled: 'خودکار',
    setNow: 'الان',
    gateLabel: 'گیت / درب ورودی',
    gates: {
      main_gate: 'درب اصلی',
      east_site_gate: 'درب کارگاه شرقی',
      warehouse_gate: 'درب انبار',
    },
    shiftTypeLabel: 'نوع شیفت',
    shifts: {
      morning: 'صبح',
      night: 'شب',
    },
    handoverCardTitle: 'تحویل از شیفت قبل',
    handoverNormal: 'بدون مغایرت',
    handoverNormalDesc: 'تمامی تجهیزات، کلیدها و وضعیت گیت عادی تحویل گرفته شد.',
    handoverIssue: 'دارای مغایرت',
    handoverIssueDesc: 'نقص، کمبود یا مورد نیازمند پیگیری گزارش شده است.',
    handoverNotesLabel: 'توضیحات تحویل شیفت (اختیاری)',
    handoverNotesPlaceholder: 'موارد تحویلی، تعداد کلیدها یا مغایرت‌های مشاهده‌شده را بنویسید...',
    gatePhotosTitle: 'تصاویر مغایرت',
    gatePhotosSubtitle: 'ثبت عکس از محوطه درب یا دفترچه تحویل شیفت (اختیاری)',
    // UploadBox
    picPrefix: 'تصویر',
    capturePhoto: 'ثبت با دوربین',
    removePhoto: 'حذف تصویر',
    addMorePhoto: 'افزودن تصویر',
    // Step 2
    step2Title: 'ورود و خروج افراد',
    currentlyInsideLabel: 'تعداد افراد حاضر در کارگاه',
    personUnit: 'نفر',
    addNewEntry: 'ثبت ورود جدید',
    searchPlaceholder: 'جستجو نام، شرکت یا شماره کارت...',
    filterAll: 'همه',
    categories: {
      contractor: 'پیمانکار',
      contractor_representative: 'نماینده پیمانکار',
      supervisor: 'ناظر',
      guest: 'مهمان',
      visitor: 'بازدیدکننده',
    },
    statusInside: 'حاضر در کارگاه',
    statusExited: 'خارج شده',
    entryTimeLabel: 'ورود',
    exitTimeLabel: 'خروج',
    passIdLabel: 'کد ملی / کارت',
    companyRoleLabel: 'شرکت / سمت',
    hostPurposeLabel: 'میزبان / علت',
    markExit: 'ثبت خروج',
    undoExit: 'بازگشت به حاضر',
    edit: 'ویرایش',
    delete: 'حذف',
    noPersonnelMatch: 'فردی در این دسته ثبت نشده است',
    noPersonnelHint: 'با دکمه «ثبت ورود جدید» تردد افراد را ثبت کنید.',
    // Modal
    addPersonModalTitle: 'ثبت ورود فرد جدید',
    editPersonModalTitle: 'ویرایش اطلاعات تردد',
    entryModeLabel: 'نوع ثبت ورود',
    singleEntryMode: 'ثبت تکی',
    groupEntryMode: 'ثبت گروهی',
    personnelCountLabel: 'تعداد پرسنل',
    increasePersonnelCount: 'افزایش تعداد پرسنل',
    decreasePersonnelCount: 'کاهش تعداد پرسنل',
    groupNameLabel: 'نام و نام خانوادگی نفر {number} *',
    groupSharedDetails: 'دسته، شرکت، علت ورود و زمان برای همه افراد گروه مشترک است. کد ملی و عکس هر فرد را بعداً جداگانه ویرایش کنید.',
    groupRequiredNamesError: 'لطفاً نام و نام خانوادگی همه افراد را وارد کنید.',
    saveGroupEntry: 'ثبت ورود {count} نفر',
    fullNameLabel: 'نام و نام خانوادگی *',
    fullNamePlaceholder: 'مثلاً: مهندس سعید کریمی',
    categoryLabel: 'دسته',
    nationalIdLabel: 'کد ملی / شماره کارت تردد',
    nationalIdPlaceholder: 'مثلاً: ۰۰۱۲۳۴۵۶۷۸ یا کارت ۱۰۴',
    companyPlaceholder: 'مثلاً: شرکت سازه گستر / سرپرست اجرا',
    hostPlaceholder: 'مثلاً: مهندس رضایی — بازدید اسکلت',
    idPhotosTitle: 'تصویر کارت شناسایی یا مجوز تردد',
    idPhotosSubtitle: 'اختیاری — ثبت سریع با دوربین گوشی',
    saveEntry: 'ثبت ورود',
    updateEntry: 'ذخیره تغییرات',
    cancel: 'انصراف',
    requiredNameError: 'لطفاً نام و نام خانوادگی را وارد کنید.',
    // Step 3
    step3Title: 'ورود و خروج ماشین‌آلات',
    vehiclesInsideLabel: 'ماشین‌آلات حاضر در کارگاه',
    vehicleUnit: 'دستگاه',
    addVehicle: 'ثبت خودرو جدید',
    vehicleTypeLabel: 'نوع ماشین / خودرو',
    plateLabel: 'شماره پلاک / کد دستگاه',
    driverLabel: 'نام راننده',
    cargoLabel: 'نوع بار / علت ورود',
    vehiclePhotosTitle: 'تصاویر پلاک و بارنامه خودرو',
    vehiclePhotosSubtitle: 'ثبت تصویر بارنامه یا وضعیت بار در گیت',
    selectVehicleLabel: 'انتخاب خودرو',
    selectVehiclePlaceholder: 'خودرو را انتخاب کنید...',
    selectVehicleToUploadHint: 'برای ثبت یا مشاهده تصاویر، ابتدا خودرو را از لیست بالا انتخاب کنید.',
    noVehiclesAvailableHint: 'هیچ خودرویی ثبت نشده است. ابتدا یک خودرو ثبت کنید.',
    // Step 4
    step4Title: 'ورود و خروج تجهیزات و مصالح',
    addEquipment: 'ثبت تجهیز / مصالح',
    itemNameLabel: 'شرح کالا یا تجهیز',
    quantityLabel: 'تعداد / مقدار',
    directionIn: 'ورود به کارگاه',
    directionOut: 'خروج از کارگاه',
    permitApproved: 'دارای مجوز خروج/ورود',
    permitPending: 'نیازمند تأیید سرپرست',
    carrierLabel: 'تحویل‌گیرنده / آورنده',
    equipmentPhotosTitle: 'تصاویر برگ خروج و تجهیزات',
    equipmentPhotosSubtitle: 'ثبت عکس از حواله انبار یا دستگاه‌های ورودی',
    // Step 5 (Special Events)
    eventTypeCardTitle: 'نوع واقعه',
    addEvent: 'افزودن واقعه',
    eventPrefix: 'Event',
    eventTypes: {
      accident: 'حادثه ایمنی',
      technical: 'فنی',
      theft: 'سرقت',
      financial: 'مالی',
    },
    eventTimeLabel: 'ساعت',
    eventStatusLabel: 'وضعیت پیگیری',
    eventStatuses: {
      in_progress: 'در حال پیگیری',
      resolved: 'حل شده',
      urgent_action: 'نیازمند اقدام فوری',
      closed: 'بسته شده',
    },
    eventLocationLabel: 'محل وقوع',
    eventLocationPlaceholder: 'مثلاً: ورودی گیت شرقی — محوطه انبار مصالح',
    eventImportanceLabel: 'میزان اهمیت (Importance)',
    importanceLevels: {
      1: 'بسیار کم',
      2: 'کم',
      3: 'متوسط',
      4: 'بالا',
      5: 'بحرانی',
    },
    eventDescriptionLabel: 'شرح حادثه یا واقعه',
    eventDescriptionPlaceholder:
      'جزئیات دقیق واقعه، افراد مرتبط، خسارت احتمالی و اقدامات اولیه انجام‌شده را شرح دهید...',
    incidentPhotosTitle: 'تصاویر مستندات واقعه',
    incidentPhotosSubtitle: 'ثبت عکس از محل یا مورد گزارش‌شده برای همین واقعه',
    // Step 6
    step6Title: 'جمع‌بندی و تحویل شیفت',
    shiftSummaryTitle: 'خلاصه عملکرد این شیفت',
    totalLoggedPeople: 'کل تردد افراد',
    peopleStillInside: 'افراد حاضر فعلی',
    vehiclesInsideCount: 'ماشین‌آلات حاضر',
    equipmentMovesCount: 'اقلام تجهیزات ثبت‌شده',
    incidentsCount: 'وقایع خاص ثبت‌شده',
    loggedEventsSectionTitle: 'فهرست وقایع خاص و حوادث',
    noEventsSummary: 'هیچ واقعه خاصی ثبت نشده است.',
    printReportPdf: 'خروجی HTML گزارش',
    reportDownloaded: 'گزارش HTML دانلود شد',
    handoverChecklistTitle: 'چک‌لیست تحویل به شیفت بعد',
    nextGuardLabel: 'نام نگهبان تحویل‌گیرنده',
    nextGuardPlaceholder: 'مثلاً: علی اکبری',
    checkKeys: 'کلید درب‌ها، انبار و کانکس نگهبانی تحویل داده شد',
    checkGates: 'بازدید قفل درب‌های فرعی و روشنایی محوطه انجام شد',
    checkRadio: 'بی‌سیم، چراغ‌قوه و تجهیزات نگهبانی سالم تحویل شد',
    finalNotesLabel: 'یادداشت برای سرشیفت بعدی',
    finalNotesPlaceholder: 'نکات مهم برای شیفت بعدی (خودروهای باقی‌مانده، کار شبانه و...)',
    submittedBannerTitle: 'گزارش شیفت با موفقیت ثبت و ذخیره شد',
    submittedAtLabel: 'زمان ثبت',
    startNewShift: 'شروع شیفت جدید',
    confirmResetPrompt: 'آیا مطمئن هستید که می‌خواهید اطلاعات را برای شیفت جدید بازنشانی کنید؟',
    confirmResetYes: 'بله، شروع شیفت جدید',
  },
  en: {
    appTitle: 'Site Security',
    saved: 'Saved',
    saving: 'Saving...',
    selectProject: 'Select Project',
    steps: {
      1: 'Shift Info',
      2: 'Personnel',
      3: 'Machinery',
      4: 'Equipment',
      5: 'Incidents',
      6: 'Handover',
    },
    nextStep: 'Next Step',
    prevStep: 'Previous',
    confirmStep: 'Confirm',
    finalizeShift: 'Finalize',
    shiftFinalized: 'Finalized',
    exitConfirmedTitle: 'Data Confirmed & Saved',
    exitConfirmedDesc: 'All recorded shift data has been confirmed and saved. You have exited the step workflow.',
    returnToForm: 'Return to Form',
    // Step 1
    step1Title: 'Shift & Gate Information',
    step1Subtitle: 'Active guard details, assigned gate, and previous shift status',
    shiftStartTime: 'Shift Start Time',
    guardName: 'Guard / Shift Lead Name',
    tapToEdit: 'Tap to edit',
    autoFilled: 'Auto',
    setNow: 'Now',
    gateLabel: 'Gate / Entrance',
    gates: {
      main_gate: 'Main Gate',
      east_site_gate: 'East Site Gate',
      warehouse_gate: 'Warehouse Gate',
    },
    shiftTypeLabel: 'Shift Type',
    shifts: {
      morning: 'Morning',
      night: 'Night',
    },
    handoverCardTitle: 'Handover from Previous Shift',
    handoverNormal: 'Normal',
    handoverNormalDesc: 'All keys, gate perimeter, and shift log received in order.',
    handoverIssue: 'Issue Reported',
    handoverIssueDesc: 'Discrepancy, missing item, or follow-up issue noted.',
    handoverNotesLabel: 'Handover Notes (Optional)',
    handoverNotesPlaceholder: 'Note handed-over keys, gate checks, or any discrepancies...',
    gatePhotosTitle: 'Discrepancy Photos',
    gatePhotosSubtitle: 'Capture gate condition or shift logbook photo (optional)',
    // UploadBox
    picPrefix: 'Pic',
    capturePhoto: 'Tap camera',
    removePhoto: 'Remove photo',
    addMorePhoto: 'Add Photo',
    // Step 2
    step2Title: 'Personnel & Visitor Access',
    currentlyInsideLabel: 'Currently On-Site',
    personUnit: 'On-Site',
    addNewEntry: 'Log New Entry',
    searchPlaceholder: 'Search name, company, or pass ID...',
    filterAll: 'All',
    categories: {
      contractor: 'Contractor',
      contractor_representative: 'Contractor representative',
      supervisor: 'Supervisor',
      guest: 'Guest',
      visitor: 'Visitor',
    },
    statusInside: 'Inside Site',
    statusExited: 'Exited',
    entryTimeLabel: 'Entry',
    exitTimeLabel: 'Exit',
    passIdLabel: 'ID / Pass #',
    companyRoleLabel: 'Company / Role',
    hostPurposeLabel: 'Host / Purpose',
    markExit: 'Mark Exit',
    undoExit: 'Set Inside',
    edit: 'Edit',
    delete: 'Delete',
    noPersonnelMatch: 'No personnel match this filter',
    noPersonnelHint: 'Tap "Log New Entry" to record a new gate arrival.',
    // Modal
    addPersonModalTitle: 'Log New Gate Entry',
    editPersonModalTitle: 'Edit Access Record',
    entryModeLabel: 'Entry mode',
    singleEntryMode: 'Single entry',
    groupEntryMode: 'Group entry',
    personnelCountLabel: 'Personnel count',
    increasePersonnelCount: 'Increase personnel count',
    decreasePersonnelCount: 'Decrease personnel count',
    groupNameLabel: 'Person {number} full name *',
    groupSharedDetails: 'Category, company, purpose and entry time apply to everyone. Edit each person separately to add an ID or photos.',
    groupRequiredNamesError: 'Please enter every person’s full name.',
    saveGroupEntry: 'Log {count} people',
    fullNameLabel: 'Full Name *',
    fullNamePlaceholder: 'e.g., Eng. Saeed Karimi',
    categoryLabel: 'Category',
    nationalIdLabel: 'National ID / Pass Number',
    nationalIdPlaceholder: 'e.g., 0012345678 or Pass #104',
    companyPlaceholder: 'e.g., Sazeh Gostar Co. / Site Lead',
    hostPlaceholder: 'e.g., Eng. Rezaei — Structural Inspection',
    idPhotosTitle: 'ID Card / Entry Permit Photos',
    idPhotosSubtitle: 'Optional — quick capture via smartphone camera',
    saveEntry: 'Log Entry',
    updateEntry: 'Save Changes',
    cancel: 'Cancel',
    requiredNameError: 'Please enter the person’s full name.',
    // Step 3
    step3Title: 'Machinery & Vehicle Access',
    vehiclesInsideLabel: 'Vehicles On-Site',
    vehicleUnit: 'Active',
    addVehicle: 'Log Vehicle',
    vehicleTypeLabel: 'Vehicle / Machine Type',
    plateLabel: 'License Plate / Unit Code',
    driverLabel: 'Driver Name',
    cargoLabel: 'Cargo / Purpose',
    vehiclePhotosTitle: 'Plate & Waybill Photos',
    vehiclePhotosSubtitle: 'Capture waybill or cargo inspection photos at the gate',
    selectVehicleLabel: 'Select Vehicle',
    selectVehiclePlaceholder: 'Choose a vehicle...',
    selectVehicleToUploadHint: 'Select a vehicle from the list above to attach or view its photos.',
    noVehiclesAvailableHint: 'No vehicles logged yet. Log a vehicle first.',
    // Step 4
    step4Title: 'Equipment & Material Control',
    addEquipment: 'Log Equipment',
    itemNameLabel: 'Equipment / Material Description',
    quantityLabel: 'Quantity / Weight',
    directionIn: 'Inbound',
    directionOut: 'Outbound',
    permitApproved: 'Gate Pass Approved',
    permitPending: 'Pending Approval',
    carrierLabel: 'Carrier / Recipient',
    equipmentPhotosTitle: 'Gate Pass & Material Photos',
    equipmentPhotosSubtitle: 'Capture delivery slip or tool serial photos',
    // Step 5 (Special Events)
    eventTypeCardTitle: 'Event Type',
    addEvent: 'Add Event',
    eventPrefix: 'Event',
    eventTypes: {
      accident: 'Accident',
      technical: 'Technical',
      theft: 'Theft',
      financial: 'Financial',
    },
    eventTimeLabel: 'Time',
    eventStatusLabel: 'Follow-up Status',
    eventStatuses: {
      in_progress: 'In Progress',
      resolved: 'Resolved',
      urgent_action: 'Urgent Action Needed',
      closed: 'Closed',
    },
    eventLocationLabel: 'Location',
    eventLocationPlaceholder: 'e.g., East Site Gate — Material Yard Panel',
    eventImportanceLabel: 'Importance Level',
    importanceLevels: {
      1: 'Very Low',
      2: 'Low',
      3: 'Medium',
      4: 'High',
      5: 'Critical',
    },
    eventDescriptionLabel: 'Event / Accident Description',
    eventDescriptionPlaceholder:
      'Describe what happened, involved personnel, impact, and immediate actions taken...',
    incidentPhotosTitle: 'Event Evidence Photos',
    incidentPhotosSubtitle: 'Capture photo documentation attached to this event',
    // Step 6
    step6Title: 'Shift Summary & Handover',
    shiftSummaryTitle: 'Live Shift Overview',
    totalLoggedPeople: 'Total Personnel Logged',
    peopleStillInside: 'Currently On-Site',
    vehiclesInsideCount: 'Vehicles Still Inside',
    equipmentMovesCount: 'Equipment Entries',
    incidentsCount: 'Special Events Logged',
    loggedEventsSectionTitle: 'Special Events & Incidents Log',
    noEventsSummary: 'No special events logged.',
    printReportPdf: 'Export HTML Report',
    reportDownloaded: 'HTML Report Saved',
    handoverChecklistTitle: 'Outgoing Shift Checklist',
    nextGuardLabel: 'Incoming Guard Name',
    nextGuardPlaceholder: 'e.g., Ali Akbari',
    checkKeys: 'Gate, warehouse, and guardhouse keys handed over',
    checkGates: 'Perimeter locks and site lighting inspected',
    checkRadio: 'Two-way radio, flashlight, and gear checked',
    finalNotesLabel: 'Notes for Next Shift Lead',
    finalNotesPlaceholder: 'Vehicles remaining overnight, pending permits, or watch items...',
    submittedBannerTitle: 'Shift handover report saved successfully',
    submittedAtLabel: 'Logged at',
    startNewShift: 'Start New Shift',
    confirmResetPrompt: 'Reset all current shift entries and begin a fresh shift log?',
    confirmResetYes: 'Yes, Start New Shift',
  },
};
