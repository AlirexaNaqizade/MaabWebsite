import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ActivitiesTable } from '@/features/activities'
import type { ActivitiesDraft } from '@/features/activities'
import { ReportStepIndicator } from '@/shared/components/ReportStepIndicator'

export function ActivitiesPage({ draft }: { draft: ActivitiesDraft }) {
  const { state } = useLocation()
  const navigate = useNavigate()
  const location: unknown = state?.location
  const projectDayId: unknown = state?.projectDayId
  const [isReady, setIsReady] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [saveFailed, setSaveFailed] = useState(false)

  async function handleNext() {
    setSaveFailed(false)
    setIsSaving(true)
    try {
      await draft.saveChanges(projectDayId)
      void navigate('/workers', { state })
    } catch {
      setSaveFailed(true)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <main className="project-page activities-page">
      <h1>فعالیت ها</h1>
      <ReportStepIndicator currentStep="activities" reportState={state} isSaving={isSaving} />
      {typeof location === 'string' && <p className="activities-location">{location}</p>}
      <div inert={isSaving} className="activities-editing-controls">
        <ActivitiesTable draft={draft} onReady={() => setIsReady(true)} />
      </div>
      {saveFailed && <p role="alert">ذخیره تغییرات فعالیت‌ها انجام نشد. دوباره تلاش کنید.</p>}
      <nav className="activities-stage-navigation" aria-label="مراحل گزارش پروژه">
        <Link className="activities-stage-link" to="/" state={state} inert={isSaving}>
          <span className="activities-stage-chevron" aria-hidden="true" />
          مرحله قبل
        </Link>
        <button
          className="activities-stage-link activities-stage-link--next"
          type="button"
          disabled={!isReady || isSaving}
          onClick={() => void handleNext()}
        >
          <span className="activities-stage-chevron" aria-hidden="true" />
          {isSaving ? 'در حال ذخیره…' : 'مرحله بعد'}
        </button>
      </nav>
    </main>
  )
}
