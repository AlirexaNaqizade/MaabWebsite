import { useState } from 'react'
import type { Activity } from './constants'

export function useActivitiesDraft() {
  const [projectDayId, setProjectDayId] = useState<string | null | undefined>(undefined)
  const [activities, setActivities] = useState<readonly Activity[] | null>(null)
  const [page, setPage] = useState(0)
  const [selectedRow, setSelectedRow] = useState<number | null>(null)
  const [progressByRow, setProgressByRow] = useState<Record<number, number>>({})

  function updateProgress(row: number, progress: number) {
    setProgressByRow((current) => ({ ...current, [row]: progress }))
  }

  function initializeActivities(dayId: string | null, rows: readonly Activity[]) {
    if (projectDayId === dayId) return

    setProjectDayId(dayId)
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
