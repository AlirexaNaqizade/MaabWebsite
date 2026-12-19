import { useEffect, useState } from 'react'
import { getProjectDaysWithDetails } from './projectDaysApi'
import type { ProjectDayWithDetails } from './projectDaysApi'

type ProjectDaysState =
  | { status: 'loading' | 'error' }
  | { status: 'ready'; days: ProjectDayWithDetails[] }

export function useProjectDays() {
  const [state, setState] = useState<ProjectDaysState>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    void getProjectDaysWithDetails(controller.signal).then(
      (days) => {
        if (!controller.signal.aborted) setState({ status: 'ready', days: days.reverse() })
      },
      () => {
        if (!controller.signal.aborted) setState({ status: 'error' })
      },
    )
    return () => controller.abort()
  }, [attempt])

  function retry() {
    setState({ status: 'loading' })
    setAttempt(attempt => attempt + 1)
  }

  return { state, retry }
}
