import { useRef, useState } from 'react'
import { uploadImage } from '@/shared/api/uploadImage'
import { sampleMaterials } from './materialCardDraft'
import type { MaterialCardFields } from './materialCardDraft'

const emptyMaterialFields: MaterialCardFields = {
  type: '',
  arrivalTime: '',
  unit: '',
  receivedQuantity: '',
  usedQuantity: '',
  location: '',
}

export function useMaterialsDraft() {
  const [materials, setMaterials] = useState(sampleMaterials)
  const [pageIndex, setPageIndex] = useState(0)
  const [photoUpload, setPhotoUpload] = useState<{ materialId: string; status: 'uploading' | 'failed' } | null>(null)
  const nextId = useRef(sampleMaterials.length + 1)
  const uploadingMaterialId = useRef<string | null>(null)
  const material = materials.at(pageIndex)

  function addMaterial() {
    const id = String(nextId.current++)
    setMaterials(current => [...current, { id, ...emptyMaterialFields, images: [] }])
    setPageIndex(materials.length)
  }

  function deleteMaterial() {
    if (!material || uploadingMaterialId.current === material.id) return

    if (materials.length === 1) {
      setMaterials(current => current.map(item => item.id === material.id ? { ...item, ...emptyMaterialFields } : item))
      return
    }

    setMaterials(current => current.filter(item => item.id !== material.id))
    setPageIndex(Math.max(0, Math.min(pageIndex, materials.length - 2)))
    setPhotoUpload(current => current?.materialId === material.id ? null : current)
  }

  function updateMaterial(field: keyof MaterialCardFields, value: string) {
    if (!material) return

    setMaterials(current => current.map(item => item.id === material.id ? { ...item, [field]: value } : item))
  }

  async function uploadMaterialPhoto(id: string, slotIndex: number, file: File) {
    if (material?.id !== id || uploadingMaterialId.current !== null) return

    uploadingMaterialId.current = id
    setPhotoUpload({ materialId: id, status: 'uploading' })

    try {
      const url = await uploadImage(file)
      setMaterials(current => current.map(item => {
        if (item.id !== id) return item

        const images = Array.from(
          { length: Math.max(item.images.length, slotIndex + 1) },
          (_, index) => index === slotIndex ? { url, caption: null } : item.images[index] ?? null,
        )
        return { ...item, images }
      }))
      setPhotoUpload(null)
    } catch {
      setPhotoUpload({ materialId: id, status: 'failed' })
    } finally {
      uploadingMaterialId.current = null
    }
  }

  return {
    material,
    pageIndex,
    total: materials.length,
    isUploadingPhoto: photoUpload?.status === 'uploading',
    photoUpload,
    addMaterial,
    deleteMaterial,
    updateMaterial,
    setPageIndex,
    uploadMaterialPhoto,
  }
}

export type MaterialsDraft = ReturnType<typeof useMaterialsDraft>
