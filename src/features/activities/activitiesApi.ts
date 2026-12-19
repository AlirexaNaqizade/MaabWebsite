import { reportFetch } from '@/shared/api/reportFetch'
import { projectId } from '@/shared/projectConfig'
import type { DayTaskItem } from '@/shared/project-day'

interface AddTasksRequest {
  id: string
  dayTaskItems: (DayTaskItem & { id: string; code: string })[]
}

export async function addOrUpdateTasks(request: AddTasksRequest): Promise<void> {
  const response = await reportFetch('/api/ProjectDays/AddOrUpdateTasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  })

  if (!response.ok) throw new Error('Failed to save activity changes')
}

export interface ProjectTask {
  id: string
  code: string
  title: string
  description: string
  status: number
  progress: number
}

function isProjectTask(value: unknown): value is ProjectTask {
  return !!value && typeof value === 'object'
    && 'id' in value && typeof value.id === 'string'
    && 'code' in value && typeof value.code === 'string'
    && 'title' in value && typeof value.title === 'string'
    && 'description' in value && typeof value.description === 'string'
    && 'status' in value && typeof value.status === 'number' && Number.isInteger(value.status)
    && 'progress' in value && typeof value.progress === 'number' && Number.isFinite(value.progress)
}

export async function getProjectIncompleteTasks(signal: AbortSignal): Promise<ProjectTask[]> {
  const query = new URLSearchParams({ projectId })
  const response = await reportFetch(`/api/Task/GetProjectIncompleteTasks?${query}`, { signal })
  if (!response.ok) throw new Error('Failed to load incomplete project tasks')

  const tasks: unknown = await response.json()
  if (!Array.isArray(tasks) || !tasks.every(isProjectTask)) {
    throw new Error('Invalid incomplete project tasks response')
  }
  return tasks
}
