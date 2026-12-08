import { projectId } from '@/shared/projectConfig'
import { weatherOptions } from './weatherOptions'
import type { CreateProjectDayRequest } from './model/CreateProjectDayRequest'
import type { ProjectDay } from './model/ProjectDay'
import type { WeatherData } from './model/WeatherData'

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
  return {
    ...value,
    weathersData: isWeatherData(weather) ? weather : null,
    workers: value.workers.map((worker) => ({
      ...worker,
      enterDates: readWorkerDate(worker.enterDates, 0),
      exitDates: readWorkerDate(worker.exitDates, -1),
    })),
  }
}

function readWorkerDate(value: unknown, legacyIndex: 0 | -1): string | null {
  const date: unknown = Array.isArray(value) ? value.at(legacyIndex) : value
  return typeof date === 'string' ? date : null
}

type ProjectDayResponse = Omit<ProjectDay, 'weathersData' | 'workers'> & {
  workers: (Omit<ProjectDay['workers'][number], 'enterDates' | 'exitDates'> & {
    enterDates: unknown
    exitDates: unknown
  })[]
}

function isProjectDay(value: unknown): value is ProjectDayResponse {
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

export async function createProjectDay({ weather, temperature, windSpeed }: WeatherData): Promise<ProjectDay> {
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
