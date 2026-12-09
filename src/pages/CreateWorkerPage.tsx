import { Link, useLocation, useNavigate } from 'react-router-dom'
import { CreateWorkerForm } from '@/features/workers'
import type { DayWorker } from '@/shared/project-day'

export function CreateWorkerPage() {
  const { state } = useLocation()
  const navigate = useNavigate()
  const projectDayId: unknown = state?.projectDayId
  const dayId = typeof projectDayId === 'string' && projectDayId ? projectDayId : undefined

  function handleSaved(dayWorker: DayWorker) {
    void navigate('/workers', { replace: true, state: { ...state, addedWorker: dayWorker } })
  }

  return (
    <main className="project-page">
      <h1>افزودن کارکن به پروژه</h1>
      {dayId
        ? <CreateWorkerForm dayId={dayId} onSaved={handleSaved} />
        : <p role="status">برای افزودن کارکن، ابتدا گزارش روزانه را ثبت کنید.</p>}
      <nav className="activities-stage-navigation" aria-label="ناوبری کارکنان">
        <Link className="activities-stage-link" to="/workers" state={state}>
          بازگشت به کارکنان
        </Link>
      </nav>
    </main>
  )
}
