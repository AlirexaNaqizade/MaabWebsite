import { reportFetch } from '@/shared/api/reportFetch'

export interface CreateMaterialRequest {
  type: 0 | 1 | 2
  persianName: string
}

export async function createMaterial(material: CreateMaterialRequest): Promise<void> {
  const response = await reportFetch('/api/Material/CreateMaterial', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(material),
  })

  if (!response.ok) throw new Error('Material creation failed')
}
