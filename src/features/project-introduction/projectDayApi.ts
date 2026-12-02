import { weatherOptions } from './constants'
import type { ProjectIntroductionFormData } from './types'

type WeatherData = Pick<ProjectIntroductionFormData, 'weather' | 'temperature' | 'windSpeed'>

interface CreateProjectDayRequest {
  projectId: string
  weathersData: WeatherData
}

interface ProjectDay {
  id: string
  date: string
  weathersData?: WeatherData | null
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
  return { id: value.id, date: value.date, weathersData: isWeatherData(weather) ? weather : null }
}

function isProjectDay(value: unknown): value is Pick<ProjectDay, 'id' | 'date'> {
  return !!value && typeof value === 'object'
    && 'id' in value && typeof value.id === 'string' && value.id.length > 0
    && 'date' in value && typeof value.date === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(value.date)
}

function getProjectId(): string {
  const projectId = "asfjkasdjksajdkasd"
  if (!projectId) {
    throw new Error('شناسه پروژه تنظیم نشده است.')
  }
  return projectId
}

export async function getLastProjectDay(): Promise<ProjectDay | null> {
  const query = new URLSearchParams({ projectId: getProjectId() })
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
    projectId: getProjectId(),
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
