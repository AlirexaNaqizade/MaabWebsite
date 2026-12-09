import { Link, useLocation } from 'react-router-dom'
import { WorkersList } from '@/features/workers'

export function WorkersPage() {
  const { state } = useLocation()
  const { addedWorker, ...reportState } = state ?? {}
  const projectDayId: unknown = reportState.projectDayId
  const dayId = typeof projectDayId === 'string' && projectDayId ? projectDayId : undefined

  return (
    <main className="project-page workers-page">
      <nav className="activities-stage-navigation" aria-label="مدیریت کارکنان">
        <Link className="activities-stage-link activities-stage-link--next" to="/workers/new" state={reportState}>
          افزودن کارکن
        </Link>
      </nav>
      <WorkersList key={dayId} dayId={dayId} addedWorker={addedWorker} />
      <nav className="activities-stage-navigation" aria-label="مراحل گزارش پروژه">
        <Link className="activities-stage-link" to="/activities" state={reportState}>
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
