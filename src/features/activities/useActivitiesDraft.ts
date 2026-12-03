import { useState } from 'react'
import { initialActivities } from './constants'

export function useActivitiesDraft() {
  const [activities, setActivities] = useState(initialActivities)
  const [page, setPage] = useState(0)
  const [selectedRow, setSelectedRow] = useState<number | null>(null)
  const [progressByRow, setProgressByRow] = useState<Record<number, number>>({})

  function updateProgress(row: number, progress: number) {
    setProgressByRow((current) => ({ ...current, [row]: progress }))
  }

  return { activities, setActivities, page, setPage, selectedRow, setSelectedRow, progressByRow, updateProgress }
}

export type ActivitiesDraft = ReturnType<typeof useActivitiesDraft>
