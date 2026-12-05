export const activityStatusLabels = {
  active: 'در حال اجرا',
  planned: 'برنامه‌ریزی شده',
  stopped: 'متوقف',
  done: 'تکمیل شده',
}

export interface Activity {
  id: string
  code: string
  description: string
  taskDescription: string
  status: keyof typeof activityStatusLabels
  progress: number
}

// Running, Scheduled, Stopped, Done in the backend TaskStatus enum.
export const taskStatuses = ['active', 'planned', 'stopped', 'done'] as const
