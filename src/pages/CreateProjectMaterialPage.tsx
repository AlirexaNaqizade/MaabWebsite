import { Link, useLocation } from 'react-router-dom'
import { CreateMaterialForm } from '@/features/materials'

export function CreateProjectMaterialPage() {
  const { state } = useLocation()

  return (
    <main className="project-page">
      <h1>تعریف مصالح پروژه</h1>
      <CreateMaterialForm scope="project" />
      <nav className="activities-stage-navigation" aria-label="ناوبری مصالح">
        <Link className="activities-stage-link" to="/materials" state={state}>
          بازگشت به موجودی مصالح
        </Link>
      </nav>
    </main>
  )
}
