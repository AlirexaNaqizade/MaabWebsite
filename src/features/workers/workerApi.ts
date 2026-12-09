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

function isDayWorker(value: unknown): value is DayWorker {
  return !!value && typeof value === 'object'
    && 'id' in value && typeof value.id === 'string' && value.id.length > 0
    && 'name' in value && typeof value.name === 'string'
    && (!('familyName' in value) || value.familyName === null || typeof value.familyName === 'string')
    && 'enterDates' in value && (value.enterDates === null || typeof value.enterDates === 'string')
    && 'exitDates' in value && (value.exitDates === null || typeof value.exitDates === 'string')
}

export async function getDayWorkers(dayId: string, signal: AbortSignal): Promise<DayWorker[]> {
  const query = new URLSearchParams({ dayId })
  const response = await fetch(`/api/ProjectDays/GetDayWorkers?${query}`, { signal })
  if (!response.ok) throw new Error('Failed to load day workers')

  const workers: unknown = await response.json()
  if (!Array.isArray(workers) || !workers.every(isDayWorker)) {
    throw new Error('Invalid day workers response')
  }
  return workers
}

export async function createWorkerAndAddToProject(worker: WorkerInput): Promise<void> {
  const response = await fetch('/api/Worker/CreateWorkerAndAddToProject', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ projectId, worker }),
  })

  if (!response.ok) throw new Error('Worker creation failed')

  const savedWorker: unknown = await response.json()
  if (!savedWorker || typeof savedWorker !== 'object' || !('id' in savedWorker) ||
      typeof savedWorker.id !== 'string' || !savedWorker.id) {
    throw new Error('Invalid worker response')
  }
}
