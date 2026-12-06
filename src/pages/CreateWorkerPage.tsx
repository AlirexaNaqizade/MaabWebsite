import { Link, useLocation } from 'react-router-dom'
import { CreateWorkerForm } from '@/features/workers'

export function CreateWorkerPage() {
  const { state } = useLocation()

  return (
    <main className="project-page">
      <h1>افزودن کارکن به پروژه</h1>
      <CreateWorkerForm />
      <nav className="activities-stage-navigation" aria-label="ناوبری کارکنان">
        <Link className="activities-stage-link" to="/workers" state={state}>
          بازگشت به کارکنان
        </Link>
      </nav>
    </main>
  )
}
