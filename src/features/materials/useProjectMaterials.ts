import { useEffect, useState } from 'react'
import { getProjectMaterials } from './materialsApi'
import type { ProjectMaterial } from './materialsApi'

type ProjectMaterialsState =
  | { status: 'loading' | 'error' }
  | { status: 'ready'; materials: ProjectMaterial[] }

export function useProjectMaterials() {
  const [state, setState] = useState<ProjectMaterialsState>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    void getProjectMaterials(controller.signal).then(
      materials => {
        if (!controller.signal.aborted) setState({ status: 'ready', materials })
      },
      () => {
        if (!controller.signal.aborted) setState({ status: 'error' })
      },
    )
    return () => controller.abort()
  }, [attempt])

  function retry() {
    setState({ status: 'loading' })
    setAttempt(current => current + 1)
  }

  return { state, retry }
}
