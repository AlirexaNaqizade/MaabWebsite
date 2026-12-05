import { useState } from 'react'
import { addOrUpdateTasks } from './activitiesApi'
import { taskStatuses } from './constants'
import type { Activity } from './constants'

export function useActivitiesDraft() {
  const [taskSnapshot, setTaskSnapshot] = useState<string | null>(null)
  const [savedActivities, setSavedActivities] = useState<readonly Activity[]>([])
  const [activities, setActivities] = useState<readonly Activity[] | null>(null)
  const [page, setPage] = useState(0)
  const [selectedRow, setSelectedRow] = useState<number | null>(null)
  const [progressByRow, setProgressByRow] = useState<Record<number, number>>({})

  function updateProgress(row: number, progress: number) {
    setProgressByRow((current) => ({ ...current, [row]: progress }))
  }

  function initializeActivities(snapshot: string, rows: readonly Activity[]) {
    if (taskSnapshot === snapshot) return

    setTaskSnapshot(snapshot)
    setSavedActivities(rows)
    setActivities(rows)
    setPage(0)
    setSelectedRow(null)
    setProgressByRow({})
  }

  async function saveChanges(projectDayId: unknown) {
    const rows = activities?.map((activity, row) => ({
      ...activity,
      progress: progressByRow[row] ?? activity.progress,
    })) ?? []
    const changedRows = rows.filter(({ progress, status }, row) =>
      progress !== savedActivities[row]?.progress || status !== savedActivities[row]?.status,
    )

    if (!changedRows.length) return
    if (typeof projectDayId !== 'string' || !projectDayId) {
      throw new Error('Missing project day ID')
    }

    await addOrUpdateTasks({
      id: projectDayId,
      dayTaskItems: changedRows.map(({ id, code, taskDescription, progress, status }) => ({
        id,
        code,
        description: taskDescription,
        images: [],
        progress,
        status: taskStatuses.indexOf(status),
      })),
    })
    setSavedActivities(rows)
  }

  return {
    activities, setActivities, initializeActivities, page, setPage,
    selectedRow, setSelectedRow, progressByRow, updateProgress, saveChanges,
  }
}

export type ActivitiesDraft = ReturnType<typeof useActivitiesDraft>
