import { projectId } from '@/shared/projectConfig'
import { weatherOptions } from './constants'
import type { ProjectIntroductionFormData } from './types'

type WeatherData = Pick<ProjectIntroductionFormData, 'weather' | 'temperature' | 'windSpeed'>

interface CreateProjectDayRequest {
  projectId: string
  weathersData: WeatherData
}

interface ImageRef {
  url: string
  caption: string | null
}

interface DayTaskItem {
  id: string | null
  description: string
  images: ImageRef[]
  progress: number
  status: number
}

interface DayWorker {
  id: string
  name: string
  enterDates: string[]
  exitDates: string[]
}

interface Machine {
  id: string | null
  name: string
  operators: string[]
  workDurationInSecond: number
  images: (ImageRef | null)[]
}

interface Equipment {
  id: string | null
  projectIds: string[]
  name: string
  operators: string[]
  images: ImageRef[] | null
}

interface Material {
  id: string | null
  type: string
  location: string
  images: ImageRef[]
}

interface EventRecord {
  id: string | null
  type: string
  time: string
  status: string
  importanceLevel: number
  description: string
}

interface RequestRecord {
  id: string | null
  type: string
  description: string
}

interface ProjectDay {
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

function isWeatherData(value: unknown): value is WeatherData {
  return !!value && typeof value === 'object'
    && 'weather' in value && weatherOptions.some(({ value: option }) => option === value.weather)
    && 'temperature' in value && Number.isFinite(value.temperature)
    && 'windSpeed' in value && typeof value.windSpeed === 'number'
    && Number.isFinite(value.windSpeed) && value.windSpeed >= 0
}

function readProjectDay(value: unknown): ProjectDay | undefined {
  if (!isProjectDay(value)) return

  const weather = 'weathersData' in value ? value.weathersData : undefined
  return { ...value, weathersData: isWeatherData(weather) ? weather : null }
}

function isProjectDay(value: unknown): value is Omit<ProjectDay, 'weathersData'> {
  return !!value && typeof value === 'object'
    && 'id' in value && typeof value.id === 'string' && value.id.length > 0
    && 'projectId' in value && typeof value.projectId === 'string'
    && 'date' in value && typeof value.date === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(value.date)
    && 'tasks' in value && Array.isArray(value.tasks)
    && 'workers' in value && Array.isArray(value.workers)
    && 'machines' in value && Array.isArray(value.machines)
    && 'equipments' in value && Array.isArray(value.equipments)
    && 'materials' in value && Array.isArray(value.materials)
    && 'events' in value && Array.isArray(value.events)
    && 'requests' in value && Array.isArray(value.requests)
    && 'createdAtUtc' in value && typeof value.createdAtUtc === 'string'
    && 'updatedAtUtc' in value && typeof value.updatedAtUtc === 'string'
}

export async function getLastProjectDay(): Promise<ProjectDay | null> {
  const query = new URLSearchParams({ projectId })
  const loadError = 'دریافت آخرین گزارش روزانه انجام نشد. دوباره تلاش کنید.'
  const response = await fetch(`/api/ProjectDays/GetLastProjectDay?${query}`).catch(() => {
    throw new Error(loadError)
  })

  if (!response.ok) throw new Error(loadError)
  if (response.status === 204) return null

  const result: unknown = await response.json().catch(() => {
    throw new Error(loadError)
  })
  if (result === null) return null
  const day = readProjectDay(result)
  if (day) return day
  throw new Error(loadError)
}

export async function createProjectDay({ weather, temperature, windSpeed }: ProjectIntroductionFormData): Promise<ProjectDay> {
  const body: CreateProjectDayRequest = {
    projectId,
    weathersData: { weather, temperature, windSpeed },
  }
  const saveError = 'ذخیره گزارش روزانه انجام نشد. دوباره تلاش کنید.'
  const response = await fetch('/api/ProjectDays/CreateProjectDay', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }).catch(() => {
    throw new Error(saveError)
  })

  if (!response.ok) throw new Error(saveError)

  const day = readProjectDay(await response.json().catch(() => null))
  if (!day) {
    throw new Error(saveError)
  }

  return day
}

export async function updateDayWeather(id: string, weatherData: WeatherData): Promise<void> {
  const saveError = 'ذخیره وضعیت آب‌وهوا انجام نشد. دوباره تلاش کنید.'
  const response = await fetch(`/api/ProjectDays/${encodeURIComponent(id)}/weather`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(weatherData),
  }).catch(() => {
    throw new Error(saveError)
  })

  if (!response.ok) throw new Error(saveError)
}
