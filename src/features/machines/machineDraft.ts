import type { ImageRef } from '@/shared/project-day/model/ImageRef'

export const machineStatus = { active: 0, idle: 1, broken: 2 } as const
type MachineStatus = typeof machineStatus[keyof typeof machineStatus]

export interface DayMachine {
  id: string
  name: string
  operatorName: string
  status: MachineStatus
  workDurationInSecond: number
  location: string | null
  description: string
  images: (ImageRef | null)[]
}

export interface MachineDraft {
  id: string
  name: string
  operatorName: string
  status: MachineStatus
  hours: string
  minutes: string
  location: string
  description: string
  images: DayMachine['images']
}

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

function readRuntimePart(value: string) {
  const digits = value.trim().replace(/[۰-۹٠-٩]/g, digit => String(digit.charCodeAt(0) & 0xf))
  return /^\d*$/.test(digits) ? Number(digits) : NaN
}

export function machineUpdate(draft: MachineDraft, original?: DayMachine, retry = false): DayMachine | undefined {
  const { id, name, operatorName, status, hours, minutes, location, description, images } = draft
  if (!original && !images.some(Boolean) && status === machineStatus.active
    && ![name, operatorName, hours, minutes, location, description].some(value => value.trim())) return

  const hourCount = readRuntimePart(hours)
  const minuteCount = readRuntimePart(minutes)
  const enteredSeconds = hourCount * 3600 + minuteCount * 60
  if (!name.trim()) throw new Error('نام دستگاه را وارد کنید.')
  if (!Number.isSafeInteger(enteredSeconds) || minuteCount >= 60) {
    throw new Error('ساعت کارکرد را با عدد صحیح و دقیقه را از ۰ تا ۵۹ وارد کنید.')
  }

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
