import { useRef, useState } from 'react'
import { uploadImage } from '@/shared/api/uploadImage'
import { assetStatus, hasReportAssetContent, readAssetRuntime } from '@/shared/components/report-asset/reportAssetDraft'
import type { ReportAssetFields, ReportAssetItem } from '@/shared/components/report-asset/reportAssetDraft'
import { addDayEquipments } from './equipmentApi'
import type { DayEquipmentInput } from './equipmentApi'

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

export function useEquipmentDraft(dayId: string | undefined) {
  const [draft, setDraft] = useState(() => ({ items: [createEquipment('0')], pageIndex: 0 }))
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [photoUpload, setPhotoUpload] = useState<{ equipmentId: string; status: 'uploading' | 'failed' } | null>(null)
  const saving = useRef(false)
  const uploadingEquipmentId = useRef<string | null>(null)
  const nextId = useRef(1)
  const item = draft.items[draft.pageIndex]
  const isUploadingPhoto = photoUpload?.status === 'uploading'

  function addEquipment() {
    const equipment = createEquipment(String(nextId.current++))
    setDraft(current => ({ items: [...current.items, equipment], pageIndex: current.items.length }))
  }

  function deleteEquipment() {
    const id = item.id
    if (uploadingEquipmentId.current === id) return
    setPhotoUpload(current => current?.equipmentId === id ? null : current)
    setDraft(current => {
      const remaining = current.items.filter(equipment => equipment.id !== id)
      const items = remaining.length ? remaining : [createEquipment(id)]
      return { items, pageIndex: Math.min(current.pageIndex, items.length - 1) }
    })
  }

  function changePage(offset: number) {
    setDraft(current => ({
      ...current,
      pageIndex: Math.max(0, Math.min(current.pageIndex + offset, current.items.length - 1)),
    }))
  }

  function updateEquipment(changes: Partial<ReportAssetFields>) {
    setDraft(current => ({
      ...current,
      items: current.items.map(equipment => equipment.id === item.id ? { ...equipment, ...changes } : equipment),
    }))
  }

  async function uploadEquipmentPhoto(id: string, slotIndex: number, file: File) {
    if (!dayId || item.id !== id || saving.current || uploadingEquipmentId.current !== null) return

    uploadingEquipmentId.current = id
    setPhotoUpload({ equipmentId: id, status: 'uploading' })
    try {
      const url = await uploadImage(file)
      setDraft(current => ({
        ...current,
        items: current.items.map(equipment => {
          if (equipment.id !== id) return equipment
          const images = Array.from(
            { length: Math.max(equipment.images.length, slotIndex + 1) },
            (_, index) => index === slotIndex ? { url, caption: null } : equipment.images[index] ?? null,
          )
          return { ...equipment, images }
        }),
      }))
      setPhotoUpload(null)
    } catch {
      setPhotoUpload({ equipmentId: id, status: 'failed' })
    } finally {
      uploadingEquipmentId.current = null
    }
  }

  async function saveChanges(): Promise<boolean> {
    if (!dayId || saving.current || uploadingEquipmentId.current !== null) return false
    setSaveError('')
    const dayEquipments: DayEquipmentInput[] = []

    for (const [pageIndex, equipment] of draft.items.entries()) {
      if (!hasReportAssetContent(equipment)) continue
      const { name, operatorName, status, hours, minutes, location, description, images } = equipment
      try {
        if (!name.trim()) throw new Error('نام تجهیزات را وارد کنید.')
        const workDurationInSecond = readAssetRuntime(hours, minutes)
        dayEquipments.push({ name, operatorName, status, workDurationInSecond, location, description, images })
      } catch (error) {
        setDraft(current => ({ ...current, pageIndex }))
        setSaveError(error instanceof Error ? error.message : 'اطلاعات تجهیزات را بررسی کنید.')
        return false
      }
    }

    if (!dayEquipments.length) return true

    saving.current = true
    setIsSaving(true)
    try {
      await addDayEquipments(dayId, dayEquipments)
      return true
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'ذخیره تغییرات تجهیزات انجام نشد.')
      return false
    } finally {
      saving.current = false
      setIsSaving(false)
    }
  }

  return {
    item, pageIndex: draft.pageIndex, total: draft.items.length, isSaving, saveError, photoUpload, isUploadingPhoto,
    addEquipment, deleteEquipment, changePage, updateEquipment, uploadEquipmentPhoto, saveChanges,
  }
}
