import { reportFetch } from '@/shared/api/reportFetch'
import { projectId } from '@/shared/projectConfig'

interface CreateTaskItemInput {
  code: string
  title: string
  description: string
  startDate: string
  endDate: string
}

export async function createTaskItem(input: CreateTaskItemInput): Promise<void> {
  const response = await reportFetch('/api/Task/CreateTaskItem', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...input,
      projectId,
      startDate: input.startDate ? `${input.startDate}T00:00:00Z` : null,
      endDate: input.endDate ? `${input.endDate}T00:00:00Z` : null,
    }),
  })

  if (!response.ok) throw new Error('Task creation failed')

  const task: unknown = await response.json()
  if (!task || typeof task !== 'object' || !('id' in task) || typeof task.id !== 'string' || !task.id) {
    throw new Error('Invalid task response')
  }
}
