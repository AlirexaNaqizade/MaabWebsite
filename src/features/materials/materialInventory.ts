interface InventoryMaterial {
  name: string
  unit: string
  stock: number
}

interface InventoryMovement {
  material: number
  delta: number
  mode?: MovementMode
  reason?: string
  image: string
  date: string
}

export type MovementMode = 'add' | 'consume' | 'outgoing'

interface Inventory {
  materials: InventoryMaterial[]
  movements: InventoryMovement[]
}

const storageKey = 'maab-material-inventory-v1'
const initialInventory: Inventory = {
  materials: [
    { name: 'بتن آماده عیار ۳۵۰ (میکسر)', unit: 'متر مکعب', stock: 54000 },
    { name: 'میلگرد آجدار', unit: 'کیلوگرم', stock: 1240000 },
    { name: 'سیمان تیپ ۲', unit: 'کیسه', stock: 86000 },
  ],
  movements: [],
}

function isMaterial(value: unknown): value is InventoryMaterial {
  return typeof value === 'object' && value !== null
    && 'name' in value && typeof value.name === 'string'
    && 'unit' in value && typeof value.unit === 'string'
    && 'stock' in value && typeof value.stock === 'number'
    && Number.isSafeInteger(value.stock) && value.stock >= 0
}

function isMovement(value: unknown): value is InventoryMovement {
  return typeof value === 'object' && value !== null
    && 'material' in value && Number.isSafeInteger(value.material)
    && 'delta' in value && Number.isSafeInteger(value.delta)
    && (!('mode' in value) || value.mode === 'add' || value.mode === 'consume' || value.mode === 'outgoing')
    && (!('reason' in value) || typeof value.reason === 'string')
    && 'image' in value && typeof value.image === 'string'
    && 'date' in value && typeof value.date === 'string'
}

export function readInventory(): Inventory {
  try {
    const saved = localStorage.getItem(storageKey)
    const value: unknown = saved && JSON.parse(saved)
    if (typeof value === 'object' && value !== null
      && 'materials' in value && Array.isArray(value.materials) && value.materials.length > 0
      && value.materials.every(isMaterial)
      && 'movements' in value && Array.isArray(value.movements) && value.movements.every(isMovement)) {
      return { materials: value.materials, movements: value.movements }
    }
  } catch {
    // Use the starting stock if saved inventory is unavailable.
  }
  return initialInventory
}

export function recordMovement(movement: Omit<InventoryMovement, 'date'>) {
  const inventory = readInventory()
  const stock = inventory.materials[movement.material]?.stock + movement.delta
  if (!Number.isSafeInteger(movement.delta) || movement.delta === 0 || !Number.isSafeInteger(stock) || stock < 0) {
    return { inventory, saved: false }
  }

  const next: Inventory = {
    materials: inventory.materials.map((item, index) => index === movement.material ? { ...item, stock } : item),
    movements: [...inventory.movements, { ...movement, date: new Date().toISOString() }],
  }
  localStorage.setItem(storageKey, JSON.stringify(next))
  return { inventory: next, saved: true }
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
