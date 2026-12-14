import { useEffect, useState } from 'react'
import { uploadImage } from '@/shared/api/uploadImage'
import { createMachineDraft, machineUpdate } from './machineDraft'
import type { DayMachine, MachineDraft } from './machineDraft'
import { addDayMachines, deleteDayMachine, getDayMachines } from './machinesApi'

interface ReportMachinesDraft {
  originals: DayMachine[]
  machines: MachineDraft[]
  pageIndex: number
  loadFailed: boolean
  saveError: string
  isSaving: boolean
  isDeleting: boolean
  attemptedIds: ReadonlySet<string>
  photoUpload: { machineId: string; status: 'uploading' | 'failed' } | null
}

const emptyDraft: ReportMachinesDraft = {
  originals: [],
  machines: [],
  pageIndex: 0,
  loadFailed: false,
  saveError: '',
  isSaving: false,
  isDeleting: false,
  attemptedIds: new Set(),
  photoUpload: null,
}

export function useMachinesDraft(dayId: string | undefined) {
  const [draftsByDay, setDraftsByDay] = useState(() => new Map<string, ReportMachinesDraft>())
  const draft = (dayId ? draftsByDay.get(dayId) : undefined) ?? emptyDraft
  const { originals, machines, pageIndex, loadFailed, saveError, isSaving, isDeleting, attemptedIds, photoUpload } = draft
  const isLoaded = machines.length > 0
  const isUploadingPhoto = photoUpload?.status === 'uploading'

  useEffect(() => {
    if (!dayId || isLoaded || loadFailed) return
    const controller = new AbortController()
    void getDayMachines(dayId, controller.signal).then(savedMachines => {
      if (controller.signal.aborted) return
      const loadedDraft = {
        ...emptyDraft,
        originals: savedMachines,
        machines: savedMachines.length ? savedMachines.map(createMachineDraft) : [createMachineDraft()],
      }
      setDraftsByDay(current => new Map(current).set(dayId, loadedDraft))
    }).catch(() => {
      if (!controller.signal.aborted) {
        setDraftsByDay(current => new Map(current).set(dayId, { ...emptyDraft, loadFailed: true }))
      }
    })
    return () => controller.abort()
  }, [dayId, isLoaded, loadFailed])

  function updateDraft(changes: (current: ReportMachinesDraft) => Partial<ReportMachinesDraft>) {
    if (!dayId) return
    setDraftsByDay(drafts => {
      const current = drafts.get(dayId) ?? emptyDraft
      return new Map(drafts).set(dayId, { ...current, ...changes(current) })
    })
  }

  function retryLoad() {
    updateDraft(() => ({ loadFailed: false }))
  }

  function addMachine() {
    const machine = createMachineDraft()
    updateDraft(current => ({
      machines: [...current.machines, machine],
      pageIndex: current.machines.length,
    }))
  }

  async function deleteMachine() {
    const machine = machines[pageIndex]
    if (!dayId || !machine || isSaving || isDeleting
      || (isUploadingPhoto && photoUpload.machineId === machine.id)) return

    const { id } = machine
    if (originals.some(original => original.id === id) || attemptedIds.has(id)) {
      updateDraft(() => ({ isDeleting: true, saveError: '' }))
      try {
        await deleteDayMachine(dayId, id)
      } catch {
        updateDraft(() => ({ isDeleting: false, saveError: 'حذف دستگاه انجام نشد. دوباره تلاش کنید.' }))
        return
      }
    }

    const replacement = machines.length === 1 ? [createMachineDraft()] : []
    updateDraft(current => {
      const remainingMachines = current.machines.filter(item => item.id !== id)
      const nextMachines = remainingMachines.length ? remainingMachines : replacement
      const attemptedIds = new Set(current.attemptedIds)
      attemptedIds.delete(id)
      return {
        machines: nextMachines,
        pageIndex: Math.min(current.pageIndex, nextMachines.length - 1),
        originals: current.originals.filter(original => original.id !== id),
        attemptedIds,
        photoUpload: current.photoUpload?.machineId === id ? null : current.photoUpload,
        isDeleting: false,
        saveError: '',
      }
    })
  }

  function changePage(offset: number) {
    updateDraft(current => ({
      pageIndex: Math.max(0, Math.min(current.machines.length - 1, current.pageIndex + offset)),
    }))
  }

  function updateMachine(changes: Partial<Omit<MachineDraft, 'id' | 'images'>>) {
    updateDraft(current => ({
      machines: current.machines.map((draft, index) =>
        index === current.pageIndex ? { ...draft, ...changes } : draft,
      ),
    }))
  }

  async function uploadMachinePhoto(machineId: string, slotIndex: number, file: File) {
    if (!dayId || isSaving || isDeleting || isUploadingPhoto) return
    updateDraft(() => ({ photoUpload: { machineId, status: 'uploading' } }))
    try {
      const url = await uploadImage(file)
      updateDraft(current => ({
        photoUpload: null,
        machines: current.machines.map(machine => {
          if (machine.id !== machineId) return machine
          const images = Array.from({ length: Math.max(machine.images.length, slotIndex + 1) }, (_, index) =>
            index === slotIndex ? { url, caption: null } : machine.images[index] ?? null,
          )
          return { ...machine, images }
        }),
      }))
    } catch {
      updateDraft(() => ({ photoUpload: { machineId, status: 'failed' } }))
    }
  }

  async function saveChanges() {
    if (!dayId || !machines.length || isSaving || isDeleting || isUploadingPhoto) return false
    const savedById = new Map(originals.map(machine => [machine.id, machine]))
    const abandonedAttemptIds = new Set(attemptedIds)
    const updates: DayMachine[] = []

    for (const [index, draft] of machines.entries()) {
      const original = savedById.get(draft.id)
      try {
        const update = machineUpdate(draft, original, attemptedIds.has(draft.id))
        if (update) {
          updates.push(update)
          abandonedAttemptIds.delete(draft.id)
        }
      } catch (error) {
        const saveError = error instanceof Error ? error.message : 'اطلاعات دستگاه را بررسی کنید.'
        updateDraft(() => ({ pageIndex: index, saveError }))
        return false
      }
    }

    if (!updates.length && !abandonedAttemptIds.size) {
      updateDraft(() => ({ saveError: '' }))
      return true
    }

    updateDraft(() => ({ isSaving: true, saveError: '' }))
    try {
      // A failed save may have persisted a new draft that was later cleared.
      for (const id of abandonedAttemptIds) {
        await deleteDayMachine(dayId, id)
      }

      if (updates.length) {
        updateDraft(() => ({
          attemptedIds: new Set([...attemptedIds, ...updates.map(({ id }) => id)]),
        }))
        await addDayMachines(dayId, updates)
      }
      for (const machine of updates) savedById.set(machine.id, machine)
      updateDraft(() => ({
        originals: [...savedById.values()],
        attemptedIds: emptyDraft.attemptedIds,
        isSaving: false,
      }))
      return true
    } catch {
      updateDraft(() => ({
        saveError: 'ذخیره تغییرات ماشین‌آلات انجام نشد. دوباره تلاش کنید.',
        isSaving: false,
      }))
      return false
    }
  }

  return {
    dayId, machines, pageIndex, loadFailed, retryLoad, saveError, isSaving, isDeleting, photoUpload, isUploadingPhoto,
    addMachine, deleteMachine, changePage, updateMachine, saveChanges,
    uploadMachinePhoto,
  }
}

export type MachinesDraft = ReturnType<typeof useMachinesDraft>
