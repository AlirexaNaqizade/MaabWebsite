import { Link, useLocation } from 'react-router-dom'
import { ProjectDaysHistory } from '@/features/project-days'

export function ProjectDaysPage() {
  const { state } = useLocation()

  return (
    <main className="project-page project-days-page">
      <header className="project-days-header">
        <h1>گزارش‌های روزانه پروژه</h1>
        <Link to="/project-review" state={state}>بازگشت به بازبینی پروژه</Link>
      </header>
      <ProjectDaysHistory />
    </main>
  )
}
