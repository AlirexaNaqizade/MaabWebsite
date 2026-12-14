import type { ImageRef } from '@/shared/project-day/model/ImageRef'

export interface MaterialCardFields {
  type: string
  arrivalTime: string
  unit: string
  receivedQuantity: string
  usedQuantity: string
  location: string
}

export interface MaterialCardDraft extends MaterialCardFields {
  id: string
  images: (ImageRef | null)[]
}

export const sampleMaterials: MaterialCardDraft[] = [
  {
    id: '1',
    type: 'بتن آماده عیار ۳۵۰ (میکسر)',
    arrivalTime: '08:15',
    unit: 'متر مکعب',
    receivedQuantity: '۱۲۰',
    usedQuantity: '۶۶',
    location: 'فونداسیون پایه شرقی، محور ۳ تا ۵',
    images: [],
  },
  {
    id: '2',
    type: 'میلگرد آجدار',
    arrivalTime: '09:30',
    unit: 'کیلوگرم',
    receivedQuantity: '۸۰۰',
    usedQuantity: '۳۲۰',
    location: 'آرماتوربندی فونداسیون',
    images: [],
  },
  {
    id: '3',
    type: 'ماسه شسته',
    arrivalTime: '10:45',
    unit: 'متر مکعب',
    receivedQuantity: '۲۵',
    usedQuantity: '۱۰',
    location: 'محوطه کارگاه',
    images: [],
  },
]

function readQuantity(value: string) {
  const digits = '۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩'
  const normalized = value.trim()
    .replace(/[۰-۹٠-٩]/g, digit => String(digits.indexOf(digit) % 10))
    .replace('٫', '.')
  const quantity = Number(normalized)
  return /^\d*(?:\.\d+)?$/.test(normalized) && Number.isFinite(quantity) ? quantity : 0
}

export function getUsageRatio({ receivedQuantity, usedQuantity }: MaterialCardDraft) {
  const received = readQuantity(receivedQuantity)
  const ratio = received > 0 ? readQuantity(usedQuantity) / received : 0
  return Number.isFinite(ratio) ? ratio : 0
}
