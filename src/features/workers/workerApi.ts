import { projectId } from '@/shared/projectConfig'

export interface WorkerInput {
  name: string
  familyName: string
  code: string
  phoneNumber: string
  email: string
  type: string
}

export interface ProjectWorker {
  id: string
  name: string
  familyName: string
}

function isProjectWorker(value: unknown): value is ProjectWorker {
  return !!value && typeof value === 'object'
    && 'id' in value && typeof value.id === 'string' && value.id.length > 0
    && 'name' in value && typeof value.name === 'string'
    && 'familyName' in value && typeof value.familyName === 'string'
}

export async function getProjectWorkers(signal: AbortSignal): Promise<ProjectWorker[]> {
  const query = new URLSearchParams({ projectId })
  const response = await fetch(`/api/Worker/GetProjectWorkers?${query}`, { signal })
  if (!response.ok) throw new Error('Failed to load project workers')

  const workers: unknown = await response.json()
  if (!Array.isArray(workers) || !workers.every(isProjectWorker)) {
    throw new Error('Invalid project workers response')
  }
  return workers
}

export async function createWorkerAndAddToProject(worker: WorkerInput): Promise<void> {
  const response = await fetch('/api/Worker/CreateWorkerAndAddToProject', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ projectId, worker }),
  })

  if (!response.ok) throw new Error('Worker creation failed')

  const savedWorker: unknown = await response.json()
  if (!savedWorker || typeof savedWorker !== 'object' || !('id' in savedWorker) ||
      typeof savedWorker.id !== 'string' || !savedWorker.id) {
    throw new Error('Invalid worker response')
  }
}
