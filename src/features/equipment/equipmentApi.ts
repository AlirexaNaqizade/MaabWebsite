import { reportFetch } from '@/shared/api/reportFetch'
import { assetStatus } from '@/shared/components/report-asset/reportAssetDraft'
import type { AssetStatus, ReportAssetItem } from '@/shared/components/report-asset/reportAssetDraft'
import type { ImageRef } from '@/shared/project-day/model/ImageRef'

export interface DayEquipmentInput {
  id: string
  name: string
  operatorName: string
  status: AssetStatus
  workDurationInSecond: number
  location: string
  description: string
  images: ReportAssetItem['images']
}

export type DayEquipment = Omit<DayEquipmentInput, 'location'> & { location: string | null }

function isImageRef(value: unknown): value is ImageRef {
  return !!value && typeof value === 'object'
    && 'url' in value && typeof value.url === 'string'
    && 'caption' in value && (value.caption === null || typeof value.caption === 'string')
}

function isDayEquipment(value: unknown): value is DayEquipment {
  return !!value && typeof value === 'object'
    && 'id' in value && typeof value.id === 'string' && value.id !== ''
    && 'name' in value && typeof value.name === 'string'
    && 'operatorName' in value && typeof value.operatorName === 'string'
    && 'status' in value && Object.values(assetStatus).some(status => status === value.status)
    && 'workDurationInSecond' in value && typeof value.workDurationInSecond === 'number'
    && Number.isSafeInteger(value.workDurationInSecond) && value.workDurationInSecond >= 0
    && 'location' in value && (value.location === null || typeof value.location === 'string')
    && 'description' in value && typeof value.description === 'string'
    && 'images' in value && Array.isArray(value.images)
    && value.images.every(image => image === null || isImageRef(image))
}

export async function getDayEquipments(dayId: string, signal: AbortSignal): Promise<DayEquipment[]> {
  const query = new URLSearchParams({ dayId })
  const response = await reportFetch(`/api/ProjectDays/GetDayEquipments?${query}`, { signal })
  if (!response.ok) throw new Error('Failed to load day equipment')

  const equipment: unknown = await response.json()
  if (!Array.isArray(equipment) || !equipment.every(isDayEquipment)) {
    throw new Error('Invalid day equipment response')
  }
  return equipment
}

export async function addDayEquipments(id: string, dayEquipments: DayEquipmentInput[]): Promise<void> {
  const saveError = 'ذخیره تغییرات تجهیزات انجام نشد. دوباره تلاش کنید.'
  const response = await reportFetch('/api/ProjectDays/AddDayEquipments', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, dayEquipments }),
  }).catch(() => {
    throw new Error(saveError)
  })

  if (!response.ok) throw new Error(saveError)
}

export async function deleteDayEquipment(dayId: string, equipmentId: string): Promise<void> {
  const query = new URLSearchParams({ dayId, equipmentId })
  const response = await reportFetch(`/api/Projects/DeleteDayEquipment?${query}`, { method: 'DELETE' })
  if (!response.ok && response.status !== 404) throw new Error('Failed to delete day equipment')
}
