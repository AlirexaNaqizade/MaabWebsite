import type { DayWorker } from '@/shared/project-day'

const projectTimeZone = 'Asia/Tehran'
const projectTimeFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: projectTimeZone,
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})
const projectOffsetFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: projectTimeZone,
  timeZoneName: 'longOffset',
})

export interface WorkerEdits {
  fullName?: string
  isPresent?: boolean
  arrival?: string
  departure?: string
}

export function formatWorkerTime(timestamp: string | null) {
  if (!timestamp) return ''

  const time = Date.parse(timestamp)
  return Number.isNaN(time) ? '' : projectTimeFormatter.format(time)
}

export function workerFullName({ name, familyName }: DayWorker) {
  return [name, familyName].filter(Boolean).join(' ')
}

export function workerAttendance(worker: DayWorker) {
  return worker.isPresent ?? (worker.enterDates || worker.exitDates ? true : undefined)
}

function splitWorkerName(fullName: string, { name, familyName }: DayWorker) {
  if (familyName && fullName.endsWith(` ${familyName}`)) {
    return { name: fullName.slice(0, -familyName.length - 1), familyName }
  }
  if (name && fullName.startsWith(`${name} `)) {
    return { name, familyName: fullName.slice(name.length + 1) }
  }
  const [firstName, ...surname] = fullName.split(/\s+/)
  return { name: firstName, familyName: surname.join(' ') }
}

function shiftTimestamp(date: string, time: string, nextDay = false) {
  if (!time) return null

  const wallTime = new Date(`${date}T${time}:00Z`)
  if (nextDay) wallTime.setUTCDate(wallTime.getUTCDate() + 1)
  const offset = projectOffsetFormatter.formatToParts(wallTime)
    .find(({ type }) => type === 'timeZoneName')?.value.slice(3)
  if (!offset) throw new Error('Missing project time zone offset')
  return new Date(`${wallTime.toISOString().slice(0, 19)}${offset}`).toISOString()
}

export function changedWorkerFields(worker: DayWorker, edits: WorkerEdits): WorkerEdits {
  const fullName = edits.fullName?.trim()
  return {
    fullName: fullName === workerFullName(worker) ? undefined : fullName,
    isPresent: edits.isPresent === workerAttendance(worker) ? undefined : edits.isPresent,
    arrival: edits.arrival === formatWorkerTime(worker.enterDates) ? undefined : edits.arrival,
    departure: edits.departure === formatWorkerTime(worker.exitDates) ? undefined : edits.departure,
  }
}

export function applyWorkerEdits(worker: DayWorker, changes: WorkerEdits, reportDate: string): DayWorker {
  const arrival = changes.arrival ?? formatWorkerTime(worker.enterDates)
  const departure = changes.departure ?? formatWorkerTime(worker.exitDates)

  return {
    ...worker,
    familyName: worker.familyName ?? '',
    ...changes.fullName !== undefined && splitWorkerName(changes.fullName, worker),
    isPresent: changes.isPresent ?? worker.isPresent,
    enterDates: changes.arrival === undefined ? worker.enterDates : shiftTimestamp(reportDate, arrival),
    exitDates: changes.departure === undefined
      ? worker.exitDates
      : shiftTimestamp(reportDate, departure, !!arrival && departure < arrival),
  }
}
