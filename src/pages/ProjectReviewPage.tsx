import { Link, useLocation } from 'react-router-dom'

export function ProjectReviewPage() {
  const { state } = useLocation()

  return (
    <main className="project-page">
      <h1>بازبینی پروژه</h1>
      <Link className="project-days-entry" to="/project-days" state={state}>گزارش‌های روزانه پروژه</Link>
    </main>
  )
}
