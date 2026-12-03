export const activityStatusLabels = {
  active: 'در حال اجرا',
  planned: 'برنامه‌ریزی شده',
  stopped: 'متوقف',
  done: 'تکمیل شده',
}

export interface Activity {
  code: string
  description: string
  status: keyof typeof activityStatusLabels
  progress?: number
}

export const initialActivities: readonly Activity[] = [
  { code: '', description: '', status: 'active' },
  { code: '', description: '', status: 'active' },
  { code: '', description: '', status: 'planned' },
  { code: '', description: '', status: 'planned' },
  { code: '', description: '', status: 'stopped' },
]
