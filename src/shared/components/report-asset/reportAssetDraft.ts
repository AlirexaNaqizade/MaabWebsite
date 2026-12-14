import type { ImageRef } from '@/shared/project-day/model/ImageRef'

export const assetStatus = { active: 0, idle: 1, broken: 2 } as const
export type AssetStatus = typeof assetStatus[keyof typeof assetStatus]

export interface ReportAssetFields {
  name: string
  operatorName: string
  status: AssetStatus
  hours: string
  minutes: string
  location: string
  description: string
}

export interface ReportAssetItem extends ReportAssetFields {
  id: string
  images: (ImageRef | null)[]
}

export function hasReportAssetContent({
  name, operatorName, status, hours, minutes, location, description, images,
}: ReportAssetItem): boolean {
  return images.some(Boolean) || status !== assetStatus.active
    || [name, operatorName, hours, minutes, location, description].some(value => value.trim() !== '')
}

function readRuntimePart(value: string): number {
  const digits = value.trim().replace(/[۰-۹٠-٩]/g, digit => String(digit.charCodeAt(0) & 0xf))
  return /^\d*$/.test(digits) ? Number(digits) : NaN
}

export function readAssetRuntime(hours: string, minutes: string): number {
  const minuteCount = readRuntimePart(minutes)
  const seconds = readRuntimePart(hours) * 3600 + minuteCount * 60
  if (!Number.isSafeInteger(seconds) || minuteCount >= 60) {
    throw new Error('ساعت کارکرد را با عدد صحیح و دقیقه را از ۰ تا ۵۹ وارد کنید.')
  }
  return seconds
}
