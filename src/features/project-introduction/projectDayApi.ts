import type { ProjectIntroductionFormData } from './types'

interface CreateProjectDayRequest {
  projectId: string
  weathersData: Pick<ProjectIntroductionFormData, 'weather' | 'temperature' | 'windSpeed'>
}

interface ProjectDay {
  id: string
  date: string
}

function isProjectDay(value: unknown): value is ProjectDay {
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
  if (result === null || isProjectDay(result)) return result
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

  const result: unknown = await response.json().catch(() => null)
  if (!isProjectDay(result)) {
    throw new Error(saveError)
  }

  return result
}
