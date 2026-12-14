import { assetStatus, hasReportAssetContent, readAssetRuntime } from '@/shared/components/report-asset/reportAssetDraft'
import type { AssetStatus, ReportAssetItem } from '@/shared/components/report-asset/reportAssetDraft'

export const machineStatus = assetStatus

export interface DayMachine {
  id: string
  name: string
  operatorName: string
  status: AssetStatus
  workDurationInSecond: number
  location: string | null
  description: string
  images: ReportAssetItem['images']
}

export type MachineDraft = ReportAssetItem

export function createMachineDraft(machine?: DayMachine): MachineDraft {
  const seconds = machine?.workDurationInSecond ?? 0
  return {
    id: machine?.id ?? Array.from(crypto.getRandomValues(new Uint8Array(12)),
      byte => byte.toString(16).padStart(2, '0')).join(''),
    name: machine?.name ?? '',
    operatorName: machine?.operatorName ?? '',
    status: machine?.status ?? machineStatus.active,
    hours: machine ? String(Math.floor(seconds / 3600)) : '',
    minutes: machine ? String(Math.floor(seconds / 60) % 60) : '',
    location: machine?.location ?? '',
    description: machine?.description ?? '',
    images: machine?.images ?? [],
  }
}

export function machineUpdate(draft: MachineDraft, original?: DayMachine, retry = false): DayMachine | undefined {
  const { id, name, operatorName, status, hours, minutes, location, description, images } = draft
  if (!original && !hasReportAssetContent(draft)) return
  if (!name.trim()) throw new Error('نام دستگاه را وارد کنید.')
  const enteredSeconds = readAssetRuntime(hours, minutes)

  // Keep seconds from the server when the displayed hours and minutes are unchanged.
  const originalSeconds = original?.workDurationInSecond ?? 0
  const workDurationInSecond = Math.floor(originalSeconds / 60) * 60 === enteredSeconds
    ? originalSeconds
    : enteredSeconds
  const update = { id, name, operatorName, status, workDurationInSecond, location, description, images }

  if (!retry && original && name === original.name && operatorName === original.operatorName
    && status === original.status && workDurationInSecond === originalSeconds
    && location === (original.location ?? '') && description === original.description
    && images === original.images) return

  return update
}
