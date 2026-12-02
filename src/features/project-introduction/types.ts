import type { weatherOptions } from './constants'

export interface ProjectIntroductionFormData {
  location: string
  weather: (typeof weatherOptions)[number]['value']
  temperature: number
  windSpeed: number
}

export type ProjectIntroductionDraft = Record<keyof ProjectIntroductionFormData, string>
