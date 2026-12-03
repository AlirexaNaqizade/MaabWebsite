import type { weatherOptions } from '../weatherOptions'

export interface WeatherData {
  weather: (typeof weatherOptions)[number]['value']
  temperature: number
  windSpeed: number
}
