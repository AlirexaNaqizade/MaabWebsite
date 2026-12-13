import { useEffect, useState } from 'react'
import { createMachineDraft, machineUpdate } from './machineDraft'
import type { DayMachine, MachineDraft } from './machineDraft'
import { addDayMachines, getDayMachines } from './machinesApi'

interface ReportMachinesDraft {
  originals: DayMachine[]
  machines: MachineDraft[]
  pageIndex: number
  loadFailed: boolean
  saveError: string
  isSaving: boolean
  attemptedIds: ReadonlySet<string>
}

const emptyDraft: ReportMachinesDraft = {
  originals: [],
  machines: [],
  pageIndex: 0,
  loadFailed: false,
  saveError: '',
  isSaving: false,
  attemptedIds: new Set(),
}

export function useMachinesDraft(dayId: string | undefined) {
  const [draftsByDay, setDraftsByDay] = useState(() => new Map<string, ReportMachinesDraft>())
  const draft = (dayId ? draftsByDay.get(dayId) : undefined) ?? emptyDraft
  const { originals, machines, pageIndex, loadFailed, saveError, isSaving, attemptedIds } = draft
  const isLoaded = machines.length > 0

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

  function deleteMachine() {
    const remainingMachines = machines.filter((_, index) => index !== pageIndex)
    const nextMachines = remainingMachines.length ? remainingMachines : [createMachineDraft()]
    updateDraft(() => ({
      machines: nextMachines,
      pageIndex: Math.max(0, Math.min(pageIndex, remainingMachines.length - 1)),
    }))
  }

  function changePage(offset: number) {
    updateDraft(current => ({
      pageIndex: Math.max(0, Math.min(current.machines.length - 1, current.pageIndex + offset)),
    }))
  }

  function updateMachine(changes: Partial<Omit<MachineDraft, 'id'>>) {
    updateDraft(current => ({
      machines: current.machines.map((draft, index) =>
        index === current.pageIndex ? { ...draft, ...changes } : draft,
      ),
    }))
  }

  async function saveChanges() {
    if (!dayId || !machines.length || isSaving) return false
    const savedById = new Map(originals.map(machine => [machine.id, machine]))
    const deletedIds = new Set([...savedById.keys(), ...attemptedIds])
    const updates: DayMachine[] = []

    for (const [index, draft] of machines.entries()) {
      const original = savedById.get(draft.id)
      try {
        const update = machineUpdate(draft, original, attemptedIds.has(draft.id))
        if (update) updates.push(update)
        if (original || update) deletedIds.delete(draft.id)
      } catch (error) {
        const saveError = error instanceof Error ? error.message : 'اطلاعات دستگاه را بررسی کنید.'
        updateDraft(() => ({ pageIndex: index, saveError }))
        return false
      }
    }

    if (!updates.length && !deletedIds.size) {
      updateDraft(() => ({ saveError: '' }))
      return true
    }

    // Keep IDs stable if a request is retried after the server has applied some edits.
    updateDraft(() => ({
      isSaving: true,
      saveError: '',
      attemptedIds: new Set([...attemptedIds, ...updates.map(({ id }) => id)]),
    }))
    try {
      await addDayMachines(dayId, updates, [...deletedIds])
      for (const id of deletedIds) savedById.delete(id)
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
    dayId, machines, pageIndex, loadFailed, retryLoad, saveError, isSaving,
    addMachine, deleteMachine, changePage, updateMachine, saveChanges,
  }
}

export type MachinesDraft = ReturnType<typeof useMachinesDraft>
