import type { DayTaskItem } from './DayTaskItem'
import type { DayWorker } from './DayWorker'
import type { Equipment } from './Equipment'
import type { EventRecord } from './EventRecord'
import type { Machine } from './Machine'
import type { Material } from './Material'
import type { RequestRecord } from './RequestRecord'
import type { WeatherData } from './WeatherData'

export interface ProjectDay {
  id: string
  projectId: string
  date: string
  weathersData: WeatherData | null
  tasks: DayTaskItem[]
  workers: DayWorker[]
  machines: Machine[]
  equipments: Equipment[]
  materials: Material[]
  events: EventRecord[]
  requests: RequestRecord[]
  createdAtUtc: string
  updatedAtUtc: string
}
