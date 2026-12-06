import { projectId } from '@/shared/projectConfig'

export interface WorkerInput {
  name: string
  familyName: string
  code: string
  phoneNumber: string
  email: string
  type: string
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
