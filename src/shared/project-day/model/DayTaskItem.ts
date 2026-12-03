import type { ImageRef } from './ImageRef'

export interface DayTaskItem {
  id: string | null
  description: string
  images: ImageRef[]
  progress: number
  status: number
}
