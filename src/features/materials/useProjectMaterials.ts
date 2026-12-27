import { useEffect, useState } from 'react'
import { addMaterialEnter, getProjectMaterials } from './materialsApi'
import type { AddMaterialEnterRequest, ProjectMaterial } from './materialsApi'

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

  async function addMaterial(entry: AddMaterialEnterRequest) {
    await addMaterialEnter(entry)
    setState(current => {
      if (current.status !== 'ready') return current

      return {
        ...current,
        materials: current.materials.map(material => material.id === entry.projectMaterialId
          ? { ...material, amount: material.amount + entry.amount }
          : material),
      }
    })
  }

  return { state, retry, addMaterial }
}
