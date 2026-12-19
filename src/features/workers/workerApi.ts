import { reportFetch } from '@/shared/api/reportFetch'
import { projectId } from '@/shared/projectConfig'
import type { DayWorker } from '@/shared/project-day'

export interface WorkerInput {
  name: string
  familyName: string
  code: string
  phoneNumber: string
  email: string
  type: string
}

type WorkerIdentity = Pick<WorkerInput, 'name' | 'familyName' | 'code'>

export function isDayWorker(value: unknown): value is DayWorker {
  return !!value && typeof value === 'object'
    && 'id' in value && typeof value.id === 'string' && value.id.length > 0
    && 'code' in value && typeof value.code === 'string'
    && 'name' in value && typeof value.name === 'string'
    && (!('familyName' in value) || value.familyName === null || typeof value.familyName === 'string')
    && (!('isPresent' in value) || value.isPresent === null || typeof value.isPresent === 'boolean')
    && 'enterDates' in value && (value.enterDates === null || typeof value.enterDates === 'string')
    && 'exitDates' in value && (value.exitDates === null || typeof value.exitDates === 'string')
}

export async function getDayWorkers(dayId: string, signal: AbortSignal): Promise<DayWorker[]> {
  const query = new URLSearchParams({ dayId })
  const response = await reportFetch(`/api/ProjectDays/GetDayWorkers?${query}`, { signal })
  if (!response.ok) throw new Error('Failed to load day workers')

  const workers: unknown = await response.json()
  if (!Array.isArray(workers) || !workers.every(isDayWorker)) {
    throw new Error('Invalid day workers response')
  }
  return workers
}

export async function addDayWorkers(dayId: string, dayWorkers: readonly DayWorker[]): Promise<void> {
  const response = await reportFetch('/api/ProjectDays/AddWorkers', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id: dayId, dayWorkers }),
  })
  if (!response.ok) throw new Error('Day worker changes failed to save')
}

export async function deleteDayWorkerByCode(dayId: string, code: string): Promise<void> {
  const query = new URLSearchParams({ dayId, code })
  const response = await reportFetch(`/api/ProjectDays/DeleteDayWorkerByCode?${query}`, { method: 'DELETE' })
  if (!response.ok) throw new Error('Day worker deletion failed')
}

export async function createWorkerAndAddToProject(worker: WorkerInput): Promise<WorkerIdentity> {
  const response = await reportFetch('/api/Worker/CreateWorkerAndAddToProject', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ projectId, worker }),
  })

  if (!response.ok) throw new Error('Worker creation failed')

  const savedWorker: unknown = await response.json()
  if (!savedWorker || typeof savedWorker !== 'object'
    || !('id' in savedWorker) || typeof savedWorker.id !== 'string' || !savedWorker.id
    || !('name' in savedWorker) || typeof savedWorker.name !== 'string'
    || !('familyName' in savedWorker) || typeof savedWorker.familyName !== 'string'
    || !('code' in savedWorker) || typeof savedWorker.code !== 'string') {
    throw new Error('Invalid worker response')
  }
  const { name, familyName, code } = savedWorker
  return { name, familyName, code }
}

export async function addDayWorker(dayId: string, id: string, worker: WorkerIdentity): Promise<DayWorker> {
  const { name, familyName, code } = worker
  const response = await reportFetch('/api/ProjectDays/AddWorker', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      id: dayId,
      dayWorker: { id, name, familyName, code, enterDates: null, exitDates: null },
    }),
  })
  if (!response.ok) throw new Error('Day worker assignment failed')

  const dayWorker: unknown = await response.json()
  if (!isDayWorker(dayWorker)) throw new Error('Invalid day worker response')
  return dayWorker
}
