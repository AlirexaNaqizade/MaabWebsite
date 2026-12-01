export const activityStatusLabels = {
  active: 'در حال اجرا',
  planned: 'برنامه‌ریزی شده',
  stopped: 'متوقف',
}

interface Activity {
  code: string
  description: string
  status: keyof typeof activityStatusLabels
}

export const exampleActivities: readonly Activity[] = [
  { code: 'C-101', description: 'اجرای فونداسیون بخش A', status: 'active' },
  { code: 'C-102', description: 'اجرای ستون‌های طبقه همکف', status: 'active' },
  { code: 'C-103', description: 'اجرای سقف تیرچه بلوک طبقه اول', status: 'planned' },
  { code: 'C-104', description: 'اجرای دیوارچینی داخلی', status: 'planned' },
  { code: 'C-105', description: 'نصب تأسیسات مکانیکی طبقه اول', status: 'stopped' },
]
