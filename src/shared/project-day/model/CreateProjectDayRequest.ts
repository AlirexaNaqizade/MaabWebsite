import type { WeatherData } from './WeatherData'

export interface CreateProjectDayRequest {
  projectId: string
  weathersData: WeatherData
}
