import { useLocation } from 'react-router-dom'
import { ActivitiesTable } from '@/features/activities'

export function ActivitiesPage() {
  const { state } = useLocation()
  const location: unknown = state?.location

  return (
    <main className="project-page activities-page">
      <h1>فعالیت ها</h1>
      {typeof location === 'string' && <p className="activities-location">{location}</p>}
      <ActivitiesTable />
    </main>
  )
}
