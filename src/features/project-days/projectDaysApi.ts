import { reportFetch } from '@/shared/api/reportFetch'
import { readProjectDay } from '@/shared/project-day'
import type { DayTaskItem, DayWorker, ProjectDay } from '@/shared/project-day'
import type { EventRecord } from '@/shared/project-day/model/EventRecord'
import type { ImageRef } from '@/shared/project-day/model/ImageRef'
import type { Material } from '@/shared/project-day/model/Material'
import type { RequestRecord } from '@/shared/project-day/model/RequestRecord'
import { projectId } from '@/shared/projectConfig'

type DayAsset = {
  id: string | null
  name: string | null
  operatorName: string | null
  workDurationInSecond: number
  location: string | null
  description: string | null
  images: (ImageRef | null)[] | null
  status: number
}

type ReportWorker = Omit<DayWorker, 'id' | 'code'> & { id: string | null; code: string | null }
type ReportTask = DayTaskItem & { code: string | null }

export interface ProjectDayWithDetails {
  projectDay: ProjectDay
  workers: ReportWorker[]
  machines: DayAsset[]
  tasks: ReportTask[]
  equipments: DayAsset[]
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isNullableString(value: unknown): value is string | null {
  return typeof value === 'string' || value === null
}

function isNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

function isList<T>(value: unknown, isItem: (item: unknown) => item is T): value is T[] {
  return Array.isArray(value) && value.every(isItem)
}

function isImage(value: unknown): value is ImageRef {
  return isRecord(value) && typeof value.url === 'string' && isNullableString(value.caption)
}

function isOptionalImage(value: unknown): value is ImageRef | null {
  return value === null || isImage(value)
}

function isAsset(value: unknown): value is DayAsset {
  return isRecord(value) && isNullableString(value.id) && isNullableString(value.name)
    && isNullableString(value.operatorName) && isNumber(value.workDurationInSecond)
    && isNullableString(value.location) && isNullableString(value.description)
    && (value.images === null || isList(value.images, isOptionalImage)) && isNumber(value.status)
}

function isWorker(value: unknown): value is ReportWorker {
  return isRecord(value) && isNullableString(value.id) && isNullableString(value.code)
    && typeof value.name === 'string' && isNullableString(value.familyName)
    && (typeof value.isPresent === 'boolean' || value.isPresent === null)
    && isNullableString(value.enterDates) && isNullableString(value.exitDates)
}

function isTask(value: unknown): value is ReportTask {
  return isRecord(value) && isNullableString(value.id) && isNullableString(value.code)
    && typeof value.description === 'string' && isList(value.images, isImage)
    && isNumber(value.status) && isNumber(value.progress)
}

function isMaterial(value: unknown): value is Material {
  return isRecord(value) && isNullableString(value.id) && typeof value.type === 'string'
    && typeof value.location === 'string' && isList(value.images, isImage)
}

function isEvent(value: unknown): value is EventRecord {
  return isRecord(value) && isNullableString(value.id) && typeof value.type === 'string'
    && typeof value.time === 'string' && typeof value.status === 'string'
    && typeof value.description === 'string' && isNumber(value.importanceLevel)
}

function isRequest(value: unknown): value is RequestRecord {
  return isRecord(value) && isNullableString(value.id) && typeof value.type === 'string'
    && typeof value.description === 'string'
}

function readDayWithDetails(value: unknown): ProjectDayWithDetails {
  if (!isRecord(value)) throw new Error('Invalid project day details')

  const projectDay = readProjectDay(value.projectDay)
  if (!projectDay || !Number.isFinite(Date.parse(projectDay.date))
    || !isList(projectDay.materials, isMaterial) || !isList(projectDay.events, isEvent)
    || !isList(projectDay.requests, isRequest) || !isList(value.workers, isWorker)
    || !isList(value.machines, isAsset) || !isList(value.tasks, isTask) || !isList(value.equipments, isAsset)) {
    throw new Error('Invalid project day details')
  }
  const { workers, machines, tasks, equipments } = value
  return { projectDay, workers, machines, tasks, equipments }
}

export async function getProjectDaysWithDetails(signal: AbortSignal): Promise<ProjectDayWithDetails[]> {
  const query = new URLSearchParams({ projectId })
  const response = await reportFetch(`/api/ProjectDays/GetProjectDaysWithDetails?${query}`, { signal })
  if (!response.ok) throw new Error('Failed to load project day details')

  const result: unknown = await response.json()
  if (!Array.isArray(result)) throw new Error('Invalid project days response')

  return result.map(readDayWithDetails)
}
