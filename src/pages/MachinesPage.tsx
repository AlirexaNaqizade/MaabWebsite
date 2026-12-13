import { Link, useLocation, useNavigate } from 'react-router-dom'
import { MachineCard, MachinePhotosCard } from '@/features/machines'
import type { MachinesDraft } from '@/features/machines'
import { ReportStepIndicator } from '@/shared/components/ReportStepIndicator'

export function MachinesPage({ draft }: { draft: MachinesDraft }) {
  const { state: reportState } = useLocation()
  const navigate = useNavigate()
  const { dayId, isSaving, isDeleting, isUploadingPhoto, loadFailed, saveError, photoUpload } = draft
  const isBusy = isSaving || isDeleting
  const isReady = draft.machines.length > 0
  const machine = draft.machines[draft.pageIndex]

  async function handleNext() {
    if (await draft.saveChanges()) {
      void navigate('/project-review', { state: reportState })
    }
  }

  return (
    <main className="project-page">
      <h1>ماشین آلات</h1>
      <ReportStepIndicator currentStep="machines" reportState={reportState} isSaving={isBusy} />
      {!dayId && <p role="alert">ابتدا اطلاعات پایه گزارش روزانه را ذخیره کنید.</p>}
      {dayId && !isReady && !loadFailed && <p role="status">در حال دریافت ماشین‌آلات…</p>}
      {loadFailed && (
        <div>
          <p role="alert">دریافت ماشین‌آلات انجام نشد.</p>
          <button className="activities-stage-link" type="button" onClick={draft.retryLoad}>تلاش دوباره</button>
        </div>
      )}
      <MachineCard {...draft} />
      <MachinePhotosCard
        key={machine?.id}
        machine={machine}
        upload={draft.uploadMachinePhoto}
        isUploading={isUploadingPhoto}
        isSaving={isBusy}
        uploadFailed={photoUpload?.status === 'failed' && photoUpload.machineId === machine?.id}
      />
      {isDeleting && <p role="status">در حال حذف دستگاه…</p>}
      {saveError && <p role="alert">{saveError}</p>}
      <nav className="activities-stage-navigation" aria-label="مراحل گزارش روزانه">
        <Link className="activities-stage-link" to="/workers" state={reportState} inert={isBusy}>
          <span className="activities-stage-chevron" aria-hidden="true" />
          مرحله قبل
        </Link>
        <button
          className="activities-stage-link activities-stage-link--next"
          type="button"
          disabled={!isReady || isBusy || isUploadingPhoto}
          onClick={() => void handleNext()}
        >
          <span className="activities-stage-chevron" aria-hidden="true" />
          {isSaving ? 'در حال ذخیره…' : 'مرحله بعد'}
        </button>
      </nav>
    </main>
  )
}
