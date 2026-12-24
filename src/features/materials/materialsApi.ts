import { reportFetch } from '@/shared/api/reportFetch'
import { projectId } from '@/shared/projectConfig'

export interface MaterialUnit {
  persianName: string
  multiplier: number
}

export interface CreateMaterialRequest {
  type: 0 | 1 | 2
  persianName: string
  units: MaterialUnit[]
}

export interface CreateProjectMaterialRequest extends CreateMaterialRequest {
  projectId: string
  amount: number
}

export async function createMaterial(material: CreateMaterialRequest): Promise<void> {
  const response = await reportFetch('/api/Material/CreateMaterial', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(material),
  })

  if (!response.ok) throw new Error('Material creation failed')
}

export async function createProjectMaterial(material: Omit<CreateProjectMaterialRequest, 'projectId'>): Promise<void> {
  const request: CreateProjectMaterialRequest = { ...material, projectId }
  const response = await reportFetch('/api/Material/CreateProjectMaterial', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  })

  if (!response.ok) throw new Error('Project material creation failed')
}

export interface ProjectMaterial {
  id: string
  persianName: string
  amount: number
  type: number
}

function isProjectMaterial(value: unknown): value is ProjectMaterial {
  return typeof value === 'object' && value !== null
    && 'id' in value && typeof value.id === 'string' && value.id !== ''
    && 'persianName' in value && typeof value.persianName === 'string'
    && 'amount' in value && typeof value.amount === 'number' && Number.isFinite(value.amount)
    && 'type' in value && typeof value.type === 'number' && Number.isInteger(value.type)
}

export async function getProjectMaterials(signal: AbortSignal): Promise<ProjectMaterial[]> {
  const query = new URLSearchParams({ projectId })
  const response = await reportFetch(`/api/Material/GetProjectMaterials?${query}`, { signal })
  if (!response.ok) throw new Error('Failed to load project materials')

  const materials: unknown = await response.json()
  if (!Array.isArray(materials) || !materials.every(isProjectMaterial)) {
    throw new Error('Invalid project materials response')
  }
  return materials
}
