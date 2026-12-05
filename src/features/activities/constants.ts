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
