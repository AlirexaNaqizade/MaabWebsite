import { projectId } from '@/shared/projectConfig'
import type { Activity } from './constants'

// TaskStatus enum values from the API.
const taskStatuses = ['active', 'planned', 'stopped', 'done'] as const
type TaskStatus = 0 | 1 | 2 | 3

interface ProjectTask {
  code: string
  title: string
  description: string
  status: TaskStatus
  progress: number
}

function isProjectTask(value: unknown): value is ProjectTask {
  return value !== null && typeof value === 'object'
    && 'code' in value && typeof value.code === 'string'
    && 'title' in value && typeof value.title === 'string'
    && 'description' in value && typeof value.description === 'string'
    && 'status' in value && typeof value.status === 'number'
    && Number.isInteger(value.status) && value.status >= 0 && value.status < taskStatuses.length
    && 'progress' in value && typeof value.progress === 'number' && Number.isFinite(value.progress)
}

export async function getProjectIncompleteTasks(signal: AbortSignal): Promise<Activity[]> {
  const query = new URLSearchParams({ projectId })
  const response = await fetch(`/api/Task/GetProjectIncompleteTasks?${query}`, { signal })
  if (!response.ok) throw new Error(`GetProjectIncompleteTasks returned ${response.status}`)

  const tasks: unknown = await response.json()
  if (!Array.isArray(tasks) || !tasks.every(isProjectTask)) {
    throw new Error('Invalid GetProjectIncompleteTasks response')
  }

  return tasks.map(({ code, description, title, status, progress }) => ({
    code,
    description: description.trim() ? description : title,
    status: taskStatuses[status],
    progress: Math.max(0, Math.min(100, progress)),
  }))
}
