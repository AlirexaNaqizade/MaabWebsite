import { useEffect, useState } from 'react'
import { loadLastProjectDay } from '@/shared/project-day'
import type { DayWorker } from '@/shared/project-day'
import { addDayWorkers, getDayWorkers, isDayWorker } from './workerApi'
import { applyWorkerEdits, changedWorkerFields } from './workerEdits'
import type { WorkerEdits } from './workerEdits'

export function useWorkersDraft(dayId: string | undefined, addedWorker: unknown) {
  const [dayWorkers, setDayWorkers] = useState<DayWorker[]>()
  const [loadError, setLoadError] = useState(false)
  const [editsById, setEditsById] = useState<Partial<Record<string, WorkerEdits>>>({})
  const workers = dayId && isDayWorker(addedWorker)
    ? [
        dayWorkers?.find(({ id }) => id === addedWorker.id) ?? addedWorker,
        ...(dayWorkers?.filter(({ id }) => id !== addedWorker.id) ?? []),
      ]
    : dayWorkers ?? []

  useEffect(() => {
    if (!dayId) return

    const controller = new AbortController()
    void getDayWorkers(dayId, controller.signal).then((workers) => {
      if (!controller.signal.aborted) setDayWorkers(workers)
    }, () => {
      if (!controller.signal.aborted) setLoadError(true)
    })
    return () => controller.abort()
  }, [dayId])

  function editWorker(id: string, edit: WorkerEdits) {
    setEditsById((current) => ({ ...current, [id]: { ...current[id], ...edit } }))
  }

  async function saveChanges(projectDayDate: unknown) {
    if (!dayId) return

    const changedWorkers = workers.flatMap((worker) => {
      const edits = editsById[worker.id]
      if (!edits) return []

      const changes = changedWorkerFields(worker, edits)
      return Object.values(changes).some((value) => value !== undefined) ? [{ worker, changes }] : []
    })
    if (!changedWorkers.length) return

    let reportDate = typeof projectDayDate === 'string' ? projectDayDate : ''
    if (!reportDate && changedWorkers.some(({ changes }) => changes.arrival || changes.departure)) {
      const day = await loadLastProjectDay()
      if (day?.id !== dayId) throw new Error('Missing project day date')
      reportDate = day.date.slice(0, 10)
    }

    await addDayWorkers(dayId, changedWorkers.map(({ worker, changes }) =>
      applyWorkerEdits(worker, changes, reportDate),
    ))
  }

  const status = !dayId
    ? 'برای مشاهده کارکنان، ابتدا گزارش روزانه را ثبت کنید.'
    : loadError
      ? 'دریافت لیست کارکنان انجام نشد.'
      : dayWorkers === undefined
        ? 'در حال دریافت لیست کارکنان…'
        : workers.length === 0 ? 'کارکنی برای این روز ثبت نشده است.' : ''

  return { workers, status, editsById, editWorker, saveChanges }
}

export type WorkersDraft = ReturnType<typeof useWorkersDraft>
