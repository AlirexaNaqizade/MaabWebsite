import { Link, useLocation } from 'react-router-dom'
import { CreateTaskItemForm } from '@/features/task-creation'

export function CreateTaskItemPage() {
  const { state } = useLocation()

  return (
    <main className="project-page">
      <h1>ایجاد فعالیت جدید</h1>
      <CreateTaskItemForm />
      <nav className="activities-stage-navigation" aria-label="ناوبری فعالیت‌ها">
        <Link className="activities-stage-link" to="/activities" state={state}>
          بازگشت به فعالیت‌ها
        </Link>
      </nav>
    </main>
  )
}
