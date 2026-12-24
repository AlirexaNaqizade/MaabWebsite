import { projectId } from '@/shared/projectConfig'
import type { ProjectMaterial } from './materialsApi'

interface InventoryMovement {
  materialId: string
  delta: number
  mode?: MovementMode
  reason?: string
  image: string
  date: string
}

export type MovementMode = 'add' | 'consume' | 'outgoing'

const storageKey = `maab-material-movements:${projectId}`
const materialUnits = ['متر مکعب', 'کیلوگرم', 'کیسه']

function isMovement(value: unknown): value is InventoryMovement {
  return typeof value === 'object' && value !== null
    && 'materialId' in value && typeof value.materialId === 'string'
    && 'delta' in value && Number.isSafeInteger(value.delta)
    && (!('mode' in value) || value.mode === 'add' || value.mode === 'consume' || value.mode === 'outgoing')
    && (!('reason' in value) || typeof value.reason === 'string')
    && 'image' in value && typeof value.image === 'string'
    && 'date' in value && typeof value.date === 'string'
}

export function readMovements(): InventoryMovement[] {
  try {
    const saved = localStorage.getItem(storageKey)
    const value: unknown = saved && JSON.parse(saved)
    if (Array.isArray(value) && value.every(isMovement)) return value
  } catch {
    // The fetched stock is still available if browser storage cannot be read.
  }
  return []
}

export function getInventory(materials: ProjectMaterial[], movements: InventoryMovement[]) {
  const changes = new Map<string, number>()
  for (const { materialId, delta } of movements) {
    changes.set(materialId, (changes.get(materialId) ?? 0) + delta)
  }

  return materials.map(material => ({
    id: material.id,
    name: material.persianName,
    unit: material.units[0]?.persianName ?? materialUnits[material.type] ?? '',
    stock: material.amount * 1000 + (changes.get(material.id) ?? 0),
  }))
}

export function recordMovement(material: ProjectMaterial, movement: Omit<InventoryMovement, 'date' | 'materialId'>) {
  const movements = readMovements()
  const [item] = getInventory([material], movements)
  const stock = item.stock + movement.delta
  if (!Number.isSafeInteger(movement.delta) || movement.delta === 0 || !Number.isFinite(stock) || stock < 0) {
    return { movements, saved: false }
  }

  const next = [...movements, { ...movement, materialId: material.id, date: new Date().toISOString() }]
  localStorage.setItem(storageKey, JSON.stringify(next))
  return { movements: next, saved: true }
}

export function readPhoto(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result)
      else reject(new Error('Unable to read image'))
    }
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}
