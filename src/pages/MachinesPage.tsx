import { Link, useLocation } from 'react-router-dom'
import { MachineCard, MachinePhotosCard } from '@/features/machines'
import { ReportStepIndicator } from '@/shared/components/ReportStepIndicator'

export function MachinesPage() {
  const { state } = useLocation()

  return (
    <main className="project-page">
      <h1>ماشین آلات</h1>
      <ReportStepIndicator currentStep="machines" reportState={state} isSaving={false} />
      <MachineCard />
      <MachinePhotosCard />
      <nav className="activities-stage-navigation" aria-label="مراحل گزارش روزانه">
        <Link className="activities-stage-link" to="/workers" state={state}>
          <span className="activities-stage-chevron" aria-hidden="true" />
          مرحله قبل
        </Link>
        <Link className="activities-stage-link activities-stage-link--next" to="/project-review" state={state}>
          <span className="activities-stage-chevron" aria-hidden="true" />
          مرحله بعد
        </Link>
      </nav>
    </main>
  )
}
