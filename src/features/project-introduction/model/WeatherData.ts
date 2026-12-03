import type { ProjectIntroductionFormData } from '../types'

export type WeatherData = Pick<ProjectIntroductionFormData, 'weather' | 'temperature' | 'windSpeed'>
