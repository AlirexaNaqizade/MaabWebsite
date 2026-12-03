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

export const initialActivities: readonly Activity[] = [
  { code: '', description: '', status: 'active' },
  { code: '', description: '', status: 'active' },
  { code: '', description: '', status: 'planned' },
  { code: '', description: '', status: 'planned' },
  { code: '', description: '', status: 'stopped' },
]
