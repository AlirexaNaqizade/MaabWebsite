import type { ImageRef } from './ImageRef'

export interface Material {
  id: string | null
  type: string
  location: string
  images: ImageRef[]
}
