export interface EventRecord {
  id: string | null
  type: string
  time: string
  status: string
  importanceLevel: number
  description: string
}
