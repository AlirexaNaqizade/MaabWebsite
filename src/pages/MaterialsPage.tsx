import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { MaterialsCard, useMaterialsDraft } from '@/features/materials'
import { ReportStepIndicator } from '@/shared/components/ReportStepIndicator'
import { ReportAssetPhotosCard } from '@/shared/components/report-asset/ReportAssetPhotosCard'

const materialsTitle = 'مصالح'

export function MaterialsPage() {
  const { state: reportState } = useLocation()
  const draft = useMaterialsDraft()
  const { material, isUploadingPhoto, photoUpload } = draft

  useEffect(() => {
    const previousTitle = document.title
    document.title = materialsTitle

    return () => {
      document.title = previousTitle
    }
  }, [])

  return (
    <main className="project-page">
      <h1>{materialsTitle}</h1>
      <ReportStepIndicator currentStep="materials" reportState={reportState} isSaving={isUploadingPhoto} />
      <MaterialsCard draft={draft} />
      <ReportAssetPhotosCard
        key={material?.id}
        title="تصاویر مصالح کارگاه"
        hint="جایگاه تصویر مصالح را انتخاب کنید."
        item={material}
        onPhotoSelect={draft.uploadMaterialPhoto}
        isUploading={isUploadingPhoto}
        uploadFailed={photoUpload?.status === 'failed' && photoUpload.materialId === material?.id}
      />
      <nav className="activities-stage-navigation" aria-label="مراحل گزارش روزانه" inert={isUploadingPhoto}>
        <Link className="activities-stage-link" to="/equipment" state={reportState}>
          <span className="activities-stage-chevron" aria-hidden="true" />
          مرحله قبل
        </Link>
        <Link className="activities-stage-link activities-stage-link--next" to="/project-review" state={reportState}>
          <span className="activities-stage-chevron" aria-hidden="true" />
          مرحله بعد
        </Link>
      </nav>
    </main>
  )
}
