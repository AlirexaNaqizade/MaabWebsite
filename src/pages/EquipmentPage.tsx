import { Link, useLocation, useNavigate } from 'react-router-dom'
import type { EquipmentDraft } from '@/features/equipment'
import { ReportStepIndicator } from '@/shared/components/ReportStepIndicator'
import { ReportAssetCard } from '@/shared/components/report-asset/ReportAssetCard'
import { ReportAssetPhotosCard } from '@/shared/components/report-asset/ReportAssetPhotosCard'

export function EquipmentPage({ draft }: { draft: EquipmentDraft }) {
  const { state: reportState } = useLocation()
  const navigate = useNavigate()
  const { dayId, item, isLoaded, loadFailed, isSaving, isDeleting, isUploadingPhoto, photoUpload } = draft
  const isBusy = isSaving || isDeleting

  async function handleNext() {
    if (await draft.saveChanges()) {
      void navigate('/project-review', { state: reportState })
    }
  }

  return (
    <main className="project-page">
      <h1>تجهیزات</h1>
      <ReportStepIndicator currentStep="equipment" reportState={reportState} isSaving={isBusy} />
      {!dayId && <p role="alert">ابتدا اطلاعات پایه گزارش روزانه را ذخیره کنید.</p>}
      {dayId && !isLoaded && !loadFailed && <p role="status">در حال دریافت تجهیزات…</p>}
      {loadFailed && (
        <div>
          <p role="alert">دریافت تجهیزات انجام نشد.</p>
          <button className="activities-stage-link" type="button" onClick={draft.retryLoad}>تلاش دوباره</button>
        </div>
      )}
      <ReportAssetCard
        title="تجهیزات"
        icon="wrench"
        tag="Equipment"
        item={item}
        pageIndex={draft.pageIndex}
        total={draft.total}
        onAdd={draft.addEquipment}
        onDelete={draft.deleteEquipment}
        onPageChange={draft.changePage}
        onUpdate={draft.updateEquipment}
        isBusy={isBusy}
        deleteDisabled={isUploadingPhoto && photoUpload?.equipmentId === item?.id}
      />
      <ReportAssetPhotosCard
        key={item?.id}
        title="تصاویر تجهیزات کارگاه"
        item={item}
        onPhotoSelect={draft.uploadEquipmentPhoto}
        isBusy={isBusy}
        isUploading={isUploadingPhoto}
        uploadFailed={photoUpload?.status === 'failed' && photoUpload.equipmentId === item?.id}
      />
      {isDeleting && <p role="status">در حال حذف تجهیزات…</p>}
      {draft.saveError && <p role="alert">{draft.saveError}</p>}
      <nav className="activities-stage-navigation" aria-label="مراحل گزارش روزانه">
        <Link className="activities-stage-link" to="/machines" state={reportState} inert={isBusy}>
          <span className="activities-stage-chevron" aria-hidden="true" />
          مرحله قبل
        </Link>
        <button
          className="activities-stage-link activities-stage-link--next"
          type="button"
          disabled={!isLoaded || isBusy || isUploadingPhoto}
          onClick={() => void handleNext()}
        >
          <span className="activities-stage-chevron" aria-hidden="true" />
          {isSaving ? 'در حال ذخیره…' : 'مرحله بعد'}
        </button>
      </nav>
    </main>
  )
}
