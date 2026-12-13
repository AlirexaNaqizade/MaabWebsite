import type { Equipment } from './Equipment'
import type { EventRecord } from './EventRecord'
import type { Material } from './Material'
import type { RequestRecord } from './RequestRecord'
import type { WeatherData } from './WeatherData'

export interface ProjectDay {
  id: string
  projectId: string
  date: string
  weathersData: WeatherData | null
  equipments: Equipment[]
  materials: Material[]
  events: EventRecord[]
  requests: RequestRecord[]
  createdAtUtc: string
  updatedAtUtc: string
}
