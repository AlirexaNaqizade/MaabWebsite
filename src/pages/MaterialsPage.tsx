import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { MaterialsCard } from '@/features/materials'
import { ReportStepIndicator } from '@/shared/components/ReportStepIndicator'

const materialsTitle = 'مصالح'

export function MaterialsPage() {
  const { state: reportState } = useLocation()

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
      <ReportStepIndicator currentStep="materials" reportState={reportState} isSaving={false} />
      <MaterialsCard />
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
