import type { ImageRef } from './ImageRef'

export interface Machine {
  id: string | null
  name: string
  operators: string[]
  workDurationInSecond: number
  images: (ImageRef | null)[]
}
