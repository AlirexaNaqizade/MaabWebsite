import type { AssetStatus, ReportAssetItem } from '@/shared/components/report-asset/reportAssetDraft'

export interface DayEquipmentInput {
  name: string
  operatorName: string
  status: AssetStatus
  workDurationInSecond: number
  location: string
  description: string
  images: ReportAssetItem['images']
}

export async function addDayEquipments(id: string, dayEquipments: DayEquipmentInput[]): Promise<void> {
  const saveError = 'ذخیره تغییرات تجهیزات انجام نشد. دوباره تلاش کنید.'
  const response = await fetch('/api/ProjectDays/AddDayEquipments', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, dayEquipments }),
  }).catch(() => {
    throw new Error(saveError)
  })

  if (!response.ok) throw new Error(saveError)
}
