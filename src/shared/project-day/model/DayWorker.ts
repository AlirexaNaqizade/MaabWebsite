export interface DayWorker {
  id: string
  code: string
  name: string
  familyName?: string | null
  isPresent?: boolean | null
  enterDates: string | null
  exitDates: string | null
}
