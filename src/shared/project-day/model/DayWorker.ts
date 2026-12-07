export interface DayWorker {
  id: string
  name: string
  familyName?: string | null
  enterDates: string[] | null
  exitDates: string[] | null
}
