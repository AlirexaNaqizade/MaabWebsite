import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useEquipmentDraft } from '@/features/equipment'
import { ReportStepIndicator } from '@/shared/components/ReportStepIndicator'
import { ReportAssetCard } from '@/shared/components/report-asset/ReportAssetCard'
import { ReportAssetPhotosCard } from '@/shared/components/report-asset/ReportAssetPhotosCard'

export function EquipmentPage() {
  const { state: reportState } = useLocation()
  const navigate = useNavigate()
  const projectDayId: unknown = reportState?.projectDayId
  const dayId = typeof projectDayId === 'string' && projectDayId ? projectDayId : undefined
  const draft = useEquipmentDraft(dayId)

  async function handleNext() {
    if (await draft.saveChanges()) {
      void navigate('/project-review', { state: reportState })
    }
  }

  return (
    <main className="project-page">
      <h1>تجهیزات</h1>
      <ReportStepIndicator currentStep="equipment" reportState={reportState} isSaving={draft.isSaving} />
      {!dayId && <p role="alert">ابتدا اطلاعات پایه گزارش روزانه را ذخیره کنید.</p>}
      <ReportAssetCard
        title="تجهیزات"
        icon="wrench"
        tag="Equipment"
        item={draft.item}
        pageIndex={draft.pageIndex}
        total={draft.total}
        onAdd={draft.addEquipment}
        onDelete={draft.deleteEquipment}
        onPageChange={draft.changePage}
        onUpdate={draft.updateEquipment}
        isBusy={draft.isSaving}
        deleteDisabled={draft.isUploadingPhoto && draft.photoUpload?.equipmentId === draft.item.id}
      />
      <ReportAssetPhotosCard
        key={draft.item.id}
        title="تصاویر تجهیزات کارگاه"
        item={draft.item}
        onPhotoSelect={draft.uploadEquipmentPhoto}
        isBusy={!dayId || draft.isSaving}
        isUploading={draft.isUploadingPhoto}
        uploadFailed={draft.photoUpload?.status === 'failed' && draft.photoUpload.equipmentId === draft.item.id}
      />
      {draft.saveError && <p role="alert">{draft.saveError}</p>}
      <nav className="activities-stage-navigation" aria-label="مراحل گزارش روزانه">
        <Link className="activities-stage-link" to="/machines" state={reportState} inert={draft.isSaving}>
          <span className="activities-stage-chevron" aria-hidden="true" />
          مرحله قبل
        </Link>
        <button
          className="activities-stage-link activities-stage-link--next"
          type="button"
          disabled={!dayId || draft.isSaving || draft.isUploadingPhoto}
          onClick={() => void handleNext()}
        >
          <span className="activities-stage-chevron" aria-hidden="true" />
          {draft.isSaving ? 'در حال ذخیره…' : 'مرحله بعد'}
        </button>
      </nav>
    </main>
  )
}
