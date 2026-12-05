import { useState } from 'react'
import type { Activity } from './constants'

export function useActivitiesDraft() {
  const [taskSnapshot, setTaskSnapshot] = useState<string | null>(null)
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
    setActivities(rows)
    setPage(0)
    setSelectedRow(null)
    setProgressByRow({})
  }

  return {
    activities, setActivities, initializeActivities, page, setPage,
    selectedRow, setSelectedRow, progressByRow, updateProgress,
  }
}

export type ActivitiesDraft = ReturnType<typeof useActivitiesDraft>
