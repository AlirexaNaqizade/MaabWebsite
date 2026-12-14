import { useRef, useState } from 'react'
import { uploadImage } from '@/shared/api/uploadImage'
import { assetStatus, hasReportAssetContent, readAssetRuntime } from '@/shared/components/report-asset/reportAssetDraft'
import type { ReportAssetFields, ReportAssetItem } from '@/shared/components/report-asset/reportAssetDraft'
import { addDayEquipments } from './equipmentApi'
import type { DayEquipmentInput } from './equipmentApi'

interface ReportEquipmentDraft {
  items: ReportAssetItem[]
  pageIndex: number
  isSaving: boolean
  saveError: string
  photoUpload: { equipmentId: string; status: 'uploading' | 'failed' } | null
  savedEquipment: ReadonlyMap<string, string>
}

function createEquipment(id: string): ReportAssetItem {
  return {
    id,
    name: '',
    operatorName: '',
    status: assetStatus.active,
    hours: '',
    minutes: '',
    location: '',
    description: '',
    images: [],
  }
}

const emptyDraft: ReportEquipmentDraft = {
  items: [createEquipment('0')],
  pageIndex: 0,
  isSaving: false,
  saveError: '',
  photoUpload: null,
  savedEquipment: new Map(),
}

export function useEquipmentDraft(dayId: string | undefined) {
  const [draftsByDay, setDraftsByDay] = useState(() => new Map<string | undefined, ReportEquipmentDraft>())
  const savingDays = useRef(new Set<string>())
  const uploadingEquipmentByDay = useRef(new Map<string, string>())
  const nextId = useRef(1)
  const draft = draftsByDay.get(dayId) ?? emptyDraft
  const { isSaving, saveError, photoUpload } = draft
  const item = draft.items[draft.pageIndex]
  const isUploadingPhoto = photoUpload?.status === 'uploading'

  function updateDraft(changes: (current: ReportEquipmentDraft) => Partial<ReportEquipmentDraft>) {
    setDraftsByDay(drafts => {
      const current = drafts.get(dayId) ?? emptyDraft
      return new Map(drafts).set(dayId, { ...current, ...changes(current) })
    })
  }

  function addEquipment() {
    const equipment = createEquipment(String(nextId.current++))
    updateDraft(current => ({ items: [...current.items, equipment], pageIndex: current.items.length }))
  }

  function deleteEquipment() {
    const id = item.id
    if (dayId && uploadingEquipmentByDay.current.get(dayId) === id) return
    updateDraft(current => {
      const remaining = current.items.filter(equipment => equipment.id !== id)
      const items = remaining.length ? remaining : [createEquipment(id)]
      const savedEquipment = new Map(current.savedEquipment)
      savedEquipment.delete(id)
      return {
        items,
        pageIndex: Math.min(current.pageIndex, items.length - 1),
        photoUpload: current.photoUpload?.equipmentId === id ? null : current.photoUpload,
        savedEquipment,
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
      items: current.items.map(equipment => equipment.id === item.id ? { ...equipment, ...changes } : equipment),
    }))
  }

  async function uploadEquipmentPhoto(id: string, slotIndex: number, file: File) {
    if (!dayId || item.id !== id || savingDays.current.has(dayId) || uploadingEquipmentByDay.current.has(dayId)) return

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
    if (!dayId || savingDays.current.has(dayId) || uploadingEquipmentByDay.current.has(dayId)) return false
    const dayEquipments: DayEquipmentInput[] = []
    const savedEquipment = new Map(draft.savedEquipment)

    for (const [pageIndex, equipment] of draft.items.entries()) {
      if (!hasReportAssetContent(equipment)) continue
      const { name, operatorName, status, hours, minutes, location, description, images } = equipment
      try {
        if (!name.trim()) throw new Error('نام تجهیزات را وارد کنید.')
        const workDurationInSecond = readAssetRuntime(hours, minutes)
        const input = { name, operatorName, status, workDurationInSecond, location, description, images }
        const snapshot = JSON.stringify(input)
        if (savedEquipment.get(equipment.id) === snapshot) continue
        dayEquipments.push(input)
        savedEquipment.set(equipment.id, snapshot)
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

    savingDays.current.add(dayId)
    updateDraft(() => ({ isSaving: true, saveError: '' }))
    try {
      await addDayEquipments(dayId, dayEquipments)
      updateDraft(() => ({ savedEquipment }))
      return true
    } catch (error) {
      const saveError = error instanceof Error ? error.message : 'ذخیره تغییرات تجهیزات انجام نشد.'
      updateDraft(() => ({ saveError }))
      return false
    } finally {
      savingDays.current.delete(dayId)
      updateDraft(() => ({ isSaving: false }))
    }
  }

  return {
    dayId, item, pageIndex: draft.pageIndex, total: draft.items.length, isSaving, saveError, photoUpload, isUploadingPhoto,
    addEquipment, deleteEquipment, changePage, updateEquipment, uploadEquipmentPhoto, saveChanges,
  }
}

export type EquipmentDraft = ReturnType<typeof useEquipmentDraft>
