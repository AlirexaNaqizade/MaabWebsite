import { Link, useLocation } from 'react-router-dom'
import { CreateMaterialForm } from '@/features/materials'

export function CreateMaterialPage() {
  const { state } = useLocation()

  return (
    <main className="project-page">
      <h1>تعریف مصالح جدید</h1>
      <CreateMaterialForm />
      <nav className="activities-stage-navigation" aria-label="ناوبری مصالح">
        <Link className="activities-stage-link" to="/materials" state={state}>
          بازگشت به مصالح
        </Link>
      </nav>
    </main>
  )
}
