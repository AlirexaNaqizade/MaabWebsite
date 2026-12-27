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

export interface AddMaterialEnterRequest {
  date: string
  images: string[]
  description: string
  amount: number
  dayId: string
  projectMaterialId: string
}

export async function addMaterialEnter(entry: AddMaterialEnterRequest): Promise<void> {
  const response = await reportFetch('/api/Material/AddMaterialEnter', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...entry, projectId }),
  })

  if (!response.ok) throw new Error('Material addition failed')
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
  projectId: string
  persianName: string
  amount: number
  type: number
  units: MaterialUnit[]
}

type ProjectMaterialResponse = Omit<ProjectMaterial, 'units'> & { units?: MaterialUnit[] | null }

function isMaterialUnit(value: unknown): value is MaterialUnit {
  return typeof value === 'object' && value !== null
    && 'persianName' in value && typeof value.persianName === 'string'
    && 'multiplier' in value && typeof value.multiplier === 'number' && Number.isFinite(value.multiplier)
}

function isProjectMaterialResponse(value: unknown): value is ProjectMaterialResponse {
  return typeof value === 'object' && value !== null
    && 'id' in value && typeof value.id === 'string' && value.id !== ''
    && 'projectId' in value && typeof value.projectId === 'string'
    && 'persianName' in value && typeof value.persianName === 'string'
    && 'amount' in value && typeof value.amount === 'number' && Number.isFinite(value.amount)
    && 'type' in value && typeof value.type === 'number' && Number.isInteger(value.type)
    && (!('units' in value) || value.units === null || (Array.isArray(value.units) && value.units.every(isMaterialUnit)))
}

export async function getProjectMaterials(signal: AbortSignal): Promise<ProjectMaterial[]> {
  const query = new URLSearchParams({ projectId })
  const response = await reportFetch(`/api/Material/GetProjectMaterials?${query}`, { signal })
  if (!response.ok) throw new Error('Failed to load project materials')

  const materials: unknown = await response.json()
  if (!Array.isArray(materials) || !materials.every(isProjectMaterialResponse)) {
    throw new Error('Invalid project materials response')
  }
  return materials.map(material => ({ ...material, units: material.units ?? [] }))
}
