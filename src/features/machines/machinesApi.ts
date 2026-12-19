import { reportFetch } from '@/shared/api/reportFetch'
import type { ImageRef } from '@/shared/project-day/model/ImageRef'
import { machineStatus } from './machineDraft'
import type { DayMachine } from './machineDraft'

function isImageRef(value: unknown): value is ImageRef {
  return !!value && typeof value === 'object'
    && 'url' in value && typeof value.url === 'string'
    && 'caption' in value && (value.caption === null || typeof value.caption === 'string')
}

function isDayMachine(value: unknown): value is DayMachine {
  return !!value && typeof value === 'object'
    && 'id' in value && typeof value.id === 'string'
    && 'name' in value && typeof value.name === 'string'
    && 'operatorName' in value && typeof value.operatorName === 'string'
    && 'status' in value && Object.values(machineStatus).some(status => status === value.status)
    && 'workDurationInSecond' in value && typeof value.workDurationInSecond === 'number'
    && Number.isSafeInteger(value.workDurationInSecond) && value.workDurationInSecond >= 0
    && 'location' in value && (value.location === null || typeof value.location === 'string')
    && 'description' in value && typeof value.description === 'string'
    && 'images' in value && Array.isArray(value.images)
    && value.images.every(image => image === null || isImageRef(image))
}

export async function getDayMachines(dayId: string, signal: AbortSignal): Promise<DayMachine[]> {
  const query = new URLSearchParams({ dayId })
  const response = await reportFetch(`/api/ProjectDays/GetDayMachines?${query}`, { signal })
  if (!response.ok) throw new Error('Failed to load day machines')

  const machines: unknown = await response.json()
  if (!Array.isArray(machines) || !machines.every(isDayMachine)) {
    throw new Error('Invalid day machines response')
  }
  return machines
}

export async function addDayMachines(dayId: string, dayMachines: DayMachine[]): Promise<void> {
  const response = await reportFetch('/api/ProjectDays/AddMachines', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id: dayId, dayMachines }),
  })
  if (!response.ok) throw new Error('Day machine changes failed to save')
}

export async function deleteDayMachine(dayId: string, machineId: string): Promise<void> {
  const query = new URLSearchParams({ dayId, machineId })
  const response = await reportFetch(`/api/Projects/DeleteMachine?${query}`, { method: 'DELETE' })
  if (!response.ok && response.status !== 404) throw new Error('Failed to delete day machine')
}
