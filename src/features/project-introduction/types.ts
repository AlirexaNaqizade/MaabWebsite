import type { WeatherData } from '@/shared/project-day'

export interface ProjectIntroductionFormData extends WeatherData {
  location: string
}

export interface ProjectIntroductionReportState extends ProjectIntroductionFormData {
  projectDayId: string
  projectDayDate: string
}

export type ProjectIntroductionDraft = Record<keyof ProjectIntroductionFormData, string>
