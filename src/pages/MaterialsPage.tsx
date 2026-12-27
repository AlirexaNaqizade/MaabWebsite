import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { MaterialsInventory, useProjectMaterials } from '@/features/materials'
import { ReportStepIndicator } from '@/shared/components/ReportStepIndicator'
import '@/styles/materials-page.css'

const materialsTitle = 'مصالح'

export function MaterialsPage() {
  const { state: reportState } = useLocation()
  const dayId: unknown = reportState?.projectDayId
  const date: unknown = reportState?.projectDayDate
  const reportDay = typeof dayId === 'string' && dayId && typeof date === 'string' && date
    ? { dayId, date }
    : undefined
  const { state, retry, addMaterial } = useProjectMaterials()

  useEffect(() => {
    const previousTitle = document.title
    document.title = 'موجودی مصالح'

    return () => {
      document.title = previousTitle
    }
  }, [])

  return (
    <main className="project-page materials-page">
      <h1>{materialsTitle}</h1>
      <ReportStepIndicator currentStep="materials" reportState={reportState} isSaving={false} />
      <div className="materials-page-actions">
        <Link className="activities-stage-link" to="/project-materials/new" state={reportState}>
          تعریف مصالح پروژه
        </Link>
      </div>
      {state.status === 'loading' && <p role="status">در حال دریافت مصالح…</p>}
      {state.status === 'error' && (
        <div>
          <p role="alert">دریافت مصالح انجام نشد.</p>
          <button type="button" className="activities-stage-link" onClick={retry}>تلاش دوباره</button>
        </div>
      )}
      {state.status === 'ready' && (
        <MaterialsInventory materials={state.materials} reportDay={reportDay} onAddMaterial={addMaterial} />
      )}
      <nav className="activities-stage-navigation" aria-label="مراحل گزارش روزانه">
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
