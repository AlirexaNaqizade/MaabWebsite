import { useEffect, useRef, useState } from 'react'
import { uploadImage } from '@/shared/api/uploadImage'
import { assetStatus, hasReportAssetContent, readAssetRuntime } from '@/shared/components/report-asset/reportAssetDraft'
import type { ReportAssetFields, ReportAssetItem } from '@/shared/components/report-asset/reportAssetDraft'
import { addDayEquipments, deleteDayEquipment, getDayEquipments } from './equipmentApi'
import type { DayEquipment, DayEquipmentInput } from './equipmentApi'

interface ReportEquipmentDraft {
  items: ReportAssetItem[]
  pageIndex: number
  loadFailed: boolean
  isSaving: boolean
  isDeleting: boolean
  saveError: string
  photoUpload: { equipmentId: string; status: 'uploading' | 'failed' } | null
  savedEquipment: ReadonlyMap<string, DayEquipmentInput>
  attemptedIds: ReadonlySet<string>
}

function createEquipment(equipment?: DayEquipment): ReportAssetItem {
  const seconds = equipment?.workDurationInSecond ?? 0
  return {
    id: equipment?.id ?? Array.from(crypto.getRandomValues(new Uint8Array(12)),
      byte => byte.toString(16).padStart(2, '0')).join(''),
    name: equipment?.name ?? '',
    operatorName: equipment?.operatorName ?? '',
    status: equipment?.status ?? assetStatus.active,
    hours: equipment ? String(Math.floor(seconds / 3600)) : '',
    minutes: equipment ? String(Math.floor(seconds / 60) % 60) : '',
    location: equipment?.location ?? '',
    description: equipment?.description ?? '',
    images: equipment?.images ?? [],
  }
}

function equipmentInput(item: ReportAssetItem, workDurationInSecond: number): DayEquipmentInput {
  const { id, name, operatorName, status, location, description, images } = item
  return { id, name, operatorName, status, workDurationInSecond, location, description, images }
}

const emptyDraft: ReportEquipmentDraft = {
  items: [],
  pageIndex: 0,
  loadFailed: false,
  isSaving: false,
  isDeleting: false,
  saveError: '',
  photoUpload: null,
  savedEquipment: new Map(),
  attemptedIds: new Set(),
}

export function useEquipmentDraft(dayId: string | undefined) {
  const [draftsByDay, setDraftsByDay] = useState(() => new Map<string, ReportEquipmentDraft>())
  const writingDays = useRef(new Set<string>())
  const uploadingEquipmentByDay = useRef(new Map<string, string>())
  const draft = (dayId ? draftsByDay.get(dayId) : undefined) ?? emptyDraft
  const { loadFailed, isSaving, isDeleting, saveError, photoUpload } = draft
  const item = draft.items.at(draft.pageIndex)
  const isLoaded = draft.items.length > 0
  const isUploadingPhoto = photoUpload?.status === 'uploading'

  useEffect(() => {
    if (!dayId || isLoaded || loadFailed) return
    const controller = new AbortController()
    void getDayEquipments(dayId, controller.signal).then(equipment => {
      if (controller.signal.aborted) return
      const savedEquipment = new Map<string, DayEquipmentInput>()
      const items = equipment.map(entry => {
        const item = createEquipment(entry)
        savedEquipment.set(item.id, equipmentInput(item, entry.workDurationInSecond))
        return item
      })
      const loadedDraft = { ...emptyDraft, items: items.length ? items : [createEquipment()], savedEquipment }
      setDraftsByDay(current => new Map(current).set(dayId, loadedDraft))
    }).catch(() => {
      if (!controller.signal.aborted) {
        setDraftsByDay(current => new Map(current).set(dayId, { ...emptyDraft, loadFailed: true }))
      }
    })
    return () => controller.abort()
  }, [dayId, isLoaded, loadFailed])

  function updateDraft(changes: (current: ReportEquipmentDraft) => Partial<ReportEquipmentDraft>) {
    if (!dayId) return
    setDraftsByDay(drafts => {
      const current = drafts.get(dayId) ?? emptyDraft
      return new Map(drafts).set(dayId, { ...current, ...changes(current) })
    })
  }

  function retryLoad() {
    updateDraft(() => ({ loadFailed: false }))
  }

  function addEquipment() {
    const equipment = createEquipment()
    updateDraft(current => ({ items: [...current.items, equipment], pageIndex: current.items.length }))
  }

  async function deleteEquipment() {
    if (!dayId || !item || writingDays.current.has(dayId)) return
    const id = item.id
    if (uploadingEquipmentByDay.current.get(dayId) === id) return

    if (draft.savedEquipment.has(id) || draft.attemptedIds.has(id)) {
      writingDays.current.add(dayId)
      updateDraft(() => ({ isDeleting: true, saveError: '' }))
      try {
        await deleteDayEquipment(dayId, id)
      } catch {
        updateDraft(() => ({ isDeleting: false, saveError: 'حذف تجهیزات انجام نشد. دوباره تلاش کنید.' }))
        return
      } finally {
        writingDays.current.delete(dayId)
      }
    }

    const replacement = draft.items.length === 1 ? [createEquipment()] : []
    updateDraft(current => {
      const remaining = current.items.filter(equipment => equipment.id !== id)
      const items = remaining.length ? remaining : replacement
      const savedEquipment = new Map(current.savedEquipment)
      savedEquipment.delete(id)
      const attemptedIds = new Set(current.attemptedIds)
      attemptedIds.delete(id)
      return {
        items,
        pageIndex: Math.min(current.pageIndex, items.length - 1),
        photoUpload: current.photoUpload?.equipmentId === id ? null : current.photoUpload,
        savedEquipment,
        attemptedIds,
        isDeleting: false,
        saveError: '',
      }
    })
  }

  function changePage(offset: number) {
    updateDraft(current => ({
      pageIndex: Math.max(0, Math.min(current.pageIndex + offset, current.items.length - 1)),
    }))
  }

  function updateEquipment(changes: Partial<ReportAssetFields>) {
    updateDraft(current => ({
      items: current.items.map(equipment => equipment.id === item?.id ? { ...equipment, ...changes } : equipment),
    }))
  }

  async function uploadEquipmentPhoto(id: string, slotIndex: number, file: File) {
    if (!dayId || item?.id !== id || writingDays.current.has(dayId) || uploadingEquipmentByDay.current.has(dayId)) return

    uploadingEquipmentByDay.current.set(dayId, id)
    updateDraft(() => ({ photoUpload: { equipmentId: id, status: 'uploading' } }))
    try {
      const url = await uploadImage(file)
      updateDraft(current => ({
        photoUpload: null,
        items: current.items.map(equipment => {
          if (equipment.id !== id) return equipment
          const images = Array.from(
            { length: Math.max(equipment.images.length, slotIndex + 1) },
            (_, index) => index === slotIndex ? { url, caption: null } : equipment.images[index] ?? null,
          )
          return { ...equipment, images }
        }),
      }))
    } catch {
      updateDraft(() => ({ photoUpload: { equipmentId: id, status: 'failed' } }))
    } finally {
      uploadingEquipmentByDay.current.delete(dayId)
    }
  }

  async function saveChanges(): Promise<boolean> {
    if (!dayId || !isLoaded || writingDays.current.has(dayId) || uploadingEquipmentByDay.current.has(dayId)) return false
    const dayEquipments: DayEquipmentInput[] = []
    const savedEquipment = new Map(draft.savedEquipment)

    for (const [pageIndex, equipment] of draft.items.entries()) {
      const saved = savedEquipment.get(equipment.id)
      if (!saved && !draft.attemptedIds.has(equipment.id) && !hasReportAssetContent(equipment)) continue
      try {
        const enteredSeconds = readAssetRuntime(equipment.hours, equipment.minutes)
        // Keep the saved seconds if the displayed hours and minutes did not change.
        const seconds = saved?.workDurationInSecond ?? 0
        const duration = Math.floor(seconds / 60) * 60 === enteredSeconds ? seconds : enteredSeconds
        const input = equipmentInput(equipment, duration)
        if (!draft.attemptedIds.has(equipment.id) && JSON.stringify(saved) === JSON.stringify(input)) continue
        if (!equipment.name.trim()) throw new Error('نام تجهیزات را وارد کنید.')
        dayEquipments.push(input)
        savedEquipment.set(equipment.id, input)
      } catch (error) {
        const saveError = error instanceof Error ? error.message : 'اطلاعات تجهیزات را بررسی کنید.'
        updateDraft(() => ({ pageIndex, saveError }))
        return false
      }
    }

    if (!dayEquipments.length) {
      updateDraft(() => ({ saveError: '' }))
      return true
    }

    writingDays.current.add(dayId)
    updateDraft(current => ({
      isSaving: true,
      saveError: '',
      attemptedIds: new Set([...current.attemptedIds, ...dayEquipments.map(({ id }) => id)]),
    }))
    try {
      await addDayEquipments(dayId, dayEquipments)
      updateDraft(() => ({ savedEquipment, attemptedIds: emptyDraft.attemptedIds }))
      return true
    } catch (error) {
      const saveError = error instanceof Error ? error.message : 'ذخیره تغییرات تجهیزات انجام نشد.'
      updateDraft(() => ({ saveError }))
      return false
    } finally {
      writingDays.current.delete(dayId)
      updateDraft(() => ({ isSaving: false }))
    }
  }

  return {
    dayId, item, pageIndex: draft.pageIndex, total: draft.items.length, isLoaded, loadFailed, isSaving, isDeleting,
    saveError, photoUpload, isUploadingPhoto,
    retryLoad, addEquipment, deleteEquipment, changePage, updateEquipment, uploadEquipmentPhoto, saveChanges,
  }
}

export type EquipmentDraft = ReturnType<typeof useEquipmentDraft>
