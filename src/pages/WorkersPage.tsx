import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useWorkersDraft, WorkersList } from '@/features/workers'
import { ReportStepIndicator } from '@/shared/components/ReportStepIndicator'

export function WorkersPage() {
  const { state } = useLocation()
  const { addedWorker, ...reportState } = state ?? {}
  const projectDayId: unknown = reportState.projectDayId
  const dayId = typeof projectDayId === 'string' && projectDayId ? projectDayId : undefined

  return <WorkersStage key={dayId} dayId={dayId} addedWorker={addedWorker} reportState={reportState} />
}

function WorkersStage({ dayId, addedWorker, reportState }: {
  dayId: string | undefined
  addedWorker: unknown
  reportState: Record<string, unknown>
}) {
  const navigate = useNavigate()
  const draft = useWorkersDraft(dayId, addedWorker)
  const [isSaving, setIsSaving] = useState(false)
  const [saveFailed, setSaveFailed] = useState(false)

  async function handleNext() {
    setSaveFailed(false)
    setIsSaving(true)
    try {
      await draft.saveChanges(reportState.projectDayDate)
      void navigate('/project-review', { state: reportState })
    } catch {
      setSaveFailed(true)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <main className="project-page workers-page">
      <h1>نیروی انسانی</h1>
      <ReportStepIndicator currentStep="workers" reportState={reportState} isSaving={isSaving} />
      <nav className="activities-stage-navigation" aria-label="مدیریت کارکنان">
        <Link className="activities-stage-link activities-stage-link--next" to="/workers/new" state={reportState} inert={isSaving}>
          افزودن کارکن
        </Link>
      </nav>
      <WorkersList draft={draft} isSaving={isSaving} />
      {saveFailed && <p role="alert">ذخیره تغییرات کارکنان انجام نشد. دوباره تلاش کنید.</p>}
      <nav className="activities-stage-navigation" aria-label="مراحل گزارش پروژه">
        <Link className="activities-stage-link" to="/activities" state={reportState} inert={isSaving}>
          <span className="activities-stage-chevron" aria-hidden="true" />
          مرحله قبل
        </Link>
        <button
          className="activities-stage-link activities-stage-link--next"
          type="button"
          disabled={isSaving}
          onClick={() => void handleNext()}
        >
          <span className="activities-stage-chevron" aria-hidden="true" />
          {isSaving ? 'در حال ذخیره…' : 'مرحله بعد'}
        </button>
      </nav>
    </main>
  )
}
