import { Link, useLocation } from 'react-router-dom'
import { ActivitiesTable } from '@/features/activities'
import type { ActivitiesDraft } from '@/features/activities'

export function ActivitiesPage({ draft }: { draft: ActivitiesDraft }) {
  const { state } = useLocation()
  const location: unknown = state?.location

  return (
    <main className="project-page activities-page">
      <h1>فعالیت ها</h1>
      {typeof location === 'string' && <p className="activities-location">{location}</p>}
      <Link to="/tasks/new" state={state}>ایجاد فعالیت جدید</Link>
      <ActivitiesTable draft={draft} />
      <nav className="activities-stage-navigation" aria-label="مراحل گزارش پروژه">
        <Link className="activities-stage-link" to="/">
          <span className="activities-stage-chevron" aria-hidden="true" />
          مرحله قبل
        </Link>
        <Link className="activities-stage-link activities-stage-link--next" to="/workers" state={state}>
          <span className="activities-stage-chevron" aria-hidden="true" />
          مرحله بعد
        </Link>
      </nav>
    </main>
  )
}
