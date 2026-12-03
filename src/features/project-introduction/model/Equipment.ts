import type { ImageRef } from './ImageRef'

export interface Equipment {
  id: string | null
  projectIds: string[]
  name: string
  operators: string[]
  images: ImageRef[] | null
}
